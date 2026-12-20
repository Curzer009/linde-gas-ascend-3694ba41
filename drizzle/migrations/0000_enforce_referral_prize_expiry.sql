CREATE OR REPLACE FUNCTION public.referral_prize_expired(p_created_at timestamptz, p_at timestamptz) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$ SELECT p_at >= p_created_at + interval '24 hours' $$;
REVOKE ALL ON FUNCTION public.referral_prize_expired(timestamptz,timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.referral_prize_expired(timestamptz,timestamptz) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.enforce_referral_prize_expiry() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.claimed_at IS NOT NULL AND (TG_OP = 'INSERT' OR OLD.claimed_at IS NULL) THEN
  IF public.referral_prize_expired(NEW.created_at, clock_timestamp()) THEN
   RAISE EXCEPTION 'This referral prize expired 24 hours after it was issued.';
  END IF;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER enforce_referral_prize_expiry BEFORE INSERT OR UPDATE ON public.referral_reward_codes FOR EACH ROW EXECUTE FUNCTION public.enforce_referral_prize_expiry();