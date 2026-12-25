import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RecoveryPasskeyButton } from './RecoveryPasskeyButton';
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));
beforeEach(() => vi.resetAllMocks()); afterEach(cleanup);
it('requires the admin to confirm private ownership verification before generating a key for the selected user', async () => {
  mocks.rpc.mockResolvedValue({ data: [{ passkey: 'a'.repeat(64), expires_at: '2026-12-25T12:00:00Z' }], error: null });
  render(<RecoveryPasskeyButton userId="selected-user" username="grower" />);
  fireEvent.click(screen.getByRole('button', { name: 'Recovery passkey for @grower' }));
  expect(screen.getByRole('button', { name: 'Generate Passkey' })).toBeDisabled();
  expect(mocks.rpc).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Generate Passkey' }));
  expect(await screen.findByLabelText('Generated recovery passkey')).toHaveTextContent('a'.repeat(64));
  expect(mocks.rpc).toHaveBeenCalledWith('admin_generate_recovery_passkey', { p_user_id: 'selected-user' });
});
