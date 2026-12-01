import { describe, expect, it } from 'vitest';
import { validateUrl } from './url';

describe('validateUrl', () => {
  it.each(['', '   ', null, undefined, 'not a url', 'localhost', 'example.', 'ftp://example.com', 'www.example', '1.2.3.4', 'http://[::1]/'])(
    'rejects %j',
    (bad) => {
      expect(validateUrl(bad)).toBe(false);
    },
  );

  it.each(['example.com', 'http://example.com', 'https://sub.example.co.uk/path?q=1', 'www.example.com', 'EXAMPLE.com:8080/x'])(
    'accepts %j',
    (good) => {
      expect(validateUrl(good)).toBe(true);
    },
  );
});
