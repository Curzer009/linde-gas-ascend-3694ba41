import { describe, expect, it } from "vitest";
import { isReferralPrizeVisible, REFERRAL_PRIZE_LIFETIME_MS } from "./referralExpiry";

describe("referral prize expiry", () => {
  const issued = Date.parse("2026-12-20T00:00:00Z");
  const prize = { created_at: new Date(issued).toISOString(), claimed_at: null };
  it("keeps an unclaimed prize visible before 24 hours", () => {
    expect(isReferralPrizeVisible(prize, issued + REFERRAL_PRIZE_LIFETIME_MS - 1)).toBe(true);
  });
  it("clears an unclaimed prize exactly at 24 hours and afterwards", () => {
    expect(isReferralPrizeVisible(prize, issued + REFERRAL_PRIZE_LIFETIME_MS)).toBe(false);
    expect(isReferralPrizeVisible(prize, issued + REFERRAL_PRIZE_LIFETIME_MS + 1)).toBe(false);
  });
  it("preserves claimed prizes after 24 hours", () => {
    expect(isReferralPrizeVisible({ ...prize, claimed_at: new Date(issued + 1000).toISOString() }, issued + 2 * REFERRAL_PRIZE_LIFETIME_MS)).toBe(true);
  });
});