import { describe, expect, it } from 'vitest';
import { validateUrl } from './validateUrl';

describe('validateUrl', () => {
  it.each(['', '  ', 'not a url', 'localhost', 'example.', 'ftp://example.com', 'www.example', '127.0.0.1'])(
    'rejects %j',
    (bad) => expect(validateUrl(bad)).toBe(false),
  );

  it.each(['example.com', 'http://example.com', 'https://sub.example.co.uk/path?q=1', 'www.example.com'])(
    'accepts %j',
    (good) => expect(validateUrl(good)).toBe(true),
  );

  it('rejects null and undefined', () => {
    expect(validateUrl(null)).toBe(false);
    expect(validateUrl(undefined)).toBe(false);
  });
});
