import { describe, expect, it } from 'vitest';
import { VANITY_URL_CHARACTERS_ERROR, validateVanityUrlCharacters } from './vanityUrl';

describe('validateVanityUrlCharacters', () => {
  it.each(['my-list', 'abc123', '-', 'ABC', 'café'])('accepts %j', (good) =>
    expect(validateVanityUrlCharacters(good)).toBeNull(),
  );

  it.each(['my list', 'a_b', 'a/b', 'a.b', 'bad!', '😀'])('rejects %j', (bad) =>
    expect(validateVanityUrlCharacters(bad)).toBe(VANITY_URL_CHARACTERS_ERROR),
  );

  it('accepts empty, null and undefined', () => {
    expect(validateVanityUrlCharacters('')).toBeNull();
    expect(validateVanityUrlCharacters(null)).toBeNull();
    expect(validateVanityUrlCharacters(undefined)).toBeNull();
  });
});
