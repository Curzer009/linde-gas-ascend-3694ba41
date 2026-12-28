import { Link } from "react-router-dom";
import { Briefcase, Smartphone, Sprout } from "lucide-react";

const aims = [
  {
    icon: Briefcase,
    title: "Work and livelihoods",
    body: "AgriLink is meant to help individuals find work and build an income in agriculture — on the farm, in input supply, in agro-processing and in rural delivery.",
  },
  {
    icon: Smartphone,
    title: "Agriculture, digitised",
    body: "We are moving the everyday business of farming online: browsing inputs, comparing prices, ordering and paying from a phone instead of a queue at a depot.",
  },
  {
    icon: Sprout,
    title: "Grown in Ghana",
    body: "Ghanaian producers, prices in cedis from ₵120, and delivery to farms and households across the country.",
  },
];

const MissionSection = () => {
  return (
    <section id="about" className="py-24">
      <div className="container mx-auto px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center max-w-6xl mx-auto">
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
              About AgriLink
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
              Digital tools for the people who <span className="text-gradient-gold">work the land.</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-5 text-pretty">
              AgriLink is a Ghanaian farm-supply storefront built around one idea: agriculture is one of the
              country&apos;s biggest sources of work, and the people in it deserve a simpler way to buy, sell and earn.
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8 text-pretty">
              We help individuals get into and stay in agricultural work, and we bring the supply side of farming
              online — clearer prices, easier ordering, and goods that reach the farm when they are needed.
            </p>
            <Link
              to="/about"
              className="text-gold font-semibold hover:text-gold/80 transition-colors inline-flex items-center gap-1"
            >
              Read more about us
            </Link>
          </div>

          <div className="space-y-4">
            {aims.map((aim) => (
              <div
                key={aim.title}
                className="flex gap-4 bg-card rounded-2xl border border-gold/10 p-6 hover:border-gold/25 transition-colors"
              >
                <div className="w-12 h-12 shrink-0 rounded-xl bg-gold/10 flex items-center justify-center">
                  <aim.icon className="text-gold" size={22} />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground mb-1.5">{aim.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{aim.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MissionSection;
