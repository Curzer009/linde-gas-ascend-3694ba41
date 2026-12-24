import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Login from './Login';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), setSession: vi.fn(), navigate: vi.fn(), toast: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mocks.invoke }, auth: { setSession: mocks.setSession } } }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock('react-router-dom', async importOriginal => ({ ...await importOriginal<typeof import('react-router-dom')>(), useNavigate: () => mocks.navigate }));
beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);

function submit() {
  render(<MemoryRouter><Login /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Username, Phone Number or Email'), { target: { value: ' test ' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'not-a-real-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
}

it('keeps rejected credentials on the login page with recovery and retry available', async () => {
  mocks.invoke.mockResolvedValue({ data: null, error: { context: { status: 400 } } });
  submit();
  expect(await screen.findByRole('alert')).toHaveTextContent('Your sign-in details were not accepted');
  expect(screen.getByRole('link', { name: 'Forgot Password?' })).toHaveAttribute('href', '/forgot-password');
  expect(screen.getByRole('button', { name: 'Sign In' })).toBeEnabled();
  expect(mocks.navigate).not.toHaveBeenCalled();
  expect(mocks.setSession).not.toHaveBeenCalled();
});

it('restores retry after an unexpected connection failure', async () => {
  mocks.invoke.mockRejectedValue(new Error('Connection failed'));
  submit();
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to connect to sign-in');
  expect(screen.getByRole('button', { name: 'Sign In' })).toBeEnabled();
  expect(mocks.navigate).not.toHaveBeenCalled();
});

it('never navigates on a response without a valid session', async () => {
  mocks.invoke.mockResolvedValue({ data: {}, error: null });
  submit();
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to start your session');
  expect(mocks.navigate).not.toHaveBeenCalled();
});

it('navigates only after the returned session has been accepted', async () => {
  mocks.invoke.mockResolvedValue({ data: { session: { access_token: 'test-access', refresh_token: 'test-refresh' } }, error: null });
  mocks.setSession.mockResolvedValue({ error: null });
  submit();
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith('/products'));
  expect(mocks.invoke).toHaveBeenCalledWith('username-login', { body: { identifier: 'test', password: 'not-a-real-password' } });
});