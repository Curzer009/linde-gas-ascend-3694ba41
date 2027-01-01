// Match the pre-storefront AGRILINK catalogue; never trust a client-selected price.
const PRODUCT_PRICES: Record<string, number> = {
  "MASS GAS": 80,
  "SOLAR CONVERTOR": 150,
  "OXYGEN TANK": 300,
  "NPK COMPOUNDS": 500,
  "EXTRACTED COMPOST": 900,
};

export function purchasePriceError(notes: unknown, amount: number): string | null {
  const name = typeof notes === "string" ? notes.trim() : "";
  if (!Object.prototype.hasOwnProperty.call(PRODUCT_PRICES, name)) return "Unknown product";
  if (!Number.isFinite(amount) || Math.round(amount * 100) !== PRODUCT_PRICES[name] * 100) {
    return `Amount does not match the current price of ${name}`;
  }
  return null;
}