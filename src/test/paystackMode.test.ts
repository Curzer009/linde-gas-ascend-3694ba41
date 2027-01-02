import { describe, expect, it } from "vitest";
import { paymentMode, referenceMode, secretName, settlementPolicy, appOrigin, TEST_PUBLIC_KEY } from "../../supabase/functions/_shared/paystackMode";

describe("Paystack environments", () => {
  it("defaults new payments to test and permits an explicit live switch", () => {
    expect(paymentMode(undefined)).toBe("test");
    expect(paymentMode("test")).toBe("test");
    expect(paymentMode("live")).toBe("live");
    expect(() => paymentMode("typo")).toThrow();
  });
  it("keeps existing live credentials separate from test credentials", () => {
    expect(secretName("live")).toBe("PAYSTACK_SECRET_KEY");
    expect(secretName("test")).toBe("PAYSTACK_TEST_SECRET_KEY");
    expect(TEST_PUBLIC_KEY).toBe("pk_test_2e2f41629ad3e4e10ef1520e6371b019a26b0f36");
  });
  it("routes callbacks by their original reference even after the setting changes", () => {
    expect(referenceMode("ps_test_user_unique")).toBe("test");
    expect(referenceMode("ps_live_user_unique")).toBe("live");
    expect(referenceMode("ps_user_123456")).toBe("live");
    expect(referenceMode("manual-existing-reference")).toBe("live");
  });
  it("isolates test settlement and rejects cross-environment and missing domains", () => {
    expect(settlementPolicy("test", "test")).toBe("test");
    expect(settlementPolicy("live", "live")).toBe("live");
    expect(() => settlementPolicy("live", "test")).toThrow();
    expect(() => settlementPolicy("test", "live")).toThrow();
    expect(() => settlementPolicy("live", undefined)).toThrow();
  });
  it("only allows return URLs belonging to this app", () => {
    expect(appOrigin("https://lux-gas-growth.lovable.app")).toBe(true);
    expect(appOrigin("https://id-preview--3f1ce818-569e-4286-bfe4-b5d1f27eef13.lovable.app")).toBe(true);
    expect(appOrigin("https://lux-gas-growth.lovable.app.attacker.example")).toBe(false);
  });
});