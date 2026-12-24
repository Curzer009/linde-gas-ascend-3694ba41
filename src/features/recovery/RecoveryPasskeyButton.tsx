import { useState } from 'react';
import { KeyRound, Copy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export function RecoveryPasskeyButton({ userId, username }: { userId: string; username: string }) {
  const [open, setOpen] = useState(false);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [key, setKey] = useState('');
  const [expires, setExpires] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const changeOpen = (value: boolean) => { setOpen(value); setVerified(false); setKey(''); setExpires(''); setError(''); setCopied(false); };
  const generate = async () => {
    if (!verified) return;
    setLoading(true); setError('');
    try {
      const { data, error } = await supabase.rpc('admin_generate_recovery_passkey', { p_user_id: userId });
      if (error) throw error;
      const row = data?.[0];
      if (!row?.passkey) throw new Error('No passkey returned. Please try again.');
      setKey(row.passkey); setExpires(row.expires_at);
    } catch { setError('Unable to generate a recovery passkey. Administrator access is required; please retry.'); }
    finally { setLoading(false); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(key); setCopied(true); }
    catch { setError('Copy was unavailable. Select and copy the passkey below.'); }
  };
  return <>
    <Button size="sm" variant="outline" className="h-7 text-xs border-primary/20" onClick={() => changeOpen(true)} aria-label={`Recovery passkey for @${username}`}><KeyRound size={13} className="mr-1" /> Recovery Passkey</Button>
    <Dialog open={open} onOpenChange={value => { if (!loading) changeOpen(value); }}>
      <DialogContent className="bg-card border-border">
        <DialogHeader><DialogTitle>Recovery passkey for @{username}</DialogTitle><DialogDescription>Verify account ownership through @usersupportagent before generating or sharing a passkey.</DialogDescription></DialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {key ? <div className="space-y-4">
          <p className="text-muted-foreground text-sm">Shown only here. Share privately through Telegram, never in public messages. This passkey expires at {new Date(expires).toLocaleString()} and works once.</p>
          <code aria-label="Generated recovery passkey" className="block break-all rounded-xl bg-background p-4 text-sm select-all">{key}</code>
          <Button onClick={copy}><Copy size={14} className="mr-2" />{copied ? 'Copied' : 'Copy Passkey'}</Button>
          <p className="text-sm text-muted-foreground">Tell the user to open Forgot Password → Use Recovery Passkey and set a new password. Generating another key replaces this one.</p>
        </div> : <div className="space-y-4">
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} disabled={loading} className="mt-1" />I verified this account owner privately through @usersupportagent.</label>
          <p className="text-muted-foreground text-xs">Valid for 24 hours, one use only. Any earlier recovery passkey for this account will be invalidated.</p>
          <Button onClick={generate} disabled={!verified || loading}>{loading ? 'Generating...' : 'Generate Passkey'}</Button>
        </div>}
      </DialogContent>
    </Dialog>
  </>;
}
