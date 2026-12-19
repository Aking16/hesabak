import { en } from '../en';
import { fa } from '../fa';
import { interpolate, translate } from '../translate';

describe('translate', () => {
  it('returns the localized string', () => {
    expect(translate(en, 'en', 'auth.signIn.title')).toBe('Sign in');
    expect(translate(fa, 'fa', 'auth.signIn.title')).toBe('ورود');
  });

  it('interpolates string params', () => {
    expect(translate(en, 'en', 'home.hello', { name: 'Sara' })).toBe('Hello, Sara!');
    expect(translate(fa, 'fa', 'home.signedInAs', { username: 'sara' })).toBe(
      'وارد شده با @sara'
    );
  });

  it('formats numeric params in the locale digits', () => {
    expect(interpolate('{count} items', 'en', { count: 1234 })).toBe('1,234 items');
    expect(interpolate('{count} مورد', 'fa', { count: 1234 })).toBe('۱٬۲۳۴ مورد');
  });

  it('leaves unknown placeholders untouched', () => {
    expect(interpolate('Hello, {name}!', 'en', {})).toBe('Hello, {name}!');
  });

  it('returns the template when there are no params', () => {
    expect(interpolate('Signed in', 'en')).toBe('Signed in');
  });
});
