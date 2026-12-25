import {
  formatCurrency,
  formatDate,
  formatNumber,
  getCurrencyLabel,
  toDisplayAmount,
} from '../formatters';

describe('formatNumber', () => {
  it('uses grouping in English', () => {
    expect(formatNumber(1500000, 'en')).toBe('1,500,000');
  });

  it('uses Persian digits in Persian', () => {
    expect(formatNumber(1500000, 'fa')).toBe('۱٬۵۰۰٬۰۰۰');
  });
});

describe('formatCurrency', () => {
  it('appends the Toman label', () => {
    expect(formatCurrency(150000, 'en')).toBe('150,000 Toman');
    expect(formatCurrency(150000, 'fa')).toBe('۱۵۰٬۰۰۰ تومان');
  });

  it('keeps the sign for negative amounts', () => {
    expect(formatCurrency(-85000, 'en')).toBe('-85,000 Toman');
  });

  it('rounds fractional display values to whole currency units', () => {
    expect(formatCurrency(723076.923, 'en', 'toman')).toBe('723,077 Toman');
    expect(formatCurrency(723076.923, 'en', 'rial')).toBe('7,230,769 Rial');
  });
});

describe('Rial display (AC-7)', () => {
  it('multiplies displayed amounts by 10 when Rial display is enabled', () => {
    expect(toDisplayAmount(12500, 'rial')).toBe(125000);
    expect(toDisplayAmount(12500, 'toman')).toBe(12500);
    expect(toDisplayAmount(12500)).toBe(12500);
    expect(toDisplayAmount(-8500, 'rial')).toBe(-85000);
    expect(toDisplayAmount(0, 'rial')).toBe(0);
  });

  it('keeps integer precision for large Rial amounts', () => {
    const displayed = toDisplayAmount(999999999, 'rial');
    expect(displayed).toBe(9999999990);
    expect(Number.isInteger(displayed)).toBe(true);
    expect(formatCurrency(999999999, 'en', 'rial')).toBe('9,999,999,990 Rial');
  });

  it('formats Rial with locale digits, grouping and the Rial label', () => {
    expect(formatCurrency(150000, 'en', 'rial')).toBe('1,500,000 Rial');
    expect(formatCurrency(150000, 'fa', 'rial')).toBe('۱٬۵۰۰٬۰۰۰ ریال');
  });

  it('keeps the negative sign in Rial display for both locales', () => {
    expect(formatCurrency(-85000, 'en', 'rial')).toBe('-850,000 Rial');
    expect(formatCurrency(-85000, 'fa', 'rial')).toBe(
      `${formatNumber(-850000, 'fa')} ریال`
    );
  });

  it('covers both locales x both displays including zero and negatives', () => {
    const locales = ['fa', 'en'] as const;
    const displays = ['toman', 'rial'] as const;

    for (const locale of locales) {
      for (const display of displays) {
        const label = getCurrencyLabel(locale, display);
        for (const amount of [0, 12500, -8500]) {
          expect(formatCurrency(amount, locale, display)).toBe(
            `${formatNumber(toDisplayAmount(amount, display), locale)} ${label}`
          );
        }
      }
    }
  });

  it('returns unit labels per locale and display unit', () => {
    expect(getCurrencyLabel('en', 'toman')).toBe('Toman');
    expect(getCurrencyLabel('fa', 'toman')).toBe('تومان');
    expect(getCurrencyLabel('en', 'rial')).toBe('Rial');
    expect(getCurrencyLabel('fa', 'rial')).toBe('ریال');
    expect(getCurrencyLabel('en')).toBe('Toman');
  });
});

describe('formatDate', () => {
  const farvardinFirst = new Date(2026, 2, 21, 12);

  it('uses the passed calendar, not the locale (fa + jalali)', () => {
    const formatted = formatDate(farvardinFirst, 'fa', 'jalali');
    expect(formatted).toContain('فروردین');
    expect(formatted).toContain('۱۴۰۵');
  });

  it('uses the passed calendar, not the locale (en + jalali)', () => {
    const formatted = formatDate(farvardinFirst, 'en', 'jalali');
    expect(formatted).toContain('Farvardin');
    expect(formatted).toContain('1405');
    expect(formatted).not.toContain('2026');
    expect(formatted).not.toMatch(/[۰-۹]/);
  });

  it('uses the passed calendar, not the locale (fa + gregorian)', () => {
    const formatted = formatDate(farvardinFirst, 'fa', 'gregorian');
    expect(formatted).toContain('مارس');
    expect(formatted).toContain('۲۰۲۶');
    expect(formatted).not.toContain('فروردین');
    expect(formatted).not.toMatch(/[0-9]/);
  });

  it('uses the passed calendar, not the locale (en + gregorian)', () => {
    const formatted = formatDate(farvardinFirst, 'en', 'gregorian');
    expect(formatted).toContain('2026');
    expect(formatted).toContain('Mar');
  });

  it('accepts an ISO string and explicit dateStyle', () => {
    expect(formatDate(farvardinFirst.toISOString(), 'en', 'gregorian')).toContain(
      '2026'
    );
    expect(
      formatDate(farvardinFirst.toISOString(), 'en', 'gregorian', {
        dateStyle: 'long',
      })
    ).toContain('March');
  });

  it('treats a DateString as a civil day without UTC drift', () => {
    const formatted = formatDate('2026-03-21', 'en', 'gregorian', {
      dateStyle: 'short',
    });
    expect(formatted).toBe('3/21/26');
  });

  it('formats the same day in both calendars for every locale', () => {
    for (const locale of ['fa', 'en'] as const) {
      const jalali = formatDate('2026-03-21', locale, 'jalali');
      const gregorian = formatDate('2026-03-21', locale, 'gregorian');
      expect(jalali).not.toBe(gregorian);
      expect(jalali).toContain(locale === 'fa' ? '۱۴۰۵' : '1405');
      expect(gregorian).toContain(locale === 'fa' ? '۲۰۲۶' : '2026');
    }
  });
});
