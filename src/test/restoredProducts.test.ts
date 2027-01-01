import { describe, expect, it } from "vitest";
import { purchasePriceError } from "../../supabase/functions/create-transaction/productPrices";

describe("restored AGRILINK purchase prices", () => {
  it.each([
    ["MASS GAS", 80],
    ["SOLAR CONVERTOR", 150],
    ["OXYGEN TANK", 300],
    ["NPK COMPOUNDS", 500],
    ["EXTRACTED COMPOST", 900],
  ] as const)("accepts %s at its previous price", (name, price) => {
    expect(purchasePriceError(name, price)).toBeNull();
    expect(purchasePriceError(name, price - 1)).toContain("Amount does not match");
  });
  it("rejects storefront products and unknown names", () => {
    expect(purchasePriceError("Organic Compost", 120)).toBe("Unknown product");
    expect(purchasePriceError("toString", 80)).toBe("Unknown product");
  });
  it("rejects non-finite purchase amounts", () => {
    expect(purchasePriceError("MASS GAS", NaN)).toContain("Amount does not match");
    expect(purchasePriceError("MASS GAS", Infinity)).toContain("Amount does not match");
  });
});