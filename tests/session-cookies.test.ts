import { describe, it, expect } from 'vitest';
import { mergeSetCookies } from '../src/rohlik-api.js';

describe('mergeSetCookies', () => {
  it('keeps only name=value pairs from multiple Set-Cookie headers', () => {
    const cookies = mergeSetCookies('', [
      'rhl_auth=abc; Path=/; Domain=.rohlik.cz; Expires=Fri, 25 Dec 2099 10:44:55 GMT; Secure; HttpOnly',
      'PHPSESSION=xyz; Path=/; Max-Age=2592000; Secure; HttpOnly',
      '__cf_bm=cf; path=/; expires=Fri, 25 Dec 2099 11:14:55 GMT; HttpOnly; Secure',
    ]);
    expect(cookies).toBe('rhl_auth=abc; PHPSESSION=xyz; __cf_bm=cf');
  });

  it('keeps existing cookies and overrides updated ones', () => {
    expect(mergeSetCookies('rhl_auth=abc; PHPSESSION=old', ['PHPSESSION=new; Path=/']))
      .toBe('rhl_auth=abc; PHPSESSION=new');
  });

  it('removes cookies the server deletes', () => {
    expect(mergeSetCookies('rhl_auth=abc; PHPSESSION=xyz', [
      'rhl_auth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT',
      'PHPSESSION=gone; Max-Age=0',
    ])).toBe('');
  });

  it('returns the existing header when there are no Set-Cookie headers', () => {
    expect(mergeSetCookies('a=1; b=2', [])).toBe('a=1; b=2');
  });
});
