import { describe, expect, it } from 'vitest';
import { publishEnabled } from './publishEnabled';

describe('publishEnabled', () => {
  it('is enabled when valid and the list has links', () => {
    expect(publishEnabled(true, 1)).toBe(true);
    expect(publishEnabled(true, 5)).toBe(true);
  });

  it('is disabled when the vanity is invalid', () => {
    expect(publishEnabled(false, 3)).toBe(false);
  });

  it('is disabled when the list has no links', () => {
    expect(publishEnabled(true, 0)).toBe(false);
    expect(publishEnabled(false, 0)).toBe(false);
  });
});
