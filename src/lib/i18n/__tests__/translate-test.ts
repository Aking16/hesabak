import { en } from '../en';
import { fa } from '../fa';
import { interpolate, translate } from '../translate';

describe('translate', () => {
  it('returns the localized string', () => {
    expect(translate(en, 'en', 'auth.signIn.title')).toBe('Sign in');
    expect(translate(fa, 'fa', 'auth.signIn.title')).toBe('ورود');
  });

  it('interpolates string params', () => {
    expect(translate(en, 'en', 'home.greetingName', { name: 'Sara' })).toBe('Hi, Sara');
    expect(translate(fa, 'fa', 'home.greetingName', { name: 'سارا' })).toBe(
      'سلام، سارا'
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
