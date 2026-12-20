/**
 * Jalali (Solar Hijri) calendar conversion and month lengths.
 *
 * Uses the astronomical break-point algorithm from jalaali-js (MIT,
 * Behrang Noruzi Niya) over whole-day Julian Day Numbers. Jalali years outside
 * the supported break table throw `RangeError` instead of silently drifting.
 */

import {
  formatDateString,
  gregorianToJdn,
  jdnToGregorian,
  parseDateString,
} from './jdn';

export type JalaliDate = {
  year: number;
  month: number;
  day: number;
};

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
] as const;

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

type JalaliYearInfo = {
  /** Years since the last leap year: 0 means this year is leap. */
  leap: number;
  /** Gregorian year of Farvardin 1. */
  gy: number;
  /** March day of Gregorian year `gy` on which Farvardin 1 falls. */
  march: number;
};

function jalCal(jy: number): JalaliYearInfo {
  if (!Number.isInteger(jy) || jy < BREAKS[0] || jy >= BREAKS[BREAKS.length - 1]) {
    throw new RangeError(`Unsupported Jalali year: ${String(jy)}`);
  }

  const gy = jy + 621;
  let leapJ = -14;
  let jp: number = BREAKS[0];
  let jump = 0;

  for (let i = 1; i < BREAKS.length; i += 1) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) {
    leap = 4;
  }

  return { leap, gy, march };
}

export function isJalaliYearSupported(year: number): boolean {
  return (
    Number.isInteger(year) && year >= BREAKS[0] && year < BREAKS[BREAKS.length - 1]
  );
}

export function isJalaliLeapYear(year: number): boolean {
  return jalCal(year).leap === 0;
}

export function daysInJalaliMonth(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError(`Invalid Jalali month: ${String(month)}`);
  }
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return isJalaliLeapYear(year) ? 30 : 29;
}

export function jalaliToJdn(year: number, month: number, day: number): number {
  if (
    !isJalaliYearSupported(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > daysInJalaliMonth(year, month)
  ) {
    throw new RangeError(`Invalid Jalali date: ${year}-${month}-${day}`);
  }
  const info = jalCal(year);
  return (
    gregorianToJdn(info.gy, 3, info.march) +
    (month - 1) * 31 -
    div(month, 7) * (month - 7) +
    day -
    1
  );
}

export function jdnToJalali(jdn: number): JalaliDate {
  const gy = jdnToGregorian(jdn).year;
  let jy = gy - 621;
  const info = jalCal(jy);
  const jdnFarvardin = gregorianToJdn(gy, 3, info.march);
  let k = jdn - jdnFarvardin;

  if (k >= 0) {
    if (k <= 185) {
      return { year: jy, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (info.leap === 1) {
      k += 1;
    }
  }

  return { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
}

export function jalaliDateToDateString(year: number, month: number, day: number): string {
  const jdn = jalaliToJdn(year, month, day);
  const g = jdnToGregorian(jdn);
  return formatDateString(g.year, g.month, g.day);
}

export function dateStringToJalaliDate(value: string): JalaliDate {
  const parsed = parseDateString(value);
  if (!parsed) {
    throw new RangeError(`Invalid date string: ${String(value)}`);
  }
  return jdnToJalali(gregorianToJdn(parsed.year, parsed.month, parsed.day));
}
