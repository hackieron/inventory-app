const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Midnight at the start of a day, here. */
export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Whole days from one day to another, also across a clock change. */
export function daysBetween(from: Date, to: Date) {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);
}

/**
 * A day someone picked (bought on, back by). The server keeps it as a UTC time, so only its date part is
 * read; turning it into local time could show the day before or after.
 */
export function pickedDay(value?: string | null): Date | null {
  const parts = value?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : null;
}

/** The local day a moment (lent at, changed at) fell on. */
export function dayOf(value?: string | null): Date | null {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? startOfDay(date) : null;
}

/** "3 Jan", with the year when `year` is set or the day is far off. */
export function shortDate(date: Date, year = false) {
  const far = Math.abs(daysBetween(new Date(), date)) > 180;
  return `${date.getDate()} ${MONTHS[date.getMonth()]}${year || far ? ` ${date.getFullYear()}` : ''}`;
}

/** What a date picker sends: "2026-12-31". */
export function isoDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
