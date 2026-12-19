import {
  EMAIL_MAX_LENGTH,
  IDENTIFIER_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  validateEmail,
  validateIdentifier,
  validatePassword,
  validateUsername,
} from '../validation';

describe('validateUsername', () => {
  it('AC-4: accepts 3-20 letters, numbers, and underscores after trimming', () => {
    expect(USERNAME_MIN_LENGTH).toBe(3);
    expect(USERNAME_MAX_LENGTH).toBe(20);
    expect(validateUsername('ali_1400')).toBeUndefined();
    expect(validateUsername('  ali_1400  ')).toBeUndefined();
    expect(validateUsername('abc')).toBeUndefined();
    expect(validateUsername('a'.repeat(USERNAME_MAX_LENGTH))).toBeUndefined();
  });

  it('AC-4: rejects an empty value with usernameRequired', () => {
    expect(validateUsername('')).toBe('auth.error.usernameRequired');
    expect(validateUsername('   ')).toBe('auth.error.usernameRequired');
  });

  it('AC-4: rejects values outside the pattern with usernameInvalid', () => {
    expect(validateUsername('ab')).toBe('auth.error.usernameInvalid');
    expect(validateUsername('ali reza')).toBe('auth.error.usernameInvalid');
    expect(validateUsername('ali-reza')).toBe('auth.error.usernameInvalid');
    expect(validateUsername('a'.repeat(USERNAME_MAX_LENGTH + 1))).toBe(
      'auth.error.usernameInvalid'
    );
  });
});

describe('validateEmail', () => {
  it('accepts a normal address and trims it', () => {
    expect(EMAIL_MAX_LENGTH).toBe(254);
    expect(validateEmail('  demo@hesabak.app  ')).toBeUndefined();
  });

  it('rejects an empty value', () => {
    expect(validateEmail('')).toBe('auth.error.emailRequired');
    expect(validateEmail('   ')).toBe('auth.error.emailRequired');
  });

  it('rejects an address longer than the max length', () => {
    const accepted = `${'a'.repeat(EMAIL_MAX_LENGTH - '@hesabak.app'.length)}@hesabak.app`;
    expect(accepted).toHaveLength(EMAIL_MAX_LENGTH);
    expect(validateEmail(accepted)).toBeUndefined();
    expect(validateEmail(`a${accepted}`)).toBe('auth.error.emailTooLong');
  });

  it('rejects malformed addresses', () => {
    expect(validateEmail('demo@')).toBe('auth.error.emailInvalid');
    expect(validateEmail('demo.hesabak.app')).toBe('auth.error.emailInvalid');
    expect(validateEmail('demo@hesabak.a')).toBe('auth.error.emailInvalid');
  });
});

describe('validatePassword', () => {
  it('AC-5: accepts a password at the minimum and maximum length', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(8);
    expect(PASSWORD_MAX_LENGTH).toBe(128);
    expect(validatePassword('a'.repeat(PASSWORD_MIN_LENGTH))).toBeUndefined();
    expect(validatePassword('a'.repeat(PASSWORD_MAX_LENGTH))).toBeUndefined();
  });

  it('AC-5: rejects only an empty password with passwordRequired (no trimming)', () => {
    expect(validatePassword('')).toBe('auth.error.passwordRequired');
    expect(validatePassword('   ')).toBe('auth.error.passwordTooShort');
    expect(validatePassword('        ')).toBeUndefined();
  });

  it('AC-5: rejects a password shorter than the minimum', () => {
    expect(validatePassword('a'.repeat(PASSWORD_MIN_LENGTH - 1))).toBe(
      'auth.error.passwordTooShort'
    );
  });

  it('AC-5: rejects a password longer than the maximum', () => {
    expect(validatePassword('a'.repeat(PASSWORD_MAX_LENGTH + 1))).toBe(
      'auth.error.passwordTooLong'
    );
  });
});

describe('validateIdentifier', () => {
  it('accepts a non-empty value within the max length', () => {
    expect(IDENTIFIER_MAX_LENGTH).toBe(254);
    expect(validateIdentifier('demo')).toBeUndefined();
    expect(validateIdentifier('  demo@hesabak.app  ')).toBeUndefined();
    expect(validateIdentifier('a'.repeat(IDENTIFIER_MAX_LENGTH))).toBeUndefined();
  });

  it('rejects an empty value', () => {
    expect(validateIdentifier('')).toBe('auth.error.identifierRequired');
    expect(validateIdentifier('  ')).toBe('auth.error.identifierRequired');
  });

  it('rejects a value longer than the max length after trimming', () => {
    const overLimit = 'a'.repeat(IDENTIFIER_MAX_LENGTH + 1);
    expect(validateIdentifier(overLimit)).toBe('auth.error.identifierTooLong');
    expect(validateIdentifier(`  ${overLimit}  `)).toBe('auth.error.identifierTooLong');
  });
});
