CREATE TABLE public.progress_milestones (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 80),
 completion integer NOT NULL DEFAULT 0 CHECK (completion BETWEEN 0 AND 100),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.progress_milestones TO authenticated;
GRANT ALL ON public.progress_milestones TO service_role;
ALTER TABLE public.progress_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read milestones" ON public.progress_milestones FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners create milestones" ON public.progress_milestones FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners update milestones" ON public.progress_milestones FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners delete milestones" ON public.progress_milestones FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX progress_milestones_owner_created_idx ON public.progress_milestones(user_id, created_at desc, id);
CREATE TABLE public.progress_check_ins (
 user_id uuid NOT NULL,
 check_in_day date NOT NULL DEFAULT ((now() AT TIME ZONE 'UTC')::date),
 PRIMARY KEY (user_id, check_in_day)
);
GRANT SELECT, INSERT ON public.progress_check_ins TO authenticated;
GRANT ALL ON public.progress_check_ins TO service_role;
ALTER TABLE public.progress_check_ins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read check ins" ON public.progress_check_ins FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners check in today" ON public.progress_check_ins FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND check_in_day = (now() AT TIME ZONE 'UTC')::date);
CREATE FUNCTION public.save_progress_check_in(p_milestone_id uuid, p_completion integer) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to save progress'; END IF;
 IF p_completion IS NULL OR p_completion < 0 OR p_completion > 100 THEN RAISE EXCEPTION 'Completion must be between 0 and 100'; END IF;
 UPDATE public.progress_milestones SET completion = p_completion, updated_at = now() WHERE id = p_milestone_id AND user_id = auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Milestone not found'; END IF;
 INSERT INTO public.progress_check_ins(user_id,check_in_day) VALUES (auth.uid(), (now() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.save_progress_check_in(uuid,integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.save_progress_check_in(uuid,integer) TO authenticated, service_role;