import { evaluatePasswordStrength } from '../password-strength';

const RULE_LABEL_KEYS = [
  'auth.strength.ruleLength',
  'auth.strength.ruleCase',
  'auth.strength.ruleNumber',
  'auth.strength.ruleSymbol',
];

describe('evaluatePasswordStrength', () => {
  it('returns a weak, all-unmet result for an empty password', () => {
    const strength = evaluatePasswordStrength('');

    expect(strength.score).toBe(0);
    expect(strength.level).toBe('weak');
    expect(strength.verdictKey).toBe('auth.strength.weak');
    expect(strength.rules.map((rule) => rule.isMet)).toEqual([false, false, false, false]);
  });

  it('returns rules in a fixed order with locale-independent label keys', () => {
    const strength = evaluatePasswordStrength('Abcdefgh1!');

    expect(strength.rules.map((rule) => rule.id)).toEqual([
      'length',
      'case',
      'number',
      'symbol',
    ]);
    expect(strength.rules.map((rule) => rule.labelKey)).toEqual(RULE_LABEL_KEYS);
  });

  it('scores only the length rule for an 8-character lowercase password', () => {
    const strength = evaluatePasswordStrength('abcdefgh');

    expect(strength.score).toBe(1);
    expect(strength.level).toBe('weak');
    expect(strength.verdictKey).toBe('auth.strength.weak');
    expect(strength.rules.map((rule) => rule.isMet)).toEqual([true, false, false, false]);
  });

  it('scores mixed case without length as weak', () => {
    const strength = evaluatePasswordStrength('Abcdefg');

    expect(strength.score).toBe(1);
    expect(strength.level).toBe('weak');
    expect(strength.rules.map((rule) => rule.isMet)).toEqual([false, true, false, false]);
  });

  it('scores length plus one additional signal as fair', () => {
    const mixedCase = evaluatePasswordStrength('Abcdefgh');
    expect(mixedCase.score).toBe(2);
    expect(mixedCase.level).toBe('fair');
    expect(mixedCase.verdictKey).toBe('auth.strength.fair');

    const withNumber = evaluatePasswordStrength('abcdefg1');
    expect(withNumber.score).toBe(2);
    expect(withNumber.level).toBe('fair');

    const withSymbol = evaluatePasswordStrength('abcdefg!');
    expect(withSymbol.score).toBe(2);
    expect(withSymbol.level).toBe('fair');
  });

  it('scores three signals as good', () => {
    const strength = evaluatePasswordStrength('Abcdefgh1');

    expect(strength.score).toBe(3);
    expect(strength.level).toBe('good');
    expect(strength.verdictKey).toBe('auth.strength.good');
    expect(strength.rules.map((rule) => rule.isMet)).toEqual([true, true, true, false]);
  });

  it('scores all four signals as strong', () => {
    const strength = evaluatePasswordStrength('Abcdefgh1!');

    expect(strength.score).toBe(4);
    expect(strength.level).toBe('strong');
    expect(strength.verdictKey).toBe('auth.strength.strong');
    expect(strength.rules.map((rule) => rule.isMet)).toEqual([true, true, true, true]);
  });

  it('does not count whitespace as a symbol and requires ASCII case and digits', () => {
    const whitespace = evaluatePasswordStrength('abcdefg ');
    expect(whitespace.rules.find((rule) => rule.id === 'symbol')?.isMet).toBe(false);

    const digitsOnly = evaluatePasswordStrength('12345678');
    expect(digitsOnly.rules.find((rule) => rule.id === 'number')?.isMet).toBe(true);
    expect(digitsOnly.rules.find((rule) => rule.id === 'case')?.isMet).toBe(false);
    expect(digitsOnly.rules.find((rule) => rule.id === 'symbol')?.isMet).toBe(false);

    const uppercaseOnly = evaluatePasswordStrength('ABCDEFGH');
    expect(uppercaseOnly.rules.find((rule) => rule.id === 'case')?.isMet).toBe(false);
  });
});
