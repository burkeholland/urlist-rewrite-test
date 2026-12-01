import { describe, expect, it } from 'vitest';
import { newClientPrincipalWrapper, newLink, newLinkBundle } from './models';

describe('models', () => {
  it('creates a link with a new GUID id and null fields', () => {
    const a = newLink();
    const b = newLink();
    expect(a.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(a.id).not.toBe(b.id);
    expect(a.url).toBeNull();
  });

  it('creates a bundle with a new id and an empty links list', () => {
    const a = newLinkBundle();
    const b = newLinkBundle();
    expect(a.id).not.toBe(b.id);
    expect(a.links).toEqual([]);
    expect(a.links).not.toBe(b.links);
  });

  it('creates a principal wrapper with an empty principal', () => {
    const w = newClientPrincipalWrapper();
    expect(w.clientPrincipal.claims).toEqual([]);
    expect(Object.keys(JSON.parse(JSON.stringify(newLinkBundle())))).toEqual([
      'id', 'vanityUrl', 'description', 'userId', 'provider', 'links',
    ]);
  });
});
