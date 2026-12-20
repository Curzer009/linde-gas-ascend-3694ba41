export const REFERRAL_PRIZE_LIFETIME_MS = 24 * 60 * 60 * 1000;

export function isReferralPrizeVisible(prize: { created_at: string; claimed_at: string | null }, now = Date.now()) {
  return !!prize.claimed_at || now < Date.parse(prize.created_at) + REFERRAL_PRIZE_LIFETIME_MS;
}