import { supabase } from '@/integrations/supabase/client';

export async function submitRecovery(body: Record<string, string>) {
  const { data, error } = await supabase.functions.invoke('account-recovery', { body });
  if (error) {
    let message = 'Unable to connect. Please try again.';
    try {
      const response = (error as { context?: Response }).context;
      if (response?.json) message = (await response.json()).error || message;
    } catch { /* Keep the safe connection message. */ }
    throw new Error(message);
  }
  if (!data?.ok) throw new Error(data?.error || 'Unable to process your request. Please try again.');
}
