/**
 * Gregorian civil-date helpers and Julian Day Number (JDN) conversion.
 *
 * Day numbers let calendar and period math run on whole days without any
 * timezone or wall-clock dependency. `DateString` is always a Gregorian ISO
 * day (`YYYY-MM-DD`); it is the calendar-neutral identifier of a single day.
 */

const DATE_STRING_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export type GregorianDate = {
  year: number;
  month: number;
  day: number;
};

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

export function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInGregorianMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isGregorianLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

/** Parses a strict `YYYY-MM-DD` string. Returns `null` for anything else. */
export function parseDateString(value: unknown): GregorianDate | null {
  if (typeof value !== 'string') return null;
  const match = DATE_STRING_PATTERN.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInGregorianMonth(year, month)) return null;
  return { year, month, day };
}

export function isValidDateString(value: unknown): value is string {
  return parseDateString(value) !== null;
}

export function formatDateString(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Gregorian civil date → Julian Day Number.
 * Ported from the jalaali-js algorithm (MIT, Behrang Noruzi Niya).
 */
export function gregorianToJdn(year: number, month: number, day: number): number {
  const d =
    div((year + div(month - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(month + 9, 12) + 2, 5) +
    day -
    34840408;
  return d - div(div(year + 100100 + div(month - 8, 6), 100) * 3, 4) + 752;
}

/** Julian Day Number → Gregorian civil date. */
export function jdnToGregorian(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const day = div(mod(i, 153), 5) + 1;
  const month = mod(div(i, 153), 12) + 1;
  const year = div(j, 1461) - 100100 + div(8 - month, 6);
  return { year, month, day };
}

/** Throws `RangeError` for an invalid `DateString` (programmer error). */
export function dateStringToJdn(value: string): number {
  const parsed = parseDateString(value);
  if (!parsed) {
    throw new RangeError(`Invalid date string: ${String(value)}`);
  }
  return gregorianToJdn(parsed.year, parsed.month, parsed.day);
}

export function jdnToDateString(jdn: number): string {
  const { year, month, day } = jdnToGregorian(jdn);
  return formatDateString(year, month, day);
}

/** ISO weekday of a `DateString`: 0 = Sunday … 6 = Saturday. */
export function weekdayOfDateString(value: string): number {
  const parsed = parseDateString(value);
  if (!parsed) {
    throw new RangeError(`Invalid date string: ${String(value)}`);
  }
  return new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay();
}
