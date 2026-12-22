import { act, render, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { DiagnosticsProvider, useDiagnosticActions } from './DiagnosticsProvider';
import { getDiagnostics, resetDiagnosticSession } from './store';
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false }) }));
let actions: ReturnType<typeof useDiagnosticActions>;
function Capture() { actions = useDiagnosticActions(); return <p>Interface ready</p>; }
afterEach(() => { cleanup(); resetDiagnosticSession(); vi.useRealTimers(); });
it('checks every 60 seconds and repairs only Progress state without clearing saved storage or other queries', async () => {
  vi.useFakeTimers();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['wallet'], { balance: 100 });
  client.setQueryData(['real-progress', 'test-user'], { milestones: [{ id: 'a', title: null, completion: NaN }] });
  localStorage.setItem('unrelated-account-state', 'preserve');
  render(<QueryClientProvider client={client}><DiagnosticsProvider><Capture /></DiagnosticsProvider></QueryClientProvider>, { container: (() => { const root = document.createElement('div'); root.id = 'root'; document.body.appendChild(root); return root; })() });
  expect(getDiagnostics().results.find(row => row.name === 'Data integrity')?.ok).toBe(false);
  const firstCheck = getDiagnostics().checkedAt;
  await act(async () => { vi.advanceTimersByTime(60000); });
  expect(getDiagnostics().checkedAt).not.toBe(firstCheck);
  await act(async () => { await actions.repair(); });
  expect(client.getQueryData(['real-progress', 'test-user'])).toBeUndefined();
  expect(client.getQueryData(['wallet'])).toEqual({ balance: 100 });
  expect(localStorage.getItem('unrelated-account-state')).toBe('preserve');
  expect(getDiagnostics().results.find(row => row.name === 'Data integrity')?.ok).toBe(true);
  expect(Object.keys(localStorage).some(key => key.startsWith('agrilink:diagnostic-probe:'))).toBe(false);
  localStorage.removeItem('unrelated-account-state');
});
