import { describe, expect, it } from 'vitest';
import { getUrlWithProtocol } from './urlWithProtocol';

describe('getUrlWithProtocol', () => {
  it.each(['http://example.com', 'https://example.com'])('keeps %j unchanged', (url) => {
    expect(getUrlWithProtocol(url)).toBe(url);
  });

  it.each(['example.com', '', '/relative/path'])('adds a protocol to %j', (url) => {
    expect(getUrlWithProtocol(url)).toBe(`//${url}`);
  });
});
