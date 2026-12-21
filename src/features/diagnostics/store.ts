import { useSyncExternalStore } from 'react';
export type Severity = 'Info' | 'Warning' | 'Critical';
export type DiagnosticLog = { id: number; timestamp: string; severity: Severity; component: string; message: string };
export type ScanResult = { name: string; ok: boolean; detail: string };
let snapshot: { logs: DiagnosticLog[]; results: ScanResult[]; scanning: boolean; checkedAt: string | null } = { logs: [], results: [], scanning: false, checkedAt: null };
const listeners = new Set<() => void>();
let sequence = 0;
function emit() { listeners.forEach(listener => listener()); }
export function sanitizeMessage(value: string) {
  return value.replace(/Bearer\s+\S+/gi, '[redacted]').replace(/eyJ[\w.-]+/g, '[redacted]').replace(/https?:\/\/\S+/g, '[URL]').replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, '[email]').replace(/((?:token|password|secret|api[_-]?key)\s*[=:]\s*)[^\s,;]+/gi, '$1[redacted]').slice(0, 240);
}
export function logDiagnostic(severity: Severity, component: string, message: string) {
  const safe = sanitizeMessage(message);
  const last = snapshot.logs[0];
  if (last?.message === safe && last?.component === component && Date.now() - Date.parse(last.timestamp) < 5000) return;
  snapshot = { ...snapshot, logs: [{ id: ++sequence, timestamp: new Date().toISOString(), severity, component: sanitizeMessage(component).slice(0, 80), message: safe }, ...snapshot.logs].slice(0, 80) }; emit();
}
export function setScan(scanning: boolean, results?: ScanResult[]) {
  snapshot = { ...snapshot, scanning, ...(results ? { results, checkedAt: new Date().toISOString() } : {}) }; emit();
}
export function clearDiagnostics() { snapshot = { ...snapshot, logs: [] }; emit(); }
export function resetDiagnosticSession() { snapshot = { logs: [], results: [], scanning: false, checkedAt: null }; emit(); }
export function getDiagnostics() { return snapshot; }
export function useDiagnostics() { return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, getDiagnostics); }
export function integrityIssues(value: unknown, path = 'state', seen = new WeakSet<object>(), depth = 0): string[] {
  if (typeof value === 'number' && !Number.isFinite(value)) return [`${path}: non-finite number`];
  // Null and undefined can be intentional (e.g. an optional phone or an unloaded query).
  if (!value || typeof value !== 'object' || depth > 8 || seen.has(value)) return [];
  seen.add(value);
  return Object.entries(value).slice(0, 200).flatMap(([key, child]) => integrityIssues(child, `${path}.${key}`, seen, depth + 1));
}
export function progressIntegrity(value: unknown): string[] {
  if (!value || typeof value !== 'object' || !('milestones' in value)) return ['Progress state has an invalid structure.'];
  const rows = (value as { milestones: unknown }).milestones;
  if (!Array.isArray(rows)) return ['Progress milestones must be a list.'];
  return rows.flatMap(row => !row || typeof row.id !== 'string' || typeof row.title !== 'string' || !row.title.trim() || !Number.isInteger(row.completion) || row.completion < 0 || row.completion > 100 ? ['A milestone has missing or invalid required values.'] : []);
}
