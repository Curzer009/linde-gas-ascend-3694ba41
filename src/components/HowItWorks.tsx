import { ShoppingBasket, Wallet, Truck, PackageCheck } from "lucide-react";

const steps = [
  {
    icon: ShoppingBasket,
    title: "Browse the catalogue",
    desc: "Pick from fertilizer, compost, LPG refills, oxygen refills and solar pump kits. Each listing shows the unit, the producer's share and the delivery window.",
  },
  {
    icon: Wallet,
    title: "Top up and order",
    desc: "Add funds to your AgriLink wallet by Mobile Money or card, then pay for your order. The price you see is the price you pay.",
  },
  {
    icon: Truck,
    title: "We deliver",
    desc: "Orders leave the producer within 24 hours of payment: 1–2 working days in Accra and 2–5 working days in other regions.",
  },
  {
    icon: PackageCheck,
    title: "Check and confirm",
    desc: "Inspect your goods on arrival. Anything short, damaged or off-spec can be reported within 48 hours for a replacement or wallet refund.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
            How Ordering Works
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            How It <span className="text-gradient-gold">Works</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed text-pretty">
            From producer to your gate in four steps. Every price, producer share and delivery window is shown before
            you order.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <div key={step.title} className="relative text-center group">
              <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-card border border-gold/20 flex items-center justify-center group-hover:glow-gold transition-all duration-300">
                <step.icon className="text-gold" size={32} />
              </div>
              <span
                aria-hidden
                className="absolute top-0 right-1/2 translate-x-12 -translate-y-1 text-gold/20 font-serif text-5xl font-bold"
              >
                {i + 1}
              </span>
              <h3 className="font-serif text-xl font-bold text-foreground mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
