import { describe, expect, it } from 'vitest';
import { urlWithProtocol } from './links';

describe('urlWithProtocol', () => {
  it.each(['http://example.com', 'https://example.com'])('keeps %j unchanged', (url) =>
    expect(urlWithProtocol(url)).toBe(url),
  );

  it.each(['example.com', 'ftp://example.com', '', 'HTTPS://example.com'])(
    'prefixes // to %j',
    (url) => expect(urlWithProtocol(url)).toBe('//' + url),
  );
});
