import { Check, Loader2, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { catalog, cedis, entryPrice, producerSharePercent, type CatalogProduct } from "@/data/catalog";

interface ProductCardProps {
  product: CatalogProduct;
  balance: number;
  onPurchased: () => void;
}

const ProductCard = ({ product, balance, onPurchased }: ProductCardProps) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const insufficient = balance < product.price;

  const handleOrder = async () => {
    if (!user) return;

    if (insufficient) {
      toast({
        title: "Shopping balance too low",
        description: `Add at least ${cedis(product.price - balance)} to your wallet to order ${product.name}.`,
        variant: "destructive",
      });
      navigate("/wallet");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-transaction", {
        body: { amount: product.price, type: "purchase", notes: product.name },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({
        title: "Order placed",
        description: `${product.name} (${product.unit}) · ${cedis(product.price)} paid from your wallet. We'll call to confirm delivery.`,
      });
      onPurchased();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Please try again.";
      toast({ title: "Order failed", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="group relative flex flex-col bg-card rounded-3xl border border-gold/10 overflow-hidden hover:border-gold/30 transition-all duration-500 hover:glow-gold">
      <div className="relative h-48 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={640}
          height={640}
          className={`w-full h-full ${product.fit === "contain" ? "object-contain" : "object-cover"} group-hover:scale-105 transition-transform duration-700`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
        <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-background/80 backdrop-blur text-xs font-semibold text-foreground border border-gold/20">
          {product.unit}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col p-7 -mt-6">
        <h3 className="font-serif text-xl font-bold text-foreground mb-1.5">{product.name}</h3>
        <p className="text-muted-foreground text-sm leading-relaxed mb-5">{product.summary}</p>

        <ul className="space-y-2 mb-6">
          {product.specs.map((spec) => (
            <li key={spec} className="flex items-start gap-2 text-sm text-foreground/85 leading-relaxed">
              <Check size={15} className="mt-0.5 shrink-0 text-gold" />
              <span>{spec}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto">
          <div className="flex items-end justify-between gap-3 mb-4">
            <div>
              <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Price</p>
              <p className="text-4xl font-serif font-bold text-gradient-gold leading-none">
                {cedis(product.price)}
              </p>
            </div>
            <p className="text-xs text-right text-muted-foreground leading-relaxed">
              per {product.unit}
              <br />
              <span className="text-foreground/80 font-semibold">
                {producerSharePercent(product)}% to producer
              </span>
            </p>
          </div>

          <div className="bg-background/50 rounded-2xl p-4 mb-4 space-y-2 border border-gold/5 text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Producer receives</span>
              <span className="text-foreground font-semibold">{cedis(product.producerShare)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Delivery &amp; handling</span>
              <span className="text-foreground font-semibold">{cedis(product.handling)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">AgriLink fee</span>
              <span className="text-foreground font-semibold">{cedis(product.platformFee)}</span>
            </div>
          </div>

          <p className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed mb-5">
            <Truck size={14} className="mt-0.5 shrink-0 text-gold" />
            <span>{product.delivery}</span>
          </p>

          {!user ? (
            <Link
              to="/login"
              className="block w-full py-3.5 rounded-2xl bg-gradient-gold text-primary-foreground font-bold text-sm text-center hover:opacity-90 transition-opacity"
            >
              Sign in to order
            </Link>
          ) : (
            <button
              onClick={handleOrder}
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-gold text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Placing order...
                </>
              ) : insufficient ? (
                <>Add funds to order · {cedis(product.price)}</>
              ) : (
                <>Order now · {cedis(product.price)}</>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

const ProductsSection = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);

  const fetchBalance = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("profiles")
      .select("bonus_balance")
      .eq("user_id", user.id)
      .single();
    if (data) setBalance(Number((data as { bonus_balance?: number | null }).bonus_balance ?? 0));
  };

  useEffect(() => {
    fetchBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <section id="products" className="py-24 relative">
      <div className="container mx-auto px-6">
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
            Shop Farm Supplies
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Inputs priced <span className="text-gradient-gold">in the open</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed text-pretty">
            Five supply lines for farms, agro-processors and households,{" "}
            <span className="text-foreground font-semibold">starting from {cedis(entryPrice)}</span>. Every price shows
            what the producer receives, what delivery costs and what AgriLink keeps.
          </p>
          {user && (
            <p className="text-foreground mt-5 text-sm">
              Shopping balance: <span className="text-gold font-bold">₵{balance.toFixed(2)}</span> ·{" "}
              <Link to="/wallet" className="underline underline-offset-4 hover:text-gold transition-colors">
                Add funds
              </Link>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {catalog.map((product) => (
            <ProductCard key={product.id} product={product} balance={balance} onPurchased={fetchBalance} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
