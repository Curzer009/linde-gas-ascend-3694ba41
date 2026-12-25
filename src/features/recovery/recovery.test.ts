import { describe, expect, it, vi } from 'vitest';
import { handleRecovery, hashPasskey } from '../../../supabase/functions/_shared/recovery';

const dependencies = () => ({ saveRequest: vi.fn().mockResolvedValue(true), consumeKey: vi.fn().mockResolvedValue(null), updatePassword: vi.fn().mockResolvedValue(true) });
describe('admin-assisted recovery', () => {
  it('stores grievances for the admin without looking up or exposing an account', async () => {
    const deps = dependencies();
    expect(await handleRecovery({ action: 'request', username: 'grower', message: 'I cannot access my account.' }, deps)).toEqual({ status: 200, body: { ok: true } });
    expect(deps.saveRequest).toHaveBeenCalledWith({ username: 'grower', message: 'I cannot access my account.', telegram_handle: null });
    expect(deps.consumeKey).not.toHaveBeenCalled();
    expect(deps.updatePassword).not.toHaveBeenCalled();
  });
  it('does not claim delivery when storing a request fails', async () => {
    const deps = dependencies(); deps.saveRequest.mockResolvedValue(false);
    expect((await handleRecovery({ action: 'request', username: 'grower', message: 'Account access grievance' }, deps)).status).toBe(503);
  });
  it('never changes passwords for invalid, expired or used passkeys', async () => {
    const deps = dependencies();
    const result = await handleRecovery({ action: 'redeem', passkey: 'a'.repeat(64), password: 'new-password' }, deps);
    expect(result.status).toBe(400); expect(deps.updatePassword).not.toHaveBeenCalled();
  });
  it('uses only the account assigned to a hashed key and rejects a second redemption', async () => {
    const deps = dependencies(); deps.consumeKey.mockResolvedValueOnce('assigned-user');
    const input = { action: 'redeem' as const, passkey: 'b'.repeat(64), password: 'new-password' };
    expect((await handleRecovery(input, deps)).status).toBe(200);
    expect(deps.consumeKey).toHaveBeenCalledWith(await hashPasskey(input.passkey));
    expect(deps.consumeKey.mock.calls[0][0]).not.toBe(input.passkey);
    expect(deps.updatePassword).toHaveBeenCalledWith('assigned-user', 'new-password');
    expect((await handleRecovery(input, deps)).status).toBe(400);
    expect(deps.updatePassword).toHaveBeenCalledTimes(1);
  });
  it('requests a fresh key if password update fails after one-time consumption', async () => {
    const deps = dependencies(); deps.consumeKey.mockResolvedValue('assigned-user'); deps.updatePassword.mockResolvedValue(false);
    const result = await handleRecovery({ action: 'redeem', passkey: 'c'.repeat(64), password: 'new-password' }, deps);
    expect(result.status).toBe(503); expect(result.body.error).toContain('ask support for a new one');
  });
});
