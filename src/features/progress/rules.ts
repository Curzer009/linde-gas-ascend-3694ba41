export function validCompletion(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100;
}
export function validTitle(value: string) {
  return value.trim().length > 0 && value.trim().length <= 80;
}
export function utcDay(date = new Date()) { return date.toISOString().slice(0, 10); }
export function currentStreak(days: string[], today = utcDay()) {
  const checked = new Set(days);
  let cursor = Date.parse(`${today}T00:00:00Z`);
  if (!checked.has(today)) cursor -= 86400000;
  let streak = 0;
  while (checked.has(utcDay(new Date(cursor)))) { streak++; cursor -= 86400000; }
  return streak;
}
