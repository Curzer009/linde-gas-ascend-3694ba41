import { useEffect } from 'react';
import { logDiagnostic } from './store';
export function RuntimeMonitor() {
  useEffect(() => {
    const runtime = (event: ErrorEvent) => logDiagnostic('Critical', 'Runtime', event.message || 'An uncaught runtime error occurred.');
    const rejection = (event: PromiseRejectionEvent) => logDiagnostic('Critical', 'Promise', event.reason instanceof Error ? event.reason.message : 'An asynchronous operation failed.');
    const originalError = console.error;
    const originalWarn = console.warn;
    const capture = (severity: 'Critical' | 'Warning', args: unknown[]) => {
      // Never serialize arbitrary objects: they may contain account or credential data.
      const text = args.map(arg => arg instanceof Error ? arg.message : typeof arg === 'string' ? arg : '[details omitted]').join(' ');
      logDiagnostic(/React Router Future Flag Warning/.test(text) ? 'Info' : severity, 'Console', text);
    };
    console.error = (...args) => { originalError.apply(console, args); capture('Critical', args); };
    console.warn = (...args) => { originalWarn.apply(console, args); capture('Warning', args); };
    window.addEventListener('error', runtime);
    window.addEventListener('unhandledrejection', rejection);
    return () => { console.error = originalError; console.warn = originalWarn; window.removeEventListener('error', runtime); window.removeEventListener('unhandledrejection', rejection); };
  }, []);
  return null;
}
