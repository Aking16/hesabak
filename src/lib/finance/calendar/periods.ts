/**
 * Period math over whole-day Julian Day Numbers.
 *
 * Every helper takes the ledger's canonical `calendar` explicitly — there is
 * no implicit locale or "today" calendar:
 * - Jalali week: Saturday .. Friday
 * - Gregorian week: Monday .. Sunday
 * - Month/year boundaries follow the selected calendar.
 */

import type { Cadence, Calendar, DateString } from '../types';
import {
  daysInMonth,
  fromCalendarDate,
  toCalendarDate,
} from './convert';
import {
  dateStringToJdn,
  formatDateString,
  isValidDateString,
  jdnToDateString,
  weekdayOfDateString,
} from './jdn';

export type Period = 'day' | 'week' | 'month' | 'year';
export type PeriodUnit = Period | Cadence;

const UNIT_ALIASES: Record<PeriodUnit, Period> = {
  day: 'day',
  week: 'week',
  month: 'month',
  year: 'year',
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
};

function normalizeUnit(unit: PeriodUnit): Period {
  const normalized = UNIT_ALIASES[unit];
  if (!normalized) {
    throw new RangeError(`Unsupported period unit: ${String(unit)}`);
  }
  return normalized;
}

function assertDateString(value: DateString): void {
  if (!isValidDateString(value)) {
    throw new RangeError(`Invalid date string: ${String(value)}`);
  }
}

function addDays(date: DateString, days: number): DateString {
  return jdnToDateString(dateStringToJdn(date) + days);
}

function startOffsetForCalendar(calendar: Calendar): number {
  if (calendar === 'jalali') {
    // Saturday = 6 in JS weekday numbering.
    return 6;
  }
  if (calendar === 'gregorian') {
    // Monday = 1 in JS weekday numbering.
    return 1;
  }
  throw new RangeError(`Unsupported calendar: ${String(calendar)}`);
}

export function startOfPeriod(
  date: DateString,
  period: Period,
  calendar: Calendar
): DateString {
  assertDateString(date);
  const unit = normalizeUnit(period);
  if (unit === 'day') return date;

  if (unit === 'week') {
    const weekStart = startOffsetForCalendar(calendar);
    const weekday = weekdayOfDateString(date);
    const offset = (weekday - weekStart + 7) % 7;
    return addDays(date, -offset);
  }

  const calendarDate = toCalendarDate(date, calendar);
  return fromCalendarDate(
    {
      year: calendarDate.year,
      month: unit === 'month' ? calendarDate.month : 1,
      day: 1,
    },
    calendar
  );
}

export function endOfPeriod(
  date: DateString,
  period: Period,
  calendar: Calendar
): DateString {
  assertDateString(date);
  const unit = normalizeUnit(period);
  if (unit === 'day') return date;
  if (unit === 'week') {
    return addDays(startOfPeriod(date, 'week', calendar), 6);
  }

  const calendarDate = toCalendarDate(date, calendar);
  if (unit === 'month') {
    return fromCalendarDate(
      {
        year: calendarDate.year,
        month: calendarDate.month,
        day: daysInMonth(calendarDate.year, calendarDate.month, calendar),
      },
      calendar
    );
  }
  return fromCalendarDate(
    {
      year: calendarDate.year,
      month: 12,
      day: daysInMonth(calendarDate.year, 12, calendar),
    },
    calendar
  );
}

/**
 * Adds `interval` calendar periods, clamping the day to the target month's
 * length (month-end clamping, e.g. 31 Farvardin + 1 month = 31 Ordibehesht,
 * 31 Dey + 1 month = 30 Bahman; 29 Esfand leap + 1 year = 29 Esfand).
 * Negative intervals move backwards and follow the same clamp.
 */
export function addPeriods(
  date: DateString,
  cadence: PeriodUnit,
  interval: number,
  calendar: Calendar
): DateString {
  assertDateString(date);
  if (!Number.isInteger(interval)) {
    throw new RangeError(`Invalid period interval: ${String(interval)}`);
  }
  const unit = normalizeUnit(cadence);

  if (unit === 'day') return addDays(date, interval);
  if (unit === 'week') return addDays(date, interval * 7);

  const calendarDate = toCalendarDate(date, calendar);
  if (unit === 'month') {
    const totalMonths = calendarDate.year * 12 + (calendarDate.month - 1) + interval;
    const year = Math.floor(totalMonths / 12);
    const month = totalMonths - year * 12 + 1;
    const day = Math.min(
      calendarDate.day,
      daysInMonth(year, month, calendar)
    );
    return fromCalendarDate({ year, month, day }, calendar);
  }

  const year = calendarDate.year + interval;
  const day = Math.min(
    calendarDate.day,
    daysInMonth(year, calendarDate.month, calendar)
  );
  return fromCalendarDate(
    { year, month: calendarDate.month, day },
    calendar
  );
}

/** Period key = the period's start `DateString` (`YYYY-MM-DD`). */
export function periodKey(
  date: DateString,
  period: Period,
  calendar: Calendar
): DateString {
  return startOfPeriod(date, period, calendar);
}

/** True when `date` falls inside the period containing `anchor`. */
export function isWithinPeriod(
  date: DateString,
  period: Period,
  anchor: DateString,
  calendar: Calendar
): boolean {
  assertDateString(date);
  const start = startOfPeriod(anchor, period, calendar);
  const end = endOfPeriod(anchor, period, calendar);
  return date >= start && date <= end;
}

/**
 * Inclusive ascending list of occurrences from `startDate` through `endDate`
 * at the given cadence. Dates are stepped from the previous occurrence, so
 * clamping is stable (Jan 31 monthly -> Feb 28 -> Mar 28).
 */
export function occurrencesBetween(
  startDate: DateString,
  endDate: DateString,
  cadence: PeriodUnit,
  interval: number,
  calendar: Calendar
): DateString[] {
  assertDateString(startDate);
  assertDateString(endDate);
  if (!Number.isInteger(interval) || interval < 1) {
    throw new RangeError(`Invalid occurrence interval: ${String(interval)}`);
  }
  normalizeUnit(cadence);
  if (startDate > endDate) return [];

  const occurrences: DateString[] = [];
  let current = startDate;
  const guard = 100000;

  while (current <= endDate) {
    occurrences.push(current);
    if (occurrences.length > guard) {
      throw new RangeError('Occurrence range is too large');
    }
    const next = addPeriods(current, cadence, interval, calendar);
    if (next <= current) {
      throw new RangeError('Period arithmetic did not advance');
    }
    current = next;
  }

  return occurrences;
}

/** Local calendar day as a Gregorian ISO `DateString`. */
export function todayDateString(now: Date = new Date()): DateString {
  return formatDateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
