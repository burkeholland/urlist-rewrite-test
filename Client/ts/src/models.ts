// Mirrors Shared/Link.cs, Shared/LinkBundle.cs, Shared/ClientPrincipal.cs,
// Shared/ClientPrincipalWrapper.cs and Shared/Claim.cs (same JSON property names).

export interface Link {
  id: string;
  url: string | null;
  title: string | null;
  description: string | null;
  image: string | null;
}

export interface LinkBundle {
  id: string;
  vanityUrl: string | null;
  description: string | null;
  userId: string | null;
  provider: string | null;
  links: Link[];
}

export interface Claim {
  typ: string | null;
  val: string | null;
}

export interface ClientPrincipal {
  userId: string | null;
  userRoles: string[] | null;
  identityProvider: string | null;
  userDetails: string | null;
  claims: Claim[];
}

export interface ClientPrincipalWrapper {
  clientPrincipal: ClientPrincipal;
}

export function newLink(): Link {
  return {
    id: crypto.randomUUID(),
    url: null,
    title: null,
    description: null,
    image: null,
  };
}

export function newLinkBundle(): LinkBundle {
  return {
    id: crypto.randomUUID(),
    vanityUrl: null,
    description: null,
    userId: null,
    provider: null,
    links: [],
  };
}

export function newClientPrincipal(): ClientPrincipal {
  return {
    userId: null,
    userRoles: null,
    identityProvider: null,
    userDetails: null,
    claims: [],
  };
}

export function newClientPrincipalWrapper(): ClientPrincipalWrapper {
  return { clientPrincipal: newClientPrincipal() };
}
