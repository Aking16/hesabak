import { isolateLtrRun } from '../bidi';

describe('isolateLtrRun', () => {
  it('wraps signed numeric runs in Unicode LTR isolate controls', () => {
    expect(isolateLtrRun('−۴٬۸۰۰٬۰۰۰')).toBe('\u2066−۴٬۸۰۰٬۰۰۰\u2069');
    expect(isolateLtrRun('+18,025,000')).toBe('\u2066+18,025,000\u2069');
  });
});
