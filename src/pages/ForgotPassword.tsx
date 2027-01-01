import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { submitRecovery } from '@/features/recovery/api';

const ForgotPassword = () => {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [telegram, setTelegram] = useState('');
  const [passkey, setPasskey] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const [error, setError] = useState('');

  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await submitRecovery({ action: 'request', username: username.trim(), message: message.trim(), ...(telegram.trim() ? { telegram_handle: telegram.trim() } : {}) });
      setSent(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to send your request.'); }
    finally { setLoading(false); }
  };
  const redeem = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await submitRecovery({ action: 'redeem', passkey: passkey.trim(), password });
      setPasskey(''); setPassword(''); setConfirm(''); setRecovered(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to recover your account.'); }
    finally { setLoading(false); }
  };

  return <div className="min-h-screen bg-transparent flex items-center justify-center px-6 py-12">
    <div className="w-full max-w-md">
      <Link to="/login" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 text-sm"><ArrowLeft size={16} /> Back to login</Link>
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full bg-gradient-gold flex items-center justify-center mx-auto mb-4"><MessageCircle className="text-primary-foreground" size={28} /></div>
        <h1 className="font-serif text-3xl font-bold text-foreground mb-2">Account Help</h1>
        <p className="text-muted-foreground text-sm">Tell the admin what went wrong. No email or phone number is needed.</p>
      </div>
      <Tabs defaultValue="help" onValueChange={() => setError('')}>
        <TabsList className="grid w-full grid-cols-2 mb-4"><TabsTrigger value="help">Help</TabsTrigger><TabsTrigger value="passkey">Use Recovery Passkey</TabsTrigger></TabsList>
        {error && <p role="alert" className="text-sm text-destructive mb-4">{error}</p>}
        <TabsContent value="help">
          {sent ? <div role="status" className="bg-card rounded-3xl border border-border p-8 space-y-4 text-center">
            <h2 className="font-serif text-xl font-bold">Request sent to Admin</h2>
            <p className="text-muted-foreground text-sm">Contact @usersupportagent on Telegram so support can verify account ownership and privately share your recovery passkey.</p>
          </div> : <form onSubmit={send} className="bg-card rounded-3xl border border-border p-8 space-y-5">
            <div><label htmlFor="help-username" className="block text-sm text-muted-foreground mb-2">Account username</label><Input id="help-username" value={username} onChange={e => setUsername(e.target.value)} maxLength={80} required autoComplete="username" placeholder="Your AGRILINK username" /></div>
            <div><label htmlFor="help-message" className="block text-sm text-muted-foreground mb-2">How can we help?</label><Textarea id="help-message" value={message} onChange={e => setMessage(e.target.value)} minLength={10} maxLength={2000} required placeholder="Describe your account access problem. Do not include passwords or passkeys." /></div>
            <div><label htmlFor="help-telegram" className="block text-sm text-muted-foreground mb-2">Your Telegram handle (optional)</label><Input id="help-telegram" value={telegram} onChange={e => setTelegram(e.target.value)} pattern="@[A-Za-z0-9_]{5,32}" maxLength={33} placeholder="@yourhandle" /></div>
            <Button type="submit" disabled={loading} className="w-full">{loading ? 'Sending...' : 'Send to Admin'}</Button>
          </form>}
        </TabsContent>
        <TabsContent value="passkey">
          {recovered ? <div role="status" className="bg-card rounded-3xl border border-border p-8 space-y-4 text-center"><h2 className="font-serif text-xl font-bold">Password updated</h2><p className="text-muted-foreground text-sm">Your recovery passkey is now used. Sign in with your new password.</p><Link to="/login" className="text-primary font-semibold">Return to sign in</Link></div> : <form onSubmit={redeem} className="bg-card rounded-3xl border border-border p-8 space-y-5">
            <p className="text-muted-foreground text-sm">Use the passkey support shared privately after verifying your account. It expires after 24 hours and works once.</p>
            <div><label htmlFor="recovery-passkey" className="block text-sm text-muted-foreground mb-2">Recovery passkey</label><Input id="recovery-passkey" type="password" value={passkey} onChange={e => setPasskey(e.target.value)} minLength={64} maxLength={64} required autoComplete="off" /></div>
            <div><label htmlFor="recovery-password" className="block text-sm text-muted-foreground mb-2">New password</label><Input id="recovery-password" type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} maxLength={128} required autoComplete="new-password" /></div>
            <div><label htmlFor="recovery-confirm" className="block text-sm text-muted-foreground mb-2">Confirm new password</label><Input id="recovery-confirm" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} minLength={8} maxLength={128} required autoComplete="new-password" /></div>
            <Button type="submit" disabled={loading} className="w-full">{loading ? 'Updating...' : 'Recover Account'}</Button>
          </form>}
        </TabsContent>
      </Tabs>
      <a href="https://t.me/usersupportagent" target="_blank" rel="noopener noreferrer" className="block text-center text-sm text-primary mt-6">Need help? Connect to @usersupportagent on Telegram</a>
    </div>
  </div>;
};
export default ForgotPassword;
