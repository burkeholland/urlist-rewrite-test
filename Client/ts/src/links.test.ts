import { describe, expect, it } from 'vitest';
import { urlWithProtocol } from './links';

describe('urlWithProtocol', () => {
  it.each(['example.com', 'ftp://example.com', ''])('prefixes %j with a protocol-relative marker', (url) => {
    expect(urlWithProtocol(url)).toBe(`//${url}`);
  });

  it.each(['http://example.com', 'https://example.com'])('keeps %j unchanged', (url) => {
    expect(urlWithProtocol(url)).toBe(url);
  });
});
