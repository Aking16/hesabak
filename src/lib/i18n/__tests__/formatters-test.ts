import { formatCurrency, formatDate, formatNumber } from '../formatters';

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
