import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PAGE_SIZE = 20;
export function RecoveryInbox() {
  const [page, setPage] = useState(0);
  const client = useQueryClient();
  const requests = useQuery({
    queryKey: ['admin-recovery-requests', page],
    queryFn: async () => {
      const { data, count, error } = await supabase.from('account_recovery_requests').select('id,username,message,telegram_handle,status,created_at', { count: 'exact' }).order('created_at', { ascending: false }).order('id', { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
      if (error) throw error;
      return { rows: data || [], total: count || 0 };
    },
  });
  const review = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('account_recovery_requests').update({ status: 'reviewed' }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['admin-recovery-requests'] }),
  });
  return <Card className="border-border bg-card mb-6">
    <CardHeader className="flex flex-row items-center justify-between gap-3"><CardTitle>Account Recovery Requests</CardTitle><Button variant="outline" onClick={() => requests.refetch()} disabled={requests.isFetching}>Refresh Requests</Button></CardHeader>
    <CardContent className="space-y-4">
      <p className="text-sm text-muted-foreground">Sent from the logged-out Help tab. Usernames and Telegram handles are unverified claims. Verify ownership via @usersupportagent, then use the Recovery Passkey button beside the matching member’s name.</p>
      {requests.isPending && <p role="status">Loading recovery requests...</p>}
      {(requests.isError || review.isError) && <p role="alert" className="text-destructive text-sm">Unable to load or update requests. Please retry.</p>}
      {requests.data?.rows.map(request => <article key={request.id} className="rounded-xl border border-border bg-background/40 p-4 space-y-2">
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">@{request.username}</h3><span className="text-xs text-muted-foreground">{request.status} · {new Date(request.created_at).toLocaleString()}</span></div>
        <p className="text-sm whitespace-pre-wrap break-words">{request.message}</p>
        {request.telegram_handle && <p className="text-sm text-muted-foreground">Claimed Telegram handle: {request.telegram_handle}</p>}
        {request.status === 'open' && <Button size="sm" variant="outline" onClick={() => review.mutate(request.id)} disabled={review.isPending}>Mark Reviewed</Button>}
      </article>)}
      {requests.data?.rows.length === 0 && <p className="text-sm text-muted-foreground">No account recovery requests yet.</p>}
      {!!requests.data && requests.data.total > PAGE_SIZE && <div className="flex items-center justify-between"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous Requests</Button><span className="text-xs text-muted-foreground">Page {page + 1}</span><Button variant="outline" disabled={(page + 1) * PAGE_SIZE >= requests.data.total} onClick={() => setPage(page + 1)}>Next Requests</Button></div>}
    </CardContent>
  </Card>;
}
