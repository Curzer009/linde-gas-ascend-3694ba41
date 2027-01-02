import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { referenceMode, secretName, settlementPolicy } from "../_shared/paystackMode.ts";

const REWARD_MAP: Record<number, number> = {
  80: 15,
  150: 20,
  300: 30,
  500: 40,
  900: 45,
};
const getReward = (amt: number) => REWARD_MAP[amt] || 15;

const errorMessage = (err: unknown) => {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message?: unknown }).message || "Unknown error");
  }
  try {
    return JSON.stringify(err);
  } catch {
    return "Unknown error";
  }
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");


    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      console.error("paystack-verify config missing", {
        hasSupabaseUrl: Boolean(supabaseUrl),
        hasAnonKey: Boolean(anonKey),
        hasServiceRoleKey: Boolean(serviceRoleKey),
      });
      return new Response(JSON.stringify({ error: "Payment verification is not configured correctly" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      supabaseUrl,
      anonKey,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = z.object({ reference: z.string().regex(/^[A-Za-z0-9_.=-]+$/).max(200) }).safeParse(await req.json());
    if (!parsed.success) return new Response(JSON.stringify({ error: "Invalid reference" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const { reference } = parsed.data;
    const mode = referenceMode(reference);
    const paystackSecretKey = Deno.env.get(secretName(mode));
    if (!paystackSecretKey) throw new Error("Payment mode is not configured");

    // Verify with Paystack
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
        },
      }
    );
    if (!verifyRes.ok) {
      const body = await verifyRes.text();
      console.error("Paystack verify failed", verifyRes.status);
      return new Response(JSON.stringify({ success: false, status: "failed" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const verifyData = await verifyRes.json();

    if (!verifyData.status || verifyData.data?.status !== "success") {
      return new Response(
        JSON.stringify({ success: false, status: verifyData.data?.status || "failed" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const tx = verifyData.data;
    settlementPolicy(mode, tx.domain);
    if (tx.metadata?.user_id !== user.id) return new Response(JSON.stringify({ error: "Reference does not belong to user" }), {
      status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    if (mode === "test") return new Response(JSON.stringify({
      success: true, mode, credited: false, amount: Number(tx.metadata?.net_amount || tx.amount / 100),
      message: "Test payment confirmed. Real balances and rewards are unchanged.",
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const amountInCedis = Number(tx.metadata?.net_amount) > 0
      ? Number(tx.metadata.net_amount)
      : tx.amount / 100;
    const metaUserId = tx.metadata?.user_id;
    const productName = tx.metadata?.product_name || "Investment";
    const isWalletDeposit =
      tx.metadata?.is_wallet_deposit === true ||
      String(productName).toLowerCase().includes("wallet");

    // Security: ensure the verifying user owns this transaction
    if (metaUserId && metaUserId !== user.id) {
      return new Response(JSON.stringify({ error: "Reference does not belong to user" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = metaUserId || user.id;

    const supabaseAdmin = createClient(
      supabaseUrl,
      serviceRoleKey
    );

    // Mark subscription paid
    await supabaseAdmin
      .from("premium_subscriptions")
      .update({ is_active: true, paid_at: new Date().toISOString() })
      .eq("paystack_reference", reference);

    let credited = false;
    let newBalance: number | null = null;

    if (isWalletDeposit) {
      const { data: depositResult, error: depositError } = await supabaseAdmin.rpc(
        "process_wallet_deposit",
        {
          p_user_id: userId,
          p_amount: amountInCedis,
          p_reference: reference,
          p_notes: "Paystack deposit",
        }
      );

      if (depositError) throw depositError;

      const result = Array.isArray(depositResult) ? depositResult[0] : depositResult;
      const newlyCredited = Boolean(result?.credited);
      credited = true;
      newBalance = result?.balance != null ? Number(result.balance) : null;

      // Process referral reward only once, when this payment newly credits the wallet
      if (newlyCredited) {
        const { data: profile } = await supabaseAdmin
          .from("profiles")
          .select("referred_by")
          .eq("user_id", userId)
          .single();

        if (profile?.referred_by) {
          const reward = getReward(amountInCedis);
          const { data: existingRef } = await supabaseAdmin
            .from("referrals")
            .select("id, status")
            .eq("referred_id", userId)
            .maybeSingle();

          const creditReferrer = async () => {
            const { data: refProfile } = await supabaseAdmin
              .from("profiles")
              .select("balance")
              .eq("user_id", profile.referred_by)
              .single();
            if (refProfile) {
              await supabaseAdmin
                .from("profiles")
                .update({ balance: Number(refProfile.balance) + reward })
                .eq("user_id", profile.referred_by);
            }
          };

          if (existingRef && existingRef.status === "pending") {
            await supabaseAdmin
              .from("referrals")
              .update({ product_name: productName, reward_amount: reward, status: "paid" })
              .eq("id", existingRef.id);
            await creditReferrer();
          } else if (!existingRef) {
            await supabaseAdmin.from("referrals").insert({
              referrer_id: profile.referred_by,
              referred_id: userId,
              product_name: productName,
              reward_amount: reward,
              status: "paid",
            });
            await creditReferrer();
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        credited,
        amount: amountInCedis,
        balance: newBalance,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    const message = errorMessage(err);
    console.error("paystack-verify error:", message, err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
