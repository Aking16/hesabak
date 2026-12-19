import type { TranslationKey } from '@/lib/i18n/types';

import { PASSWORD_MIN_LENGTH } from './validation';

export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

export type PasswordStrengthRuleId = 'length' | 'case' | 'number' | 'symbol';

export type PasswordStrengthRule = {
  id: PasswordStrengthRuleId;
  labelKey: TranslationKey;
  isMet: boolean;
};

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordStrengthLevel;
  verdictKey: TranslationKey;
  rules: readonly PasswordStrengthRule[];
};

function resolveLevel(score: PasswordStrength['score']): PasswordStrengthLevel {
  if (score <= 1) return 'weak';
  if (score === 2) return 'fair';
  if (score === 3) return 'good';
  return 'strong';
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const hasLength = password.length >= PASSWORD_MIN_LENGTH;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9\s]/.test(password);

  const rules: readonly PasswordStrengthRule[] = [
    { id: 'length', labelKey: 'auth.strength.ruleLength', isMet: hasLength },
    { id: 'case', labelKey: 'auth.strength.ruleCase', isMet: hasMixedCase },
    { id: 'number', labelKey: 'auth.strength.ruleNumber', isMet: hasNumber },
    { id: 'symbol', labelKey: 'auth.strength.ruleSymbol', isMet: hasSymbol },
  ];

  const score = rules.filter((rule) => rule.isMet).length as PasswordStrength['score'];
  const level = resolveLevel(score);

  return {
    score,
    level,
    verdictKey: `auth.strength.${level}`,
    rules,
  };
}
