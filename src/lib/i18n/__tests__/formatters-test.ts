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
});

describe('Rial display (AC-7)', () => {
  it('multiplies displayed amounts by 10 when Rial display is enabled', () => {
    expect(toDisplayAmount(12500, 'rial')).toBe(125000);
    expect(toDisplayAmount(12500, 'toman')).toBe(12500);
    expect(toDisplayAmount(12500)).toBe(12500);
    expect(toDisplayAmount(-8500, 'rial')).toBe(-85000);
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

  it('renders the Jalali calendar in Persian', () => {
    const formatted = formatDate(farvardinFirst, 'fa');
    expect(formatted).toContain('فروردین');
    expect(formatted).toContain('۱۴۰۵');
  });

  it('renders the Gregorian calendar in English', () => {
    const formatted = formatDate(farvardinFirst, 'en');
    expect(formatted).toContain('2026');
    expect(formatted).toContain('Mar');
  });

  it('accepts an ISO string', () => {
    expect(formatDate(farvardinFirst.toISOString(), 'en')).toContain('2026');
  });
});
