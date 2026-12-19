import {
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateIdentifier,
  validatePassword,
  validateUsername,
} from '../validation';

describe('validateUsername', () => {
  it('accepts 3-20 letters, numbers, and underscores', () => {
    expect(validateUsername('ali_1400')).toBeUndefined();
  });

  it('rejects an empty value', () => {
    expect(validateUsername('   ')).toBe('auth.error.usernameRequired');
  });

  it('rejects values outside the pattern', () => {
    expect(validateUsername('ab')).toBe('auth.error.usernameInvalid');
    expect(validateUsername('ali reza')).toBe('auth.error.usernameInvalid');
    expect(validateUsername('a'.repeat(21))).toBe('auth.error.usernameInvalid');
  });
});

describe('validateEmail', () => {
  it('accepts a normal address and trims it', () => {
    expect(validateEmail('  demo@hesabak.app  ')).toBeUndefined();
  });

  it('rejects an empty value', () => {
    expect(validateEmail('')).toBe('auth.error.emailRequired');
  });

  it('rejects malformed addresses', () => {
    expect(validateEmail('demo@')).toBe('auth.error.emailInvalid');
    expect(validateEmail('demo.hesabak.app')).toBe('auth.error.emailInvalid');
  });
});

describe('validatePassword', () => {
  it('accepts a password at the minimum length', () => {
    expect(validatePassword('a'.repeat(PASSWORD_MIN_LENGTH))).toBeUndefined();
  });

  it('rejects an empty password', () => {
    expect(validatePassword('')).toBe('auth.error.passwordRequired');
  });

  it('rejects a password shorter than the minimum', () => {
    expect(validatePassword('a'.repeat(PASSWORD_MIN_LENGTH - 1))).toBe(
      'auth.error.passwordTooShort'
    );
  });
});

describe('validateIdentifier', () => {
  it('accepts a non-empty value', () => {
    expect(validateIdentifier('demo')).toBeUndefined();
  });

  it('rejects an empty value', () => {
    expect(validateIdentifier('  ')).toBe('auth.error.identifierRequired');
  });
});
