import { en } from '../en';
import { fa } from '../fa';
import type { TranslationKey } from '../types';

describe('dictionaries', () => {
  it('contain the same keys', () => {
    expect(Object.keys(fa).sort()).toEqual(Object.keys(en).sort());
  });

  it('have no empty values', () => {
    for (const [locale, dictionary] of [
      ['en', en],
      ['fa', fa],
    ] as const) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(`${locale}:${key}=${value.trim()}`).not.toBe(`${locale}:${key}=`);
      }
    }
  });

  it('keep every interpolation placeholder in both languages', () => {
    const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of Object.keys(en) as TranslationKey[]) {
      expect({ key, placeholders: placeholders(fa[key]) }).toEqual({
        key,
        placeholders: placeholders(en[key]),
      });
    }
  });
});
