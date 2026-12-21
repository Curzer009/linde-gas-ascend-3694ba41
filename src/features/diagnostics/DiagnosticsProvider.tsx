import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { clearDiagnostics, integrityIssues, logDiagnostic, progressIntegrity, resetDiagnosticSession, setScan, type ScanResult } from './store';
const Actions = createContext({ runCheck: async () => {}, repair: async () => {} });
export const useDiagnosticActions = () => useContext(Actions);
export function DiagnosticsProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const { user, loading } = useAuth();
  const busy = useRef(false);
  const generation = useRef(0);
  const pendingRequests = useRef(new Map<string, number>());
  const runCheck = async () => {
    if (busy.current || loading) return;
    busy.current = true; setScan(true);
    const version = generation.current;
    const results: ScanResult[] = [];
    try {
      const issues: string[] = [];
      const queries = client.getQueryCache().getAll();
      for (const query of queries) {
        issues.push(...integrityIssues(query.state.data));
        if (query.queryKey[0] === 'real-progress' && query.state.data !== undefined) issues.push(...progressIntegrity(query.state.data));
      }
      results.push({ name: 'Data integrity', ok: !issues.length, detail: issues.length ? `${issues.length} invalid cached value(s) detected.` : 'Loaded data has finite numbers; required milestone values are valid. Optional empty values are allowed.' });
      const probe = `agrilink:diagnostic-probe:${crypto.randomUUID()}`;
      let storageOK = true;
      try { localStorage.setItem(probe, 'ok'); storageOK = localStorage.getItem(probe) === 'ok'; } catch { storageOK = false; }
      finally { try { localStorage.removeItem(probe); } catch { storageOK = false; } }
      results.push({ name: 'Browser storage', ok: storageOK, detail: storageOK ? 'Temporary read/write probe passed and was removed. Existing storage was untouched.' : 'Browser storage is blocked or unavailable.' });
      const root = document.getElementById('root');
      const rendering = !!root?.textContent?.trim() && !root.querySelector('[data-app-crashed]');
      results.push({ name: 'Interface', ok: rendering, detail: rendering ? 'The app is rendering. This is not a full interaction audit.' : 'The app is empty or displaying its recovery screen.' });
      const failures = queries.filter(query => query.getObserversCount() > 0 && query.state.status === 'error');
      const stalled = queries.filter(query => query.getObserversCount() > 0 && query.state.fetchStatus === 'fetching' && Date.now() - (pendingRequests.current.get(query.queryHash) ?? Date.now()) > 30000);
      results.push({ name: 'Active requests', ok: !failures.length && !stalled.length, detail: failures.length || stalled.length ? `${failures.length} failed and ${stalled.length} slow active request(s). Retry the affected screen.` : 'No active query failures detected. Progress writes time out after 15 seconds.' });
      if (user) {
        const { error } = await supabase.from('progress_milestones').select('id').eq('user_id', user.id).limit(1).abortSignal(AbortSignal.timeout(10000));
        results.push({ name: 'Progress storage connection', ok: !error, detail: error ? 'Unable to read your progress storage. Check your connection or sign in again.' : 'Your private progress storage is reachable. No records were changed.' });
      } else results.push({ name: 'Progress storage connection', ok: true, detail: 'Not tested while signed out. Browser storage was tested separately.' });
      if (version !== generation.current) return;
      setScan(false, results);
      results.filter(result => !result.ok).forEach(result => logDiagnostic('Warning', result.name, result.detail));
    } catch { if (version === generation.current) { results.push({ name: 'Scan engine', ok: false, detail: 'The check could not finish. Run Check to retry.' }); setScan(false, results); logDiagnostic('Warning', 'Diagnostics', 'The check could not finish.'); } }
    finally { busy.current = false; }
  };
  const repair = async () => {
    // Repair only this feature's cached state. Never erase persisted or financial data.
    await client.cancelQueries({ queryKey: ['real-progress'] });
    client.removeQueries({ queryKey: ['real-progress'], type: 'inactive' });
    await client.resetQueries({ queryKey: ['real-progress'], type: 'active' });
    clearDiagnostics(); logDiagnostic('Info', 'Diagnostics', 'Progress cache refreshed. Saved records and account storage were not changed.');
    await runCheck();
  };
  useEffect(() => {
    generation.current++;
    resetDiagnosticSession();
    pendingRequests.current.clear();
    const unsubscribe = client.getQueryCache().subscribe(event => {
      const query = event.query;
      if (query.state.fetchStatus === 'fetching') {
        if (!pendingRequests.current.has(query.queryHash)) pendingRequests.current.set(query.queryHash, Date.now());
      } else pendingRequests.current.delete(query.queryHash);
    });
    void runCheck();
    let lastTick = Date.now();
    const timer = window.setInterval(() => {
      const gap = Date.now() - lastTick; lastTick = Date.now();
      if (document.visibilityState !== 'visible') return;
      if (gap > 75000) logDiagnostic('Warning', 'Interface', 'The browser paused or responded late. An interaction audit may be needed.');
      void runCheck();
    }, 60000);
    const online = () => void runCheck();
    window.addEventListener('online', online);
    return () => { generation.current++; unsubscribe(); window.clearInterval(timer); window.removeEventListener('online', online); };
    // Refresh identity-scoped diagnostics when the signed-in user changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, loading]);
  return <Actions.Provider value={{ runCheck, repair }}>{children}</Actions.Provider>;
}
