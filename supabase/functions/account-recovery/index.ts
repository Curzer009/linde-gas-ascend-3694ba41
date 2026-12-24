import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { handleRecovery } from '../_shared/recovery.ts';

const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('request'), username: z.string().trim().min(1).max(80), message: z.string().trim().min(10).max(2000), telegram_handle: z.string().trim().regex(/^@[A-Za-z0-9_]{5,32}$/).optional() }).strict(),
  z.object({ action: z.literal('redeem'), passkey: z.string().trim().toLowerCase().regex(/^[a-f0-9]{64}$/), password: z.string().min(8).max(128) }).strict(),
]);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return json({ error: 'Check your username, message or recovery passkey and try again.', fields: parsed.error.flatten().fieldErrors }, 400);
    // Public by design: requests expose no account lookup; password changes require a random, single-use 256-bit key.
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
    const result = await handleRecovery(parsed.data, {
      saveRequest: async request => {
        const { error } = await admin.from('account_recovery_requests').insert(request);
        return !error;
      },
      consumeKey: async hash => {
        const { data, error } = await admin.rpc('consume_recovery_passkey', { p_key_hash: hash });
        return error ? null : data;
      },
      updatePassword: async (userId, password) => {
        const { error } = await admin.auth.admin.updateUserById(userId, { password });
        return !error;
      },
    });
    return json(result.body, result.status);
  } catch {
    return json({ error: 'Unable to process your request. Please try again.' }, 503);
  }
});
