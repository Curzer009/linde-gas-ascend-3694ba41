import { Link } from "react-router-dom";
import heroImg from "@/assets/hero-agrilink.png";
import { ArrowDown, HandCoins, Truck, Wallet } from "lucide-react";

const highlights = [
  { icon: HandCoins, label: "80–87%", desc: "of each sale paid to producers" },
  { icon: Truck, label: "2–5 days", desc: "delivery across Ghana" },
  { icon: Wallet, label: "MoMo & card", desc: "pay from your AgriLink wallet" },
];

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <img
        src={heroImg}
        alt="Bagged fertilizer being loaded onto a pickup truck at a farm supply depot in Ghana"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-background/60" />

      <div className="relative z-10 container mx-auto px-6 pt-28 pb-24">
        <div className="max-w-2xl">
          <div className="animate-fade-up">
            <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 bg-background/40 backdrop-blur text-gold text-xs font-semibold uppercase tracking-widest mb-6">
              Farm inputs · delivered across Ghana
            </span>
          </div>

          <h1 className="animate-fade-up-delay font-serif text-5xl md:text-7xl font-bold leading-tight mb-6">
            <span className="text-foreground">Better inputs.</span>
            <br />
            <span className="text-gradient-gold">Fairer prices.</span>
          </h1>

          <p className="animate-fade-up-delay-2 text-lg md:text-xl text-foreground/80 max-w-xl mb-10 leading-relaxed text-pretty">
            AgriLink buys fertilizer, compost, gas refills and solar pump kits straight from Ghanaian producers and
            delivers them to your farm or home. Producers keep <span className="text-gold font-semibold">80–87%</span>{" "}
            of every sale — you pay the normal market price.
          </p>

          <div className="animate-fade-up-delay-2 flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-14">
            <Link
              to="/products"
              className="px-8 py-4 rounded-full bg-gradient-gold text-primary-foreground font-bold text-lg hover:opacity-90 transition-opacity glow-gold"
            >
              Browse products
            </Link>
            <a
              href="#how-it-works"
              className="px-8 py-4 rounded-full border border-gold/30 bg-background/40 backdrop-blur text-gold font-semibold text-lg hover:bg-gold/10 transition-colors"
            >
              How ordering works
            </a>
          </div>

          <div className="animate-fade-up-delay-2 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
            {highlights.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-center gap-3 bg-card/60 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-gold/10"
              >
                <Icon className="text-gold shrink-0" size={22} />
                <div className="text-left">
                  <p className="text-foreground font-semibold text-sm">{label}</p>
                  <p className="text-muted-foreground text-xs leading-snug">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <a
        href="#how-it-works"
        aria-label="Scroll to how ordering works"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float"
      >
        <ArrowDown className="text-gold/60" size={28} />
      </a>
    </section>
  );
};

export default HeroSection;
