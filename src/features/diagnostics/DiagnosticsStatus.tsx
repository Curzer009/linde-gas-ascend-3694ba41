import { useState } from 'react';
import { Activity, RotateCw, ShieldCheck } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { clearDiagnostics, useDiagnostics } from './store';
import { useDiagnosticActions } from './DiagnosticsProvider';
export function DiagnosticsStatus() {
  const state = useDiagnostics();
  const { runCheck, repair } = useDiagnosticActions();
  const [repairing, setRepairing] = useState(false);
  const [repairError, setRepairError] = useState('');
  const critical = state.logs.some(log => log.severity === 'Critical');
  const warning = state.results.some(result => !result.ok) || state.logs.some(log => log.severity === 'Warning');
  const unhealthy = critical || warning;
  const label = unhealthy ? 'Bug Detected' : state.checkedAt ? 'System Healthy' : 'System Checking';
  return <Sheet><SheetTrigger asChild><button aria-label={`Open diagnostics: ${label}`} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium whitespace-nowrap"><span className={`h-2 w-2 rounded-full ${critical ? 'bg-destructive' : warning ? 'bg-warning' : 'bg-signal'}`} />{label}</button></SheetTrigger><SheetContent className="w-full sm:max-w-lg overflow-y-auto">
    <SheetHeader><SheetTitle className="flex items-center gap-2"><Activity className="text-primary" />System Diagnostics</SheetTitle><SheetDescription>Checks run every 60 seconds while this app is open. Logs stay in this tab’s memory, up to 80 entries, and reset on reload or account change.</SheetDescription></SheetHeader>
    <div className="space-y-6 mt-6"><div className="flex flex-wrap gap-2"><Button size="sm" disabled={state.scanning || repairing} onClick={() => void runCheck()}><RotateCw />{state.scanning ? 'Checking…' : 'Run Check'}</Button><Button size="sm" variant="outline" disabled={state.scanning || repairing} onClick={async () => { setRepairing(true); setRepairError(''); try { await repair(); } catch { setRepairError('Progress could not be refreshed. Retry when your connection is available.'); } finally { setRepairing(false); } }}><ShieldCheck />{repairing ? 'Refreshing…' : 'Repair State'}</Button><Button size="sm" variant="ghost" onClick={clearDiagnostics}>Clear Logs</Button></div>
    <p className="text-xs text-muted-foreground">Repair State refreshes only the Progress cache. It never deletes saved milestones, clears sign-in storage, or modifies financial records.</p>{repairError && <p role="alert" className="text-destructive text-sm">{repairError}</p>}
    <section><h2 className="text-base font-semibold mb-3">Recent scan</h2><p className="text-xs text-muted-foreground mb-3">{state.checkedAt ? `Last checked: ${new Date(state.checkedAt).toLocaleString()}` : 'Waiting for the first check.'}</p><div className="space-y-2">{state.results.map(result => <div key={result.name} className="rounded-xl border border-border p-3"><p className="text-sm font-medium">{result.ok ? '✓' : '!'} {result.name}</p><p className="text-xs text-muted-foreground mt-1">{result.detail}</p></div>)}</div></section>
    <section><h2 className="text-base font-semibold mb-3">Captured error logs</h2>{!state.logs.length && <p className="text-sm text-muted-foreground">No captured errors.</p>}<div className="space-y-2">{state.logs.map(log => <div key={log.id} className="rounded-xl border border-border p-3"><p className={`text-xs font-semibold ${log.severity === 'Critical' ? 'text-destructive' : log.severity === 'Warning' ? 'text-warning' : 'text-signal'}`}>{log.severity} · {log.component}</p><p className="text-xs text-muted-foreground mt-1">{new Date(log.timestamp).toLocaleString()}</p><p className="text-sm break-words mt-2">{log.message}</p></div>)}</div></section>
    <p className="text-xs text-muted-foreground">These lightweight checks detect rendering failures, cached data issues and connection errors—not every broken button. Runtime and promise errors may not identify an exact component; React render errors include the component name when available.</p></div>
  </SheetContent></Sheet>;
}
