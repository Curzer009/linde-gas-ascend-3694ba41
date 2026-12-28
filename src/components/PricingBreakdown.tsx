import { Info } from "lucide-react";
import { catalog, cedis, entryPrice } from "@/data/catalog";

const PricingBreakdown = () => {
  return (
    <section id="price-list" className="py-24">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full border border-gold/30 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
            Price List
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            One price <span className="text-gradient-gold">per item</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
            Every product is listed in Ghana cedis, starting from {cedis(entryPrice)}. The price below is the amount
            charged to your wallet when you order.
          </p>
        </div>

        <div className="max-w-3xl mx-auto overflow-x-auto">
          <div className="bg-card rounded-3xl border border-gold/10 overflow-hidden">
            <table className="w-full min-w-[480px]">
              <thead>
                <tr className="border-b border-gold/10">
                  <th
                    scope="col"
                    className="px-6 py-5 text-left text-xs font-semibold text-gold uppercase tracking-wider"
                  >
                    Product
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-5 text-left text-xs font-semibold text-gold uppercase tracking-wider"
                  >
                    Unit
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-5 text-right text-xs font-semibold text-gold uppercase tracking-wider"
                  >
                    Price
                  </th>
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
                    <td className="px-6 py-5 font-serif font-bold text-foreground">{product.name}</td>
                    <td className="px-6 py-5 text-muted-foreground text-sm">{product.unit}</td>
                    <td className="px-6 py-5 text-right font-semibold text-foreground">{cedis(product.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="max-w-3xl mx-auto mt-8 flex items-start gap-3 rounded-2xl border border-gold/15 bg-card/50 px-5 py-4">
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
