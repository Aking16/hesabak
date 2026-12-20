import {
  addPeriods,
  daysInMonth,
  endOfPeriod,
  fromCalendarDate,
  isLeapYear,
  isWithinPeriod,
  isValidCalendarDate,
  isValidDateString,
  occurrencesBetween,
  periodKey,
  startOfPeriod,
  toCalendarDate,
} from '../index';

describe('Gregorian date helpers', () => {
  it('validates Gregorian DateStrings and rejects impossible days', () => {
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(isValidDateString('2025-02-29')).toBe(false);
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('2026-00-10')).toBe(false);
    expect(isValidDateString('2026-03-21T00:00:00Z')).toBe(false);
    expect(isValidDateString(20260321)).toBe(false);
  });

  it('computes Gregorian leap years and month lengths', () => {
    expect(isLeapYear(2024, 'gregorian')).toBe(true);
    expect(isLeapYear(2000, 'gregorian')).toBe(true);
    expect(isLeapYear(2100, 'gregorian')).toBe(false);
    expect(isLeapYear(2026, 'gregorian')).toBe(false);
    expect(daysInMonth(2024, 2, 'gregorian')).toBe(29);
    expect(daysInMonth(2026, 2, 'gregorian')).toBe(28);
    expect(daysInMonth(2026, 4, 'gregorian')).toBe(30);
    expect(daysInMonth(2026, 12, 'gregorian')).toBe(31);
  });

  it('converts Gregorian calendar dates to and from DateStrings', () => {
    expect(toCalendarDate('2026-03-21', 'gregorian')).toEqual({
      year: 2026,
      month: 3,
      day: 21,
    });
    expect(
      fromCalendarDate({ year: 2026, month: 3, day: 21 }, 'gregorian')
    ).toBe('2026-03-21');
    expect(isValidCalendarDate({ year: 2025, month: 2, day: 29 }, 'gregorian')).toBe(
      false
    );
    expect(isValidCalendarDate({ year: 2024, month: 2, day: 29 }, 'gregorian')).toBe(
      true
    );
  });
});

describe('Jalali calendar', () => {
  it('converts known Gregorian/Jalali boundaries', () => {
    expect(toCalendarDate('2026-03-21', 'jalali')).toEqual({
      year: 1405,
      month: 1,
      day: 1,
    });
    expect(
      fromCalendarDate({ year: 1405, month: 1, day: 1 }, 'jalali')
    ).toBe('2026-03-21');
    expect(toCalendarDate('2025-03-20', 'jalali')).toEqual({
      year: 1403,
      month: 12,
      day: 30,
    });
    expect(toCalendarDate('2025-03-21', 'jalali')).toEqual({
      year: 1404,
      month: 1,
      day: 1,
    });
    expect(toCalendarDate('2026-03-20', 'jalali')).toEqual({
      year: 1404,
      month: 12,
      day: 29,
    });
  });

  it('computes Jalali leap years and month lengths', () => {
    expect(isLeapYear(1399, 'jalali')).toBe(true);
    expect(isLeapYear(1403, 'jalali')).toBe(true);
    expect(isLeapYear(1404, 'jalali')).toBe(false);
    expect(isLeapYear(1405, 'jalali')).toBe(false);
    for (let month = 1; month <= 6; month += 1) {
      expect(daysInMonth(1405, month, 'jalali')).toBe(31);
    }
    for (let month = 7; month <= 11; month += 1) {
      expect(daysInMonth(1405, month, 'jalali')).toBe(30);
    }
    expect(daysInMonth(1403, 12, 'jalali')).toBe(30);
    expect(daysInMonth(1404, 12, 'jalali')).toBe(29);
    expect(daysInMonth(1405, 12, 'jalali')).toBe(29);
  });

  it('rejects impossible Jalali dates', () => {
    expect(isValidCalendarDate({ year: 1405, month: 12, day: 30 }, 'jalali')).toBe(
      false
    );
    expect(isValidCalendarDate({ year: 1403, month: 12, day: 30 }, 'jalali')).toBe(
      true
    );
    expect(isValidCalendarDate({ year: 1405, month: 7, day: 31 }, 'jalali')).toBe(
      false
    );
    expect(isValidCalendarDate({ year: 1405, month: 13, day: 1 }, 'jalali')).toBe(
      false
    );
    expect(() =>
      fromCalendarDate({ year: 1405, month: 12, day: 30 }, 'jalali')
    ).toThrow(RangeError);
  });
});

describe('startOfPeriod / endOfPeriod / periodKey', () => {
  it('uses Saturday–Friday weeks in Jalali', () => {
    // 2026-03-21 is Saturday (Farvardin 1, 1405).
    expect(startOfPeriod('2026-03-21', 'week', 'jalali')).toBe('2026-03-21');
    expect(endOfPeriod('2026-03-21', 'week', 'jalali')).toBe('2026-03-27');
    // Friday belongs to the week that began on the previous Saturday.
    expect(startOfPeriod('2026-03-20', 'week', 'jalali')).toBe('2026-03-14');
    expect(endOfPeriod('2026-03-20', 'week', 'jalali')).toBe('2026-03-20');
  });

  it('uses Monday–Sunday weeks in Gregorian', () => {
    // 2026-03-21 is Saturday.
    expect(startOfPeriod('2026-03-21', 'week', 'gregorian')).toBe('2026-03-16');
    expect(endOfPeriod('2026-03-21', 'week', 'gregorian')).toBe('2026-03-22');
    // Sunday belongs to the week that began on Monday.
    expect(startOfPeriod('2026-03-22', 'week', 'gregorian')).toBe('2026-03-16');
    expect(endOfPeriod('2026-03-22', 'week', 'gregorian')).toBe('2026-03-22');
    // Monday starts a new week.
    expect(startOfPeriod('2026-03-23', 'week', 'gregorian')).toBe('2026-03-23');
  });

  it('returns the day for day periods and periodKey equals start', () => {
    expect(startOfPeriod('2026-03-21', 'day', 'jalali')).toBe('2026-03-21');
    expect(endOfPeriod('2026-03-21', 'day', 'jalali')).toBe('2026-03-21');
    expect(periodKey('2026-03-25', 'month', 'jalali')).toBe(
      startOfPeriod('2026-03-25', 'month', 'jalali')
    );
    expect(periodKey('2026-03-25', 'week', 'gregorian')).toBe('2026-03-23');
  });

  it('uses Jalali month and year boundaries', () => {
    // Farvardin 1, 1405 = 2026-03-21; Farvardin has 31 days.
    expect(startOfPeriod('2026-03-21', 'month', 'jalali')).toBe('2026-03-21');
    expect(endOfPeriod('2026-03-21', 'month', 'jalali')).toBe('2026-04-20');
    // Esfand 29, 1404 (non-leap) = 2026-03-20.
    expect(startOfPeriod('2026-03-20', 'month', 'jalali')).toBe('2026-02-20');
    expect(endOfPeriod('2026-03-20', 'month', 'jalali')).toBe('2026-03-20');
    expect(startOfPeriod('2026-03-21', 'year', 'jalali')).toBe('2026-03-21');
    expect(endOfPeriod('2026-03-21', 'year', 'jalali')).toBe('2027-03-20');
  });

  it('uses Gregorian month and year boundaries', () => {
    expect(startOfPeriod('2024-02-10', 'month', 'gregorian')).toBe('2024-02-01');
    expect(endOfPeriod('2024-02-10', 'month', 'gregorian')).toBe('2024-02-29');
    expect(startOfPeriod('2026-03-21', 'year', 'gregorian')).toBe('2026-01-01');
    expect(endOfPeriod('2026-03-21', 'year', 'gregorian')).toBe('2026-12-31');
  });

  it('checks period containment inclusively', () => {
    expect(isWithinPeriod('2026-03-21', 'month', '2026-04-01', 'jalali')).toBe(
      true
    );
    expect(isWithinPeriod('2026-04-20', 'month', '2026-04-01', 'jalali')).toBe(
      true
    );
    expect(isWithinPeriod('2026-04-21', 'month', '2026-04-01', 'jalali')).toBe(
      false
    );
    expect(isWithinPeriod('2026-03-20', 'week', '2026-03-21', 'gregorian')).toBe(
      true
    );
    expect(isWithinPeriod('2026-03-23', 'week', '2026-03-21', 'gregorian')).toBe(
      false
    );
  });
});

describe('addPeriods', () => {
  it('shifts days and weeks regardless of calendar', () => {
    expect(addPeriods('2026-03-21', 'day', 1, 'jalali')).toBe('2026-03-22');
    expect(addPeriods('2026-03-21', 'week', 2, 'gregorian')).toBe('2026-04-04');
    expect(addPeriods('2026-03-21', 'day', -1, 'jalali')).toBe('2026-03-20');
  });

  it('clamps Jalali month ends', () => {
    const start = fromCalendarDate({ year: 1405, month: 6, day: 31 }, 'jalali');
    expect(toCalendarDate(addPeriods(start, 'month', 1, 'jalali'), 'jalali')).toEqual({
      year: 1405,
      month: 7,
      day: 30,
    });
    const esfand = fromCalendarDate({ year: 1403, month: 12, day: 30 }, 'jalali');
    expect(
      toCalendarDate(addPeriods(esfand, 'month', 1, 'jalali'), 'jalali')
    ).toEqual({ year: 1404, month: 1, day: 30 });
  });

  it('clamps Jalali year ends across leap years', () => {
    const leapEsfand = fromCalendarDate({ year: 1403, month: 12, day: 30 }, 'jalali');
    expect(
      toCalendarDate(addPeriods(leapEsfand, 'year', 1, 'jalali'), 'jalali')
    ).toEqual({ year: 1404, month: 12, day: 29 });
    const normalEsfand = fromCalendarDate({ year: 1404, month: 12, day: 29 }, 'jalali');
    expect(
      toCalendarDate(addPeriods(normalEsfand, 'year', -1, 'jalali'), 'jalali')
    ).toEqual({ year: 1403, month: 12, day: 29 });
  });

  it('clamps Gregorian month and year ends forwards and backwards', () => {
    expect(addPeriods('2025-01-31', 'month', 1, 'gregorian')).toBe('2025-02-28');
    expect(addPeriods('2024-01-31', 'month', 1, 'gregorian')).toBe('2024-02-29');
    expect(addPeriods('2024-03-31', 'month', -1, 'gregorian')).toBe('2024-02-29');
    expect(addPeriods('2025-05-31', 'month', 1, 'gregorian')).toBe('2025-06-30');
    expect(addPeriods('2024-02-29', 'year', 1, 'gregorian')).toBe('2025-02-28');
    expect(addPeriods('2024-02-29', 'year', 4, 'gregorian')).toBe('2028-02-29');
  });
});

describe('occurrencesBetween', () => {
  it('returns inclusive occurrences and handles empty ranges', () => {
    expect(
      occurrencesBetween('2026-03-21', '2026-03-24', 'daily', 1, 'gregorian')
    ).toEqual(['2026-03-21', '2026-03-22', '2026-03-23', '2026-03-24']);
    expect(
      occurrencesBetween('2026-03-21', '2026-03-24', 'day', 2, 'gregorian')
    ).toEqual(['2026-03-21', '2026-03-23']);
    expect(
      occurrencesBetween('2026-03-21', '2026-03-20', 'daily', 1, 'gregorian')
    ).toEqual([]);
    expect(
      occurrencesBetween('2026-03-21', '2026-04-04', 'weekly', 1, 'gregorian')
    ).toEqual(['2026-03-21', '2026-03-28', '2026-04-04']);
  });

  it('clamps monthly and yearly occurrences from the previous step', () => {
    expect(
      occurrencesBetween('2025-01-31', '2025-04-30', 'monthly', 1, 'gregorian')
    ).toEqual(['2025-01-31', '2025-02-28', '2025-03-28', '2025-04-28']);
    expect(
      occurrencesBetween('2024-02-29', '2026-03-01', 'yearly', 1, 'gregorian')
    ).toEqual(['2024-02-29', '2025-02-28', '2026-02-28']);
  });

  it('uses the Jalali calendar for Jalali month cadence', () => {
    const shahrivar31 = fromCalendarDate({ year: 1405, month: 6, day: 31 }, 'jalali');
    const mehrEnd = fromCalendarDate({ year: 1405, month: 7, day: 30 }, 'jalali');
    const dates = occurrencesBetween(shahrivar31, mehrEnd, 'monthly', 1, 'jalali');
    expect(dates.map((date) => toCalendarDate(date, 'jalali'))).toEqual([
      { year: 1405, month: 6, day: 31 },
      { year: 1405, month: 7, day: 30 },
    ]);
  });

  it('rejects invalid intervals and invalid dates', () => {
    expect(() =>
      occurrencesBetween('2026-03-21', '2026-03-24', 'daily', 0, 'gregorian')
    ).toThrow(RangeError);
    expect(() =>
      occurrencesBetween('2026-02-30', '2026-03-24', 'daily', 1, 'gregorian')
    ).toThrow(RangeError);
    expect(() => daysInMonth(2026, 13, 'gregorian')).toThrow(RangeError);
    expect(() => isLeapYear(2026.5, 'gregorian')).toThrow(RangeError);
  });
});
