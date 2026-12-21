import { describe, expect, it } from 'vitest';
import { currentStreak, utcDay, validCompletion, validTitle } from './rules';
describe('Personal progress rules', () => {
  it('allows only whole percentages from 0 through 100', () => {
    expect([0, 50, 100].every(validCompletion)).toBe(true);
    expect([-1, 101, 0.5, NaN, Infinity, null, '50'].some(validCompletion)).toBe(false);
  });
  it('requires a trimmed milestone name of 1 to 80 characters', () => {
    expect(validTitle(' Learn to compost ')).toBe(true);
    expect(validTitle(' '.repeat(5))).toBe(false);
    expect(validTitle('x'.repeat(80))).toBe(true);
    expect(validTitle('x'.repeat(81))).toBe(false);
  });
  it('counts consecutive UTC days and only one check-in per day', () => {
    expect(currentStreak(['2026-12-21','2026-12-21','2026-12-20','2026-12-19'], '2026-12-21')).toBe(3);
    expect(utcDay(new Date('2026-12-21T23:30:00-02:00'))).toBe('2026-12-22');
  });
  it('keeps yesterday’s streak until today ends, and resets after a missed day', () => {
    expect(currentStreak(['2026-12-20','2026-12-19'], '2026-12-21')).toBe(2);
    expect(currentStreak(['2026-12-19'], '2026-12-21')).toBe(0);
    expect(currentStreak([], '2026-12-21')).toBe(0);
  });
});
