import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { validCompletion, validTitle } from './rules';

export function useProgress() {
  const { user } = useAuth();
  const client = useQueryClient();
  const key = ['real-progress', user?.id];
  const query = useQuery({ queryKey: key, enabled: !!user, queryFn: async () => {
    const [milestones, checkIns] = await Promise.all([
      supabase.from('progress_milestones').select('id,title,completion,created_at,updated_at').eq('user_id', user!.id).order('created_at', { ascending: false }).order('id').limit(101).abortSignal(AbortSignal.timeout(15000)),
      supabase.rpc('get_progress_streak_summary').abortSignal(AbortSignal.timeout(15000)),
    ]);
    if (milestones.error || checkIns.error) throw new Error('Progress could not be loaded. Try again.');
    if (milestones.data.length > 100) throw new Error('More than 100 milestones found. Please contact support.');
    return { milestones: milestones.data, summary: checkIns.data[0] };
  }});
  const mutation = useMutation({ mutationFn: async (action: { kind: 'create'; title: string } | { kind: 'check'; id: string; completion: number }) => {
    if (!user) throw new Error('Sign in to save progress.');
    if (action.kind === 'create') {
      if (!validTitle(action.title)) throw new Error('Use a milestone title between 1 and 80 characters.');
      const { error } = await supabase.from('progress_milestones').insert({ user_id: user.id, title: action.title.trim() }).abortSignal(AbortSignal.timeout(15000));
      if (error) throw new Error('Milestone could not be saved. Try again.');
    } else {
      if (!validCompletion(action.completion)) throw new Error('Completion must be a whole number from 0 to 100.');
      const { error } = await supabase.rpc('save_progress_check_in', { p_milestone_id: action.id, p_completion: action.completion }).abortSignal(AbortSignal.timeout(15000));
      if (error) throw new Error('Check-in could not be saved. Try again.');
    }
  }, onSuccess: () => client.invalidateQueries({ queryKey: key }) });
  return { query, mutation };
}
