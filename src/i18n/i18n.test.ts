import { describe, expect, it } from 'vitest';
import { dict, translate } from './index';

describe('i18n', () => {
  it('interpolates {vars}', () => {
    expect(translate('en', 'test.hello', { name: 'Ana' })).toBe('Hello Ana');
  });

  it('falls back to en, then to the key', () => {
    expect(translate('de', 'test.onlyEn')).toBe('only en');
    expect(translate('de', 'nope.missing')).toBe('nope.missing');
  });

  it('en and de have the same keys', () => {
    const en = Object.keys(dict.en).filter((k) => !k.startsWith('test.')).sort();
    expect(Object.keys(dict.de).filter((k) => !k.startsWith('test.')).sort()).toEqual(en);
  });
});
