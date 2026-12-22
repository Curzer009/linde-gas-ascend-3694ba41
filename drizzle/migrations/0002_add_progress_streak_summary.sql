CREATE FUNCTION public.get_progress_streak_summary() RETURNS TABLE(today text, streak bigint, checked_in_today boolean) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 WITH clock AS (SELECT (now() AT TIME ZONE 'UTC')::date AS day),
 days AS (SELECT check_in_day, row_number() OVER (ORDER BY check_in_day DESC) AS rn FROM public.progress_check_ins, clock WHERE user_id=(select auth.uid()) AND check_in_day <= clock.day),
 anchor AS (SELECT max(check_in_day) AS day FROM days)
 SELECT clock.day::text,
 (SELECT count(*) FROM days, anchor WHERE anchor.day >= clock.day - 1 AND days.check_in_day = anchor.day - (days.rn - 1)::integer),
 EXISTS(SELECT 1 FROM days WHERE check_in_day=clock.day)
 FROM clock;
$$;
REVOKE ALL ON FUNCTION public.get_progress_streak_summary() FROM public,anon;
GRANT EXECUTE ON FUNCTION public.get_progress_streak_summary() TO authenticated,service_role;