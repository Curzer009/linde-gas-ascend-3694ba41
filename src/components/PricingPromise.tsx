import { HandCoins, Sprout, Truck, ChevronDown } from "lucide-react";

const pillars = [
  {
    icon: HandCoins,
    title: "80–87% goes to producers",
    body: "Every listing shows the producer's share in cedis. That share is paid before an order is dispatched, with no chain of middlemen between the farm and your gate.",
  },
  {
    icon: Sprout,
    title: "Normal market prices",
    body: "Buyers pay the going rate for the same goods. Because we buy direct, producers earn a stronger margin without charging you more than the market.",
  },
  {
    icon: Truck,
    title: "Delivery included",
    body: "The listed price includes delivery and handling. Orders leave within 24 hours: 1–2 working days in Accra, 2–5 working days in other regions.",
  },
];

const faqs = [
  {
    q: "What am I buying?",
    a: "Farm inputs and agro supplies — fertilizer, compost, LPG refills, oxygen refills and solar pump kits. These are goods delivered to you. AgriLink does not sell investment products, and no purchase earns returns, interest or income.",
  },
  {
    q: "How do I pay?",
    a: "Top up your AgriLink wallet by Mobile Money or card, then order from your shopping balance. The payment processing charge is shown before you confirm a top-up.",
  },
  {
    q: "What if something is wrong with my order?",
    a: "Inspect your goods on arrival. If anything is short, damaged or off-spec, send a ticket from the support panel within 48 hours with a photo. Verified claims get a replacement or a refund to your wallet.",
  },
  {
    q: "Can I return an order?",
    a: "Unopened, undamaged goods can be returned within 7 days of delivery. Gas and oxygen refills cannot be returned once the seal is broken, unless they are faulty.",
  },
];

const PricingPromise = () => {
  return (
    <section id="pricing" className="py-24 bg-secondary/20">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
            Pricing &amp; Buyer Protection
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Producers earn more. You pay the <span className="text-gradient-gold">normal price.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed text-pretty">
            AgriLink buys straight from producers and delivers to you, so there is no chain of intermediaries marking up the price.
            Producers keep 80–87% of every sale while you pay a standard market price for the same goods.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="bg-card rounded-3xl border border-gold/10 p-8 hover:border-gold/25 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-5">
                <pillar.icon className="text-gold" size={24} />
              </div>
              <h3 className="font-serif text-xl font-bold text-foreground mb-3">{pillar.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto">
          <h3 className="font-serif text-2xl font-bold text-foreground text-center mb-6">
            Questions buyers ask
          </h3>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group bg-card rounded-2xl border border-gold/10 px-6 py-4 open:border-gold/25"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-foreground font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-gold transition-transform duration-300 group-open:rotate-180"
                  />
                </summary>
                <p className="text-muted-foreground text-sm leading-relaxed pt-3">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingPromise;
