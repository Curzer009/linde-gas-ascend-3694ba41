export type RecoveryAction =
  | { action: 'request'; username: string; message: string; telegram_handle?: string }
  | { action: 'redeem'; passkey: string; password: string };

export interface RecoveryDependencies {
  saveRequest: (request: { username: string; message: string; telegram_handle: string | null }) => Promise<boolean>;
  consumeKey: (hash: string) => Promise<string | null>;
  updatePassword: (userId: string, password: string) => Promise<boolean>;
}

export async function hashPasskey(key: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function handleRecovery(input: RecoveryAction, dependencies: RecoveryDependencies) {
  if (input.action === 'request') {
    const saved = await dependencies.saveRequest({
      username: input.username, message: input.message, telegram_handle: input.telegram_handle || null,
    });
    return saved
      ? { status: 200, body: { ok: true } }
      : { status: 503, body: { error: 'Unable to send your request. Please try again.' } };
  }
  const userId = await dependencies.consumeKey(await hashPasskey(input.passkey));
  if (!userId) return { status: 400, body: { error: 'This recovery passkey is invalid, expired or already used. Ask support for a new one.' } };
  // Consume atomically before changing the password, so simultaneous attempts cannot reuse a key.
  const updated = await dependencies.updatePassword(userId, input.password);
  return updated
    ? { status: 200, body: { ok: true } }
    : { status: 503, body: { error: 'Password could not be updated. This passkey has been used; ask support for a new one.' } };
}
