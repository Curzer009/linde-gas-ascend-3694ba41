# Project architecture

- Keep CineAnalyse isolated under `src/features/cine`, `src/components/cine` and `/cine/*` so AGRILINK financial and account flows remain unchanged.
- CineAnalyse is a simulated, session-only workspace; do not present preset recommendations as real video measurements.
- Keep diagnostics isolated in `src/features/diagnostics` with bounded in-memory logs; repair only the Progress query cache, never persisted or financial records.
- Keep admin-assisted recovery isolated in `src/features/recovery` and `supabase/functions/account-recovery`; issue passkeys through an admin-checked RPC and redeem hashed, single-use keys server-side so anonymous clients never read private account data.
- Select new Paystack checkouts with server-only `PAYSTACK_MODE` and retain mode in references; acknowledge test payments before all financial/access writes so test activity cannot alter real accounts. Keep the existing live secret separate from the test secret.
