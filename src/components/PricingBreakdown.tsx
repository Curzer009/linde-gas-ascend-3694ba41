import { Info } from "lucide-react";
import { catalog, cedis, producerSharePercent } from "@/data/catalog";

const headers = [
  "Product",
  "You pay",
  "Producer receives",
  "Delivery & handling",
  "AgriLink fee",
  "Producer share",
];

const PricingBreakdown = () => {
  return (
    <section id="price-breakdown" className="py-24">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
            Transparent Pricing
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Where every <span className="text-gradient-gold">cedi</span> goes
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
            Every listed price is the sum of three parts. Producers are paid their share before dispatch, and the
            AgriLink fee covers the storefront, payment charges and support.
          </p>
        </div>

        <div className="max-w-5xl mx-auto overflow-x-auto">
          <div className="bg-card rounded-3xl border border-gold/10 overflow-hidden">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-gold/10">
                  {headers.map((header) => (
                    <th
                      key={header}
                      scope="col"
                      className="px-6 py-5 text-left text-xs font-semibold text-gold uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {catalog.map((product, index) => (
                  <tr
                    key={product.id}
                    className={`border-b border-gold/5 hover:bg-gold/5 transition-colors ${
                      index === catalog.length - 1 ? "border-b-0" : ""
                    }`}
                  >
                    <td className="px-6 py-5">
                      <span className="block font-serif font-bold text-foreground">{product.name}</span>
                      <span className="block text-muted-foreground text-xs mt-0.5">{product.unit}</span>
                    </td>
                    <td className="px-6 py-5 text-foreground font-semibold">{cedis(product.price)}</td>
                    <td className="px-6 py-5 text-foreground">{cedis(product.producerShare)}</td>
                    <td className="px-6 py-5 text-foreground">{cedis(product.handling)}</td>
                    <td className="px-6 py-5 text-foreground">{cedis(product.platformFee)}</td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 rounded-full bg-gold/10 text-gold text-xs font-bold">
                        {producerSharePercent(product)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-8 flex items-start gap-3 rounded-2xl border border-gold/15 bg-card/50 px-5 py-4">
          <Info className="text-gold shrink-0 mt-0.5" size={18} />
          <p className="text-muted-foreground text-sm leading-relaxed">
            AgriLink sells goods, not investments. No purchase earns returns, interest or income, and prices are the
            same for every buyer. Delivery windows are working days after payment is confirmed.
          </p>
        </div>
      </div>
    </section>
  );
};

export default PricingBreakdown;
