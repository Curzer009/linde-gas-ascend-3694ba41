import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ForgotPassword from './ForgotPassword';
const mocks = vi.hoisted(() => ({ submit: vi.fn() }));
vi.mock('@/features/recovery/api', () => ({ submitRecovery: mocks.submit }));
beforeEach(() => vi.resetAllMocks()); afterEach(cleanup);
it('sends account grievances to Admin rather than requesting an email reset', async () => {
  mocks.submit.mockResolvedValue(undefined);
  render(<MemoryRouter><ForgotPassword /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Account username'), { target: { value: 'grower' } });
  fireEvent.change(screen.getByLabelText('How can we help?'), { target: { value: 'I cannot sign in to my account.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send to Admin' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Request sent to Admin');
  expect(mocks.submit).toHaveBeenCalledWith({ action: 'request', username: 'grower', message: 'I cannot sign in to my account.' });
});
it('keeps requests retryable when delivery fails', async () => {
  mocks.submit.mockRejectedValue(new Error('Unable to send your request.'));
  render(<MemoryRouter><ForgotPassword /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Account username'), { target: { value: 'grower' } });
  fireEvent.change(screen.getByLabelText('How can we help?'), { target: { value: 'I cannot sign in to my account.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send to Admin' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to send your request.');
  expect(screen.getByRole('button', { name: 'Send to Admin' })).toBeEnabled();
});
it('uses the admin passkey to recover an account and clears secret fields on success', async () => {
  mocks.submit.mockResolvedValue(undefined);
  render(<MemoryRouter><ForgotPassword /></MemoryRouter>);
  fireEvent.keyDown(screen.getByRole('tab', { name: 'Use Recovery Passkey' }), { key: 'Enter' });
  fireEvent.change(screen.getByLabelText('Recovery passkey'), { target: { value: 'a'.repeat(64) } });
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'new-test-password' } });
  fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'new-test-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Recover Account' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Password updated');
  expect(mocks.submit).toHaveBeenCalledWith({ action: 'redeem', passkey: 'a'.repeat(64), password: 'new-test-password' });
  expect(screen.queryByLabelText('Recovery passkey')).not.toBeInTheDocument();
});
it('does not send a passkey when the new passwords do not match', async () => {
  render(<MemoryRouter><ForgotPassword /></MemoryRouter>);
  fireEvent.keyDown(screen.getByRole('tab', { name: 'Use Recovery Passkey' }), { key: 'Enter' });
  fireEvent.change(screen.getByLabelText('Recovery passkey'), { target: { value: 'a'.repeat(64) } });
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'new-test-password' } });
  fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'different-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Recover Account' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match');
  expect(mocks.submit).not.toHaveBeenCalled();
});
