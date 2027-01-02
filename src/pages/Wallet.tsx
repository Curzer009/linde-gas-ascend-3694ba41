import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowDownCircle, ArrowUpCircle, Wallet as WalletIcon, Loader2, ReceiptText } from "lucide-react";
import DashboardNav from "@/components/DashboardNav";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { grossUp, paystackFee } from "@/lib/paystackFee";
import { useToast } from "@/hooks/use-toast";
import mtnLogo from "@/assets/network-mtn.png";
import telecelLogo from "@/assets/network-telecel.png";
import airteltigoLogo from "@/assets/network-airteltigo.png";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NETWORKS = [
  { id: "MTN", label: "MTN", logo: mtnLogo },
  { id: "TELECEL", label: "Telecel", logo: telecelLogo },
  { id: "AIRTELTIGO", label: "AirtelTigo", logo: airteltigoLogo },
] as const;

const Wallet = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const paymentConfig = useQuery({
    queryKey: ["paystack-mode", user?.id],
    enabled: Boolean(user),
    staleTime: 0,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("paystack-checkout", { body: { action: "config" } });
      if (error) throw error;
      return data as { mode: "test" | "live"; configured: boolean; public_key: string | null };
    },
  });
  const [balance, setBalance] = useState(0);
  const [bonusBalance, setBonusBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [txid, setTxid] = useState("");
  const [depositAccount, setDepositAccount] = useState("");
  const [submittingTxid, setSubmittingTxid] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [networkProvider, setNetworkProvider] = useState<"MTN" | "TELECEL" | "AIRTELTIGO">("MTN");
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw" | "transactions">("deposit");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactions, setTransactions] = useState<Array<{
    id: string;
    amount: number;
    type: string;
    status: string;
    reference: string | null;
    created_at: string;
  }>>([]);

  const fetchBalance = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("profiles")
      .select("balance, bonus_balance")
      .eq("user_id", user.id)
      .single();
    if (data) {
      setBalance(Number(data.balance));
      setBonusBalance(Number((data as any).bonus_balance ?? 0));
    }
  };

  const fetchTransactions = async () => {
    if (!user) return;
    setTransactionsLoading(true);
    const { data, error } = await supabase
      .from("transactions")
      .select("id, amount, type, status, reference, created_at")
      .eq("user_id", user.id)
      .in("type", ["deposit", "withdrawal", "admin_credit", "bonus_credit", "purchase"])
      .order("created_at", { ascending: false })
      .limit(20);

    if (!error && data) {
      setTransactions(
        data.map((tx) => ({
          ...tx,
          amount: Number(tx.amount),
        }))
      );
    }
    setTransactionsLoading(false);
  };

  useEffect(() => {
    fetchBalance();
    fetchTransactions();
  }, [user]);

  // Handle Paystack redirect: verify the payment and credit wallet immediately
  useEffect(() => {
    const reference =
      searchParams.get("reference") || searchParams.get("trxref");
    if (!reference || !user) return;

    let cancelled = false;
    setVerifying(true);

    const verify = async () => {
      let credited = false;
      let lastAmount: number | null = null;
      let testConfirmed = false;

      // Poll up to 6 times (covers race with webhook + Paystack confirmation)
      for (let attempt = 0; attempt < 6 && !cancelled; attempt++) {
        try {
          const { data, error } = await supabase.functions.invoke(
            "paystack-verify",
            { body: { reference } }
          );
          if (error) throw error;
          if (data?.success) {
            if (data.mode === "test") {
              testConfirmed = true;
              break;
            }
            credited = data.credited;
            lastAmount = data.amount ?? null;
            if (typeof data.balance === "number") setBonusBalance(data.balance);
            if (credited) break;
          }
        } catch (e) {
          console.error("verify attempt failed", e);
        }
        await new Promise((r) => setTimeout(r, 2000));
      }

      if (cancelled) return;

      await fetchBalance();
      await fetchTransactions();
      setVerifying(false);

      // Clean the URL
      searchParams.delete("reference");
      searchParams.delete("trxref");
      setSearchParams(searchParams, { replace: true });

      if (testConfirmed) {
        toast({ title: "Test payment confirmed", description: "No real money was charged. Your real balances and referral rewards are unchanged." });
      } else if (credited) {
        toast({
          title: "Payment successful",
          description:
            lastAmount != null
              ? `₵${lastAmount.toFixed(2)} added to your wallet.`
              : "Your wallet has been credited.",
        });
      } else {
        toast({
          title: "Payment processing",
          description:
            "We couldn't confirm your payment yet. Your balance will update shortly.",
        });
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, searchParams.get("reference"), searchParams.get("trxref")]);


  const handleDeposit = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("paystack-checkout", {
        body: { amount: val, productName: "Wallet Deposit", origin: window.location.origin },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (!data?.authorization_url) throw new Error("No checkout URL returned");

      window.location.href = data.authorization_url;
    } catch (err: any) {
      toast({ title: "Deposit failed", description: err.message, variant: "destructive" });
      setLoading(false);
    }
  };

  const handleSubmitTxid = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }
    if (!txid.trim()) {
      toast({ title: "Transaction ID is required.", variant: "destructive" });
      return;
    }

    setSubmittingTxid(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-deposit", {
        body: {
          amount: val,
          txid: txid.trim(),
          currency: "GHS",
          deposit_account: depositAccount.trim() || null,
        },
      });
      if (error) {
        let message = error.message;
        try {
          const ctx = (error as any).context;
          if (ctx?.json) message = (await ctx.json())?.error || message;
        } catch { /* ignore */ }
        throw new Error(message);
      }
      if (data?.error) throw new Error(data.error);

      toast({
        title: "Transaction ID submitted",
        description: "Your deposit is pending verification. Your balance updates once it is confirmed.",
      });
      setTxid("");
      setDepositAccount("");
      setAmount("");
      fetchTransactions();
    } catch (err: any) {
      toast({ title: "Submission failed", description: err.message, variant: "destructive" });
    } finally {
      setSubmittingTxid(false);
    }
  };


  const MIN_WITHDRAWAL = 20;

  const handleWithdraw = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }
    if (val < MIN_WITHDRAWAL) {
      toast({ title: `Minimum withdrawal is ₵${MIN_WITHDRAWAL}`, variant: "destructive" });
      return;
    }
    if (val > balance) {
      toast({ title: "Insufficient balance", variant: "destructive" });
      return;
    }

    const phoneTrimmed = phoneNumber.trim();
    if (!/^[0-9+\-\s]{9,15}$/.test(phoneTrimmed)) {
      toast({ title: "Enter a valid phone number", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-transaction", {
        body: {
          amount: val,
          type: "withdrawal",
          phone_number: phoneTrimmed,
          network_provider: networkProvider,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({
        title: `Withdrawal request of ₵${val.toFixed(2)} submitted. Processing within 24hrs.`,
      });
      setAmount("");
      setPhoneNumber("");
      fetchTransactions();
    } catch (err: any) {
      toast({ title: "Request failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <DashboardNav />
      <div className="pt-24 pb-16 container mx-auto px-6">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
            Wallet
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            Your <span className="text-gradient-gold">Balance</span>
          </h1>
        </div>

        {/* Balance Cards */}
        <div role="status" className="max-w-2xl mx-auto mb-6 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground">
          {paymentConfig.isPending ? "Checking payment mode…" : paymentConfig.isError ? "Payment mode unavailable. Please refresh before making a payment." : <>
            <strong>{paymentConfig.data?.mode === "test" ? "Paystack Test Mode" : "Paystack Live Mode"}</strong>
            <p className="mt-1 text-muted-foreground">{paymentConfig.data?.mode === "test" ? "Test payments only. They do not add real funds, activate products, or earn referral rewards." : "Real payments are enabled."}</p>
            {!paymentConfig.data?.configured && <p className="mt-1 text-destructive">This payment mode needs to be configured before checkout.</p>}
          </>}
        </div>
        <div className="max-w-2xl mx-auto mb-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-card rounded-3xl border border-gold/10 p-6 text-center">
            <WalletIcon className="text-gold mx-auto mb-3" size={36} />
            <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Available Balance</p>
            <p className="text-4xl font-serif font-bold text-gradient-gold">₵{balance.toFixed(2)}</p>
          </div>
          <div className="bg-card rounded-3xl border border-gold/10 p-6 text-center">
            <WalletIcon className="text-gold mx-auto mb-3" size={36} />
            <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Bonus Balance</p>
            <p className="text-4xl font-serif font-bold text-gradient-gold">₵{bonusBalance.toFixed(2)}</p>
            {verifying && (
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gold">
                <Loader2 className="animate-spin" size={14} />
                Confirming payment…
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-lg mx-auto">
          <div className="flex mb-6 bg-card rounded-2xl border border-gold/10 overflow-hidden">
            <button
              onClick={() => setActiveTab("deposit")}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === "deposit" ? "bg-gradient-gold text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <ArrowDownCircle className="inline mr-2" size={18} /> Deposit
            </button>
            <button
              onClick={() => setActiveTab("withdraw")}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === "withdraw" ? "bg-gradient-gold text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <ArrowUpCircle className="inline mr-2" size={18} /> Withdraw
            </button>
            <button
              onClick={() => setActiveTab("transactions")}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === "transactions" ? "bg-gradient-gold text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <ReceiptText className="inline mr-2" size={18} /> History
            </button>
          </div>

          {activeTab !== "transactions" ? (
          <div className="bg-card rounded-3xl border border-gold/10 p-8 space-y-5">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                Amount (₵)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min="0"
                className="w-full px-4 py-3 rounded-xl bg-background border border-gold/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/30 transition-colors"
              />
            </div>

            {activeTab === "withdraw" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Network Provider
                  </label>
                  <Select
                    value={networkProvider}
                    onValueChange={(v) => setNetworkProvider(v as typeof networkProvider)}
                  >
                    <SelectTrigger className="w-full h-12 px-4 rounded-xl bg-background border-gold/10 text-foreground hover:border-gold/30 focus:ring-gold/30">
                      <SelectValue>
                        {(() => {
                          const n = NETWORKS.find((x) => x.id === networkProvider)!;
                          return (
                            <div className="flex items-center gap-2">
                              <img src={n.logo} alt={n.label} width={24} height={24} className="h-6 w-6 object-contain" />
                              <span className="font-semibold">{n.label}</span>
                            </div>
                          );
                        })()}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-card border-gold/20">
                      {NETWORKS.map((n) => (
                        <SelectItem key={n.id} value={n.id} className="focus:bg-gold/10">
                          <div className="flex items-center gap-2">
                            <img src={n.logo} alt={n.label} width={24} height={24} className="h-6 w-6 object-contain" />
                            <span className="font-semibold">{n.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Mobile Money Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 0241234567"
                    inputMode="tel"
                    maxLength={15}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-gold/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/30 transition-colors"
                  />
                </div>
              </>
            )}
            <button
              onClick={activeTab === "deposit" ? handleDeposit : handleWithdraw}
              disabled={loading || (activeTab === "deposit" && (!paymentConfig.data?.configured || paymentConfig.isError))}
              className="w-full py-4 rounded-xl bg-gradient-gold text-primary-foreground font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading
                ? "Processing..."
                : activeTab === "deposit"
                ? "Recharge"
                : "Request Withdrawal"}
            </button>
            {activeTab === "deposit" && parseFloat(amount) > 0 && (
              <div className="rounded-xl border border-gold/20 bg-gold/5 px-4 py-3 text-xs text-foreground/80 space-y-1">
                <div className="flex justify-between"><span>Recharge amount</span><span className="font-semibold">₵{parseFloat(amount).toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Payment processing charge</span><span className="font-semibold">₵{paystackFee(parseFloat(amount)).toFixed(2)}</span></div>
                <div className="flex justify-between border-t border-gold/20 pt-1"><span className="font-semibold text-gold">Total to pay</span><span className="font-bold text-gold">₵{grossUp(parseFloat(amount)).toFixed(2)}</span></div>
              </div>
            )}
            {activeTab === "withdraw" && (
              <div className="rounded-xl border border-gold/20 bg-gold/5 px-4 py-3 text-xs text-foreground/80 space-y-1">
                <p><span className="font-semibold text-gold">Minimum withdrawal:</span> ₵{MIN_WITHDRAWAL}.00</p>
                <p>A 15% processing fee applies. Requests are reviewed within 24–72 hours (excluding weekends &amp; public holidays).</p>
              </div>
            )}
            <p className="text-muted-foreground text-xs text-center">
              {activeTab === "deposit"
                ? "Deposits top up your bonus balance, used to recharge products. You'll be redirected to the AGRILINK payment page to complete payment via Mobile Money."
                : "Withdrawals are processed within 24 hours."}
            </p>
          </div>
          ) : (
          <div className="bg-card rounded-3xl border border-gold/10 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold text-foreground">Recent Transactions</h2>
              {transactionsLoading && <Loader2 className="text-gold animate-spin" size={18} />}
            </div>

            {transactions.length === 0 && !transactionsLoading ? (
              <div className="rounded-2xl border border-gold/10 bg-background/40 px-4 py-8 text-center text-sm text-muted-foreground">
                No deposits or withdrawals yet.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => {
                  const isDeposit = tx.type === "deposit";
                  const created = new Date(tx.created_at).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <div key={tx.id} className="flex items-center justify-between gap-4 rounded-2xl border border-gold/10 bg-background/40 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {isDeposit ? (
                          <ArrowDownCircle className="shrink-0 text-gold" size={22} />
                        ) : (
                          <ArrowUpCircle className="shrink-0 text-muted-foreground" size={22} />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground capitalize">{tx.type}</p>
                          <p className="text-xs text-muted-foreground">{created}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${isDeposit ? "text-gold" : "text-foreground"}`}>
                          {isDeposit ? "+" : "-"}₵{tx.amount.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">{tx.status}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wallet;
