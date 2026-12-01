import { Page, Request } from '@playwright/test';

export type Bundle = {
  id?: string;
  vanityUrl: string;
  description?: string;
  links: { id?: string; url: string; title?: string; description?: string; image?: string }[];
};

export const githubUser = {
  clientPrincipal: {
    identityProvider: 'github',
    userId: 'u1',
    userDetails: 'octocat',
    userRoles: ['anonymous', 'authenticated'],
    claims: [
      { typ: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name', val: 'Mona Octocat' },
      { typ: 'urn:github:avatar_url', val: 'https://example.com/mona.png' },
    ],
  },
};

export type Api = { requests: Request[]; bundles: Map<string, Bundle> };

// Stands in for the Azure Functions API and Static Web Apps auth, so the tests only check the client.
export async function mockApi(page: Page, opts: { user?: object; bundles?: Bundle[]; myLists?: Bundle[] } = {}): Promise<Api> {
  const api: Api = { requests: [], bundles: new Map((opts.bundles ?? []).map((b) => [b.vanityUrl, b])) };

  await page.route('**/.auth/me', (route) => route.fulfill({ json: opts.user ?? { clientPrincipal: null } }));

  await page.route('**/api/**', async (route) => {
    const req = route.request();
    api.requests.push(req);
    const path = new URL(req.url()).pathname;
    const method = req.method();

    if (path === '/api/oginfo' && method === 'POST') {
      const link = req.postDataJSON();
      return route.fulfill({
        json: { ...link, title: `Title for ${link.url}`, description: `Description for ${link.url}`, image: '/images/logo.svg' },
      });
    }
    if (path === '/api/user' && method === 'GET') {
      return route.fulfill({ json: opts.myLists ?? [] });
    }
    if (path.startsWith('/api/qrcode/')) {
      return route.fulfill({ contentType: 'image/svg+xml', body: '<svg id="fake-qr" xmlns="http://www.w3.org/2000/svg"></svg>' });
    }
    if (path === '/api/links' && method === 'POST') {
      const bundle = req.postDataJSON() as Bundle;
      if (!bundle.vanityUrl) bundle.vanityUrl = 'generated1';
      api.bundles.set(bundle.vanityUrl, bundle);
      return route.fulfill({ status: 201, json: bundle });
    }
    const match = path.match(/^\/api\/links\/([^/]+)$/);
    if (match) {
      const vanity = decodeURIComponent(match[1]);
      if (method === 'GET') {
        const bundle = api.bundles.get(vanity);
        return bundle ? route.fulfill({ json: bundle }) : route.fulfill({ status: 404, json: 'Not found' });
      }
      if (method === 'PUT') {
        const bundle = req.postDataJSON() as Bundle;
        api.bundles.set(vanity, bundle);
        return route.fulfill({ json: bundle });
      }
      if (method === 'DELETE') {
        api.bundles.delete(vanity);
        return route.fulfill({ status: 204, body: '' });
      }
    }
    return route.fulfill({ status: 500, body: `unmocked ${method} ${path}` });
  });

  return api;
}

export async function addLink(page: Page, url: string) {
  const input = page.locator('#newLink');
  await input.fill(url);
  await input.press('Enter');
}
