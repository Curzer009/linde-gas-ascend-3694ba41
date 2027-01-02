export type PaymentMode = "test" | "live";
export const TEST_PUBLIC_KEY = "pk_test_2e2f41629ad3e4e10ef1520e6371b019a26b0f36";

export function paymentMode(value: string | undefined): PaymentMode {
  if (value === undefined || value === "test") return "test";
  if (value === "live") return "live";
  throw new Error("PAYSTACK_MODE must be test or live");
}

// Legacy ps_ references belong to the existing live integration. Never route
// an in-flight payment using today's checkout mode.
export function referenceMode(reference: string): PaymentMode {
  return reference.startsWith("ps_test_") ? "test" : "live";
}

export function secretName(mode: PaymentMode): string {
  return mode === "test" ? "PAYSTACK_TEST_SECRET_KEY" : "PAYSTACK_SECRET_KEY";
}

export function settlementPolicy(mode: PaymentMode, domain: unknown): "test" | "live" {
  if (domain !== mode) throw new Error("Payment environment does not match its reference");
  return mode;
}

export function appOrigin(origin: string): boolean {
  return [
    "https://lux-gas-growth.lovable.app",
    "https://id-preview--3f1ce818-569e-4286-bfe4-b5d1f27eef13.lovable.app",
    "https://project--3f1ce818-569e-4286-bfe4-b5d1f27eef13.lovable.app",
  ].includes(origin);
}
