import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { paymentMode, secretName, TEST_PUBLIC_KEY, appOrigin } from "../_shared/paystackMode.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = user.id;
    const email = user.email;

    const parsed = z.object({
      action: z.enum(["config", "checkout"]).default("checkout"),
      amount: z.number().finite().positive().max(1000000).optional(),
      productName: z.string().max(100).optional(),
      origin: z.string().url().optional(),
    }).safeParse(await req.json());
    if (!parsed.success) return new Response(JSON.stringify({ error: "Invalid payment request" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const mode = paymentMode(Deno.env.get("PAYSTACK_MODE"));
    const secret = Deno.env.get(secretName(mode));
    if (parsed.data.action === "config") return new Response(JSON.stringify({
      mode, configured: Boolean(secret), public_key: mode === "test" ? TEST_PUBLIC_KEY : null,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });
    if (!secret) throw new Error("Selected payment mode is not configured");
    const { amount, productName } = parsed.data;
    if (!amount) return new Response(JSON.stringify({ error: "Invalid amount" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const origin = parsed.data.origin || req.headers.get("origin") || "";
    if (!appOrigin(origin)) return new Response(JSON.stringify({ error: "Unknown origin" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const reference = `ps_${mode}_${userId}_${crypto.randomUUID()}`;
    // Gross up so Paystack's processing fee is paid by the customer and the
    // business receives the exact requested amount.
    const PAYSTACK_RATE = 0.0195;
    const netAmount = Math.round(amount * 100) / 100;
    const chargeAmount = Math.ceil((netAmount / (1 - PAYSTACK_RATE)) * 100) / 100;
    const amountInPesewas = Math.round(chargeAmount * 100);

    const callbackUrl = `${origin}/wallet?reference=${encodeURIComponent(reference)}`;

    const paystackRes = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          amount: amountInPesewas,
          currency: "GHS",
          reference,
          label: "AGRILINK",
          channels: mode === "test" ? ["card", "mobile_money"] : ["mobile_money"],
          ...(callbackUrl ? { callback_url: callbackUrl } : {}),
          metadata: {
            payment_mode: mode,
            user_id: userId,
            net_amount: netAmount,
            paystack_fee: Math.round((chargeAmount - netAmount) * 100) / 100,
            product_name: productName || "Investment",
            is_wallet_deposit: (productName || "").toLowerCase().includes("wallet"),
            display_name: "AGRILINK",
            custom_fields: [
              {
                display_name: "Business Name",
                variable_name: "business_name",
                value: "AGRILINK",
              },
              {
                display_name: "Display Name",
                variable_name: "display_name",
                value: "AGRILINK",
              },
            ],
          },
        }),
      }
    );

    const paystackData = await paystackRes.json();
    if (!paystackRes.ok || !paystackData.status) {
      return new Response(
        JSON.stringify({ error: paystackData.message || "Paystack error" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Use service role to insert subscription record
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    if (mode === "live") await supabaseAdmin.from("premium_subscriptions").upsert(
      {
        user_id: userId,
        is_active: false,
        paystack_reference: reference,
      },
      { onConflict: "user_id" }
    );

    return new Response(
      JSON.stringify({
        authorization_url: paystackData.data.authorization_url,
        reference,
        mode,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
