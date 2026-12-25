REVOKE ALL ON TABLE public.account_recovery_requests FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON TABLE public.account_recovery_requests TO authenticated;
GRANT ALL ON TABLE public.account_recovery_requests TO service_role;
REVOKE ALL ON TABLE public.account_recovery_passkeys FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.account_recovery_passkeys TO service_role;