import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Sprout,
  HandCoins,
  ReceiptText,
  Truck,
  ShieldCheck,
  Scale,
  MessageCircle,
  Leaf,
} from "lucide-react";

const sections = [
  {
    icon: Sprout,
    title: "What AgriLink is",
    text: "AgriLink is a Ghanaian storefront for farm inputs and agro supplies. We buy fertilizer, compost, gas refills, oxygen refills and solar pumping kits from producers and deliver them to farms, agro-processors and households.",
  },
  {
    icon: HandCoins,
    title: "Direct from Ghanaian producers",
    text: "We source from Ghanaian fertilizer blenders, composting operations, certified gas filling plants and solar equipment importers, so goods move from the people who make them to the people who use them with fewer stops in between.",
  },
  {
    icon: ReceiptText,
    title: "Pricing in the open",
    text: "Every product has one listed price in Ghana cedis, starting from ₵120, and delivery and handling are included. The price on the product card is the amount charged to your wallet.",
  },
  {
    icon: Truck,
    title: "Delivery across Ghana",
    text: "Orders are dispatched within 24 hours of payment. Delivery takes 1–2 working days in Accra and 2–5 working days in other regions, and delivery is included in the listed price.",
  },
  {
    icon: ShieldCheck,
    title: "Quality and claims",
    text: "Producers are vetted before a supply line is listed. Inspect your goods on arrival: anything short, damaged or off-spec can be reported within 48 hours with a photo for a replacement or a refund to your wallet.",
  },
  {
    icon: Leaf,
    title: "Where goods come from",
    text: "Fertilizer blenders, composting operations, certified gas filling plants and solar equipment importers across Ghana. Every unit is checked, weighed and sealed before it is dispatched to you.",
  },
  {
    icon: Scale,
    title: "What we do not sell",
    text: "AgriLink does not sell investment products. We do not promise returns, interest or profits, and no purchase earns income. If anyone offers you an \"AgriLink investment\" or a guaranteed payout, it is not us — report it to support.",
  },
  {
    icon: MessageCircle,
    title: "Support",
    text: "Questions about an order, delivery or claim go through the support panel in your account or @usersupportagent on Telegram, seven days a week.",
  },
];

const facts = [
  { value: "₵120", label: "starting price for farm inputs" },
  { value: "5", label: "supply lines in stock" },
  { value: "2–5 days", label: "delivery across Ghana" },
  { value: "48 hrs", label: "to report a quality issue" },
];

const About = () => {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />

      <section className="pt-32 pb-16 px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-gold/10 text-gold text-xs font-semibold tracking-wider uppercase mb-6">
            About Us
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">
            Why <span className="text-gradient-gold">AgriLink</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto text-pretty">
            AgriLink is a farm-supply storefront built for Ghana. We bring inputs and agro equipment from Ghanaian
            producers to the people who use them — with one clear price on every item, delivered across the country.
          </p>
        </div>
      </section>

      <section className="pb-24 px-6">
        <div className="container mx-auto max-w-6xl grid gap-8 md:grid-cols-2">
          {sections.map((section) => (
            <div
              key={section.title}
              className="group relative bg-card border border-gold/10 rounded-2xl p-8 hover:border-gold/30 transition-all duration-300"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-5">
                  <section.icon className="text-gold" size={24} />
                </div>
                <h3 className="font-serif text-xl font-bold text-foreground mb-3">{section.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{section.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-24 px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {facts.map((fact) => (
              <div key={fact.label} className="text-center p-6 rounded-2xl bg-card border border-gold/10">
                <div className="font-serif text-3xl font-bold text-gradient-gold mb-1">{fact.value}</div>
                <div className="text-muted-foreground text-sm">{fact.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
