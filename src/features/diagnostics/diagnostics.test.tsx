import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { GlobalErrorBoundary } from './GlobalErrorBoundary';
import { clearDiagnostics, getDiagnostics, integrityIssues, logDiagnostic, progressIntegrity, resetDiagnosticSession, sanitizeMessage } from './store';
import { RuntimeMonitor } from './RuntimeMonitor';
afterEach(() => { cleanup(); resetDiagnosticSession(); vi.restoreAllMocks(); });
describe('Safe diagnostic rules', () => {
  it('finds non-finite numbers while allowing intentionally optional null fields', () => {
    expect(integrityIssues({ balance: NaN, nested: { value: Infinity }, phone: null })).toHaveLength(2);
    expect(integrityIssues({ phone: null, balance: 0 })).toEqual([]);
    const cyclic = { value: 1, self: null as unknown }; cyclic.self = cyclic;
    expect(integrityIssues(cyclic)).toEqual([]);
  });
  it('validates required milestone values without treating optional nulls as corruption', () => {
    expect(progressIntegrity({ milestones: [{ id: 'a', title: 'Plant', completion: 50 }] })).toEqual([]);
    expect(progressIntegrity({ milestones: [{ id: 'a', title: null, completion: NaN }] })).toHaveLength(1);
    expect(progressIntegrity(null)).toHaveLength(1);
  });
  it('bounds logs, tags severity, and redacts common credentials', () => {
    expect(sanitizeMessage('password=private Bearer secret jane@example.com https://example.com/token')).not.toMatch(/private|secret|jane@example|https:/);
    for (let index = 0; index < 90; index++) logDiagnostic('Warning', 'Progress', `Issue ${index}`);
    expect(getDiagnostics().logs).toHaveLength(80);
    expect(getDiagnostics().logs[0].severity).toBe('Warning');
    expect(Number.isNaN(Date.parse(getDiagnostics().logs[0].timestamp))).toBe(false);
    clearDiagnostics(); expect(getDiagnostics().logs).toEqual([]);
  });
  it('captures console and promise errors and restores the console on unmount', () => {
    const original = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = render(<RuntimeMonitor />);
    console.error('Test console failure');
    const event = new Event('unhandledrejection');
    Object.defineProperty(event, 'reason', { value: new Error('Test promise failure') });
    window.dispatchEvent(event);
    expect(getDiagnostics().logs.map(log => log.component)).toEqual(['Promise', 'Console']);
    unmount(); expect(console.error).toBe(original);
  });
  it('recovers a render failure without deleting storage', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('diagnostic-test-existing', 'keep');
    let broken = true;
    function SampleWidget() { if (broken) throw new Error('Test render failure'); return <p>Recovered widget</p>; }
    render(<GlobalErrorBoundary><SampleWidget /></GlobalErrorBoundary>);
    expect(screen.getByText('This screen needs a fresh start')).toBeInTheDocument();
    expect(getDiagnostics().logs[0].severity).toBe('Critical');
    broken = false; fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(screen.getByText('Recovered widget')).toBeInTheDocument();
    expect(localStorage.getItem('diagnostic-test-existing')).toBe('keep');
    localStorage.removeItem('diagnostic-test-existing');
  });
});
