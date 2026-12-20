/**
 * Calendar conversion facade. A `DateString` is always the Gregorian ISO day;
 * `toCalendarDate`/`fromCalendarDate` translate it to and from the ledger's
 * canonical calendar.
 */

import type { Calendar, DateString } from '../types';
import {
  daysInGregorianMonth,
  formatDateString,
  isGregorianLeapYear,
  isValidDateString,
  parseDateString,
} from './jdn';
import {
  dateStringToJalaliDate,
  daysInJalaliMonth,
  isJalaliLeapYear,
  isJalaliYearSupported,
  jalaliDateToDateString,
} from './jalali';

export type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

function assertCalendar(calendar: Calendar): void {
  if (calendar !== 'jalali' && calendar !== 'gregorian') {
    throw new RangeError(`Unsupported calendar: ${String(calendar)}`);
  }
}

export function isLeapYear(year: number, calendar: Calendar): boolean {
  assertCalendar(calendar);
  if (!Number.isInteger(year)) {
    throw new RangeError(`Invalid year: ${String(year)}`);
  }
  return calendar === 'jalali' ? isJalaliLeapYear(year) : isGregorianLeapYear(year);
}

export function daysInMonth(year: number, month: number, calendar: Calendar): number {
  assertCalendar(calendar);
  if (!Number.isInteger(year)) {
    throw new RangeError(`Invalid year: ${String(year)}`);
  }
  if (calendar === 'gregorian') {
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new RangeError(`Invalid Gregorian month: ${String(month)}`);
    }
    return daysInGregorianMonth(year, month);
  }
  return daysInJalaliMonth(year, month);
}

export function isValidCalendarDate(date: CalendarDate, calendar: Calendar): boolean {
  assertCalendar(calendar);
  const { year, month, day } = date;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1
  ) {
    return false;
  }
  if (calendar === 'jalali') {
    if (!isJalaliYearSupported(year)) return false;
    return day <= daysInJalaliMonth(year, month);
  }
  return day <= daysInGregorianMonth(year, month);
}

export function toCalendarDate(date: DateString, calendar: Calendar): CalendarDate {
  assertCalendar(calendar);
  const parsed = parseDateString(date);
  if (!parsed) {
    throw new RangeError(`Invalid date string: ${String(date)}`);
  }
  if (calendar === 'gregorian') {
    return { year: parsed.year, month: parsed.month, day: parsed.day };
  }
  return dateStringToJalaliDate(date);
}

export function fromCalendarDate(date: CalendarDate, calendar: Calendar): DateString {
  if (!isValidCalendarDate(date, calendar)) {
    throw new RangeError(
      `Invalid ${calendar} date: ${date.year}-${date.month}-${date.day}`
    );
  }
  if (calendar === 'gregorian') {
    return formatDateString(date.year, date.month, date.day);
  }
  return jalaliDateToDateString(date.year, date.month, date.day);
}

export { isValidDateString };
