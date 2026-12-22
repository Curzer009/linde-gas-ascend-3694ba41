import { useState } from 'react';
import { Flame, Plus, Target, CheckCircle2 } from 'lucide-react';
import DashboardNav from '@/components/DashboardNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useProgress } from '@/features/progress/useProgress';
import { validTitle } from '@/features/progress/rules';

function Milestone({ milestone, saving, onSave }: { milestone: { id: string; title: string; completion: number }; saving: boolean; onSave: (completion: number) => void }) {
  const [completion, setCompletion] = useState(milestone.completion);
  return <article className="bg-card rounded-2xl border border-gold/10 p-6 space-y-5" aria-label={milestone.title}>
    <div className="flex justify-between gap-4"><h2 className="text-lg font-semibold break-words">{milestone.title}</h2><span className="text-primary font-bold">{completion}%</span></div>
    <Slider aria-label={`Completion for ${milestone.title}`} value={[completion]} min={0} max={100} step={5} disabled={saving} onValueChange={([value]) => setCompletion(value)} />
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">Saved: {milestone.completion}%</p><Button size="sm" disabled={saving} onClick={() => onSave(completion)}><CheckCircle2 />{saving ? 'Saving…' : 'Save & Check In'}</Button></div>
  </article>;
}
export default function ProgressTracker() {
  const { query, mutation } = useProgress();
  const [title, setTitle] = useState('');
  const [notice, setNotice] = useState('');
  const data = query.data;
  const streak = data?.summary?.streak ?? 0;
  const save = async (action: Parameters<typeof mutation.mutateAsync>[0]) => {
    setNotice('');
    try { await mutation.mutateAsync(action); if (action.kind === 'create') setTitle(''); setNotice(action.kind === 'create' ? 'Milestone added.' : 'Progress saved. Today’s check-in recorded.'); } catch { /* The mutation error is rendered below. */ }
  };
  return <div className="min-h-screen bg-transparent"><DashboardNav /><main className="container mx-auto px-6 pt-28 pb-16 max-w-3xl">
    <div className="mb-8"><p className="text-primary text-xs uppercase tracking-widest mb-3">Real-life progress</p><h1 className="font-serif text-3xl md:text-4xl font-bold mb-3">Small steps. Real growth.</h1><p className="text-muted-foreground text-sm">Track your own real-world milestones, one check-in at a time.</p></div>
    <section className="bg-card rounded-2xl border border-gold/10 p-5 flex items-center gap-4 mb-6" aria-label="Daily streak"><Flame className="text-primary" /><div><p className="font-semibold">{data ? `${streak}-day streak` : query.isError ? 'Streak unavailable' : 'Loading streak…'}</p><p className="text-xs text-muted-foreground">{data?.summary?.checked_in_today ? 'You checked in today.' : 'Save a milestone check-in to keep growing.'} Days reset at midnight UTC using the service’s clock.</p></div></section>
    <form className="bg-card rounded-2xl border border-gold/10 p-5 mb-6 space-y-3" onSubmit={event => { event.preventDefault(); void save({ kind: 'create', title }); }}><Label htmlFor="milestone-title">New milestone</Label><div className="flex flex-col sm:flex-row gap-3"><Input id="milestone-title" placeholder="e.g. Finish my first planting plan" maxLength={80} value={title} onChange={event => setTitle(event.target.value)} /><Button disabled={mutation.isPending || !validTitle(title) || query.isPending || query.isError || (data?.milestones.length ?? 0) >= 100}><Plus />Add Milestone</Button></div><p className="text-xs text-muted-foreground">Private to your account. Changes are saved when you check in.</p></form>
    {query.isPending && <p role="status">Loading your progress…</p>}
    {query.isError && <div role="alert" className="text-destructive mb-4">{query.error.message} <Button variant="outline" size="sm" onClick={() => query.refetch()}>Retry</Button></div>}
    {mutation.isError && <p role="alert" className="text-destructive mb-4">{mutation.error.message}</p>}
    {notice && <p role="status" className="text-signal mb-4">{notice}</p>}
    {data && !data.milestones.length && <div className="text-center border border-dashed border-border rounded-2xl p-10"><Target className="mx-auto text-primary mb-3" /><h2 className="text-lg mb-2">Your next milestone starts here</h2><p className="text-sm text-muted-foreground">Add a goal above, then use its slider to log your progress.</p></div>}
    <div className="space-y-4">{data?.milestones.map(milestone => <Milestone key={`${milestone.id}:${milestone.completion}`} milestone={milestone} saving={mutation.isPending} onSave={completion => void save({ kind: 'check', id: milestone.id, completion })} />)}</div>
  </main></div>;
}
