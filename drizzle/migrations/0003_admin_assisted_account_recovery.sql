CREATE TABLE public.account_recovery_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 username text NOT NULL CHECK (char_length(username) BETWEEN 1 AND 80),
 message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 2000),
 telegram_handle text CHECK (telegram_handle IS NULL OR char_length(telegram_handle) BETWEEN 5 AND 33),
 status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','closed')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.account_recovery_requests TO authenticated;
GRANT ALL ON public.account_recovery_requests TO service_role;
ALTER TABLE public.account_recovery_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read recovery requests" ON public.account_recovery_requests FOR SELECT TO authenticated USING (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY "Admins review recovery requests" ON public.account_recovery_requests FOR UPDATE TO authenticated USING (public.has_role((select auth.uid()), 'admin')) WITH CHECK (public.has_role((select auth.uid()), 'admin'));
CREATE INDEX account_recovery_requests_created_idx ON public.account_recovery_requests(created_at DESC, id);
CREATE TABLE public.account_recovery_passkeys (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 key_hash text NOT NULL UNIQUE,
 issued_by uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now() + interval '24 hours',
 used_at timestamptz,
 revoked_at timestamptz
);
GRANT ALL ON public.account_recovery_passkeys TO service_role;
ALTER TABLE public.account_recovery_passkeys ENABLE ROW LEVEL SECURITY;
CREATE INDEX account_recovery_passkeys_user_idx ON public.account_recovery_passkeys(user_id);
CREATE INDEX account_recovery_passkeys_issuer_idx ON public.account_recovery_passkeys(issued_by);
CREATE OR REPLACE FUNCTION public.admin_generate_recovery_passkey(p_user_id uuid)
RETURNS TABLE(passkey text, expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_admin uuid := auth.uid(); v_key text; v_expiry timestamptz := now() + interval '24 hours';
BEGIN
 IF v_admin IS NULL OR NOT public.has_role(v_admin, 'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 PERFORM 1 FROM public.profiles WHERE user_id = p_user_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Account not found'; END IF;
 v_key := encode(extensions.gen_random_bytes(32), 'hex');
 UPDATE public.account_recovery_passkeys SET revoked_at = now() WHERE user_id = p_user_id AND used_at IS NULL AND revoked_at IS NULL;
 INSERT INTO public.account_recovery_passkeys(user_id,key_hash,issued_by,expires_at) VALUES(p_user_id,encode(extensions.digest(v_key,'sha256'),'hex'),v_admin,v_expiry);
 INSERT INTO public.admin_audit_log(admin_id,action,target_user_id,details) VALUES(v_admin,'generate_recovery_passkey',p_user_id,jsonb_build_object('expires_at',v_expiry));
 RETURN QUERY SELECT v_key, v_expiry;
END $$;
REVOKE ALL ON FUNCTION public.admin_generate_recovery_passkey(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_generate_recovery_passkey(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.consume_recovery_passkey(p_key_hash text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_user uuid;
BEGIN
 UPDATE public.account_recovery_passkeys SET used_at = now() WHERE key_hash = p_key_hash AND used_at IS NULL AND revoked_at IS NULL AND expires_at > now() RETURNING user_id INTO v_user;
 RETURN v_user;
END $$;
REVOKE ALL ON FUNCTION public.consume_recovery_passkey(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_recovery_passkey(text) TO service_role;