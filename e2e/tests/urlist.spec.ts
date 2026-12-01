import { test, expect } from '@playwright/test';
import { addLink, githubUser, mockApi } from './mock-api';
import type { Locator } from '@playwright/test';

const valuesOf = (inputs: Locator) => expect.poll(() => inputs.evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value)));

const sample = {
  vanityUrl: 'my-list',
  description: 'My favorite sites',
  links: [
    { id: 'a', url: 'https://example.com', title: 'Example', description: 'An example site', image: '' },
    { id: 'b', url: 'docs.example.org/start', title: 'Docs', description: 'No protocol here', image: '/images/logo.svg' },
  ],
};

test.describe('home page', () => {
  test('shows the banner and the new link box', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Group links, Save & Share them with the world/ })).toBeVisible();
    await expect(page.locator('#newLink')).toBeVisible();
  });

  for (const bad of ['', 'not a url', 'localhost', 'example.', 'ftp://example.com', 'www.example']) {
    test(`rejects "${bad}" as a link`, async ({ page }) => {
      const api = await mockApi(page);
      await page.goto('/');
      await addLink(page, bad);
      await expect(page.getByText("That doesn't look like a valid URL")).toBeVisible();
      await expect(page).toHaveURL(/\/$/);
      expect(api.requests.filter((r) => r.url().includes('/api/oginfo'))).toHaveLength(0);
    });
  }

  for (const good of ['example.com', 'http://example.com', 'https://sub.example.co.uk/path?q=1', 'www.example.com']) {
    test(`accepts "${good}" and starts a new list`, async ({ page }) => {
      await mockApi(page);
      await page.goto('/');
      await addLink(page, good);
      await expect(page).toHaveURL(/\/s\/new$/);
      await expect(page.locator('.link-item input.link-url')).toHaveValue(good);
    });
  }
});

test.describe('building a list', () => {
  test('fills in a new link with its Open Graph title and description', async ({ page }) => {
    const api = await mockApi(page);
    await page.goto('/s/new');
    await addLink(page, 'https://example.com');
    const item = page.locator('.link-item').first();
    await expect(item.locator('input.link-title')).toHaveValue('Title for https://example.com');
    await expect(item.locator('textarea.link-description')).toHaveValue('Description for https://example.com');
    await expect(item.locator('img.is-64x64')).toHaveAttribute('src', '/images/logo.svg');
    const og = api.requests.find((r) => r.url().includes('/api/oginfo'));
    expect(og?.postDataJSON().url).toBe('https://example.com');
  });

  test('keeps links in order, deletes them, and remembers them after a reload', async ({ page }) => {
    await mockApi(page);
    await page.goto('/s/new');
    await addLink(page, 'one.example.com');
    await addLink(page, 'two.example.com');
    await addLink(page, 'three.example.com');
    const urls = page.locator('.link-item input.link-url');
    await expect(urls).toHaveCount(3);
    await valuesOf(urls).toEqual(['one.example.com', 'two.example.com', 'three.example.com']);

    await page.locator('.link-item').nth(1).locator('.link-delete').click();
    await valuesOf(urls).toEqual(['one.example.com', 'three.example.com']);

    await page.reload();
    await valuesOf(page.locator('.link-item input.link-url')).toEqual(['one.example.com', 'three.example.com']);
  });

  test('checks the vanity URL characters and whether it is taken', async ({ page }) => {
    await mockApi(page, { bundles: [sample] });
    await page.goto('/s/new');
    const vanity = page.locator('#vanityUrl');

    await vanity.pressSequentially('bad name!');
    await expect(page.getByText('Vanity URLs can only contain letters, numbers, and dashes.')).toBeVisible();
    await expect(vanity).toHaveClass(/invalid/);

    await vanity.fill('');
    await vanity.pressSequentially('my-list');
    await expect(page.getByText('This vanity URL is already in use. Please choose another.')).toBeVisible();

    await vanity.fill('');
    await vanity.pressSequentially('free-name-42');
    await page.waitForTimeout(800);
    await expect(vanity).not.toHaveClass(/invalid/);
  });

  test('asks anonymous users to log in before publishing', async ({ page }) => {
    await mockApi(page);
    await page.goto('/s/new');
    await addLink(page, 'example.com');
    const publish = page.locator('#publishButton');
    await expect(publish).toHaveText('Login to Publish');
    await expect(publish).toBeDisabled();
  });
});

test.describe('signed-in user', () => {
  test('shows the user in the nav bar', async ({ page }) => {
    await mockApi(page, { user: githubUser });
    await page.goto('/');
    await expect(page.getByText('Mona Octocat')).toBeVisible();
    await expect(page.locator('#profileImage img')).toHaveAttribute('src', 'https://example.com/mona.png');
    await expect(page.getByRole('link', { name: 'My Lists' })).toBeVisible();
  });

  test('publishes a list and lands on its public page', async ({ page }) => {
    const api = await mockApi(page, { user: githubUser });
    await page.goto('/s/new');
    await expect(page.locator('#publishButton')).toBeDisabled();
    await addLink(page, 'https://example.com');
    await expect(page.locator('.link-item input.link-title')).toHaveValue('Title for https://example.com');
    await page.locator('#vanityUrl').pressSequentially('fresh-list');
    await page.locator('#description').fill('Fresh links');
    await page.locator('#description').blur();
    await expect(page.locator('#publishButton')).toBeEnabled();
    await page.locator('#publishButton').click();

    await expect(page).toHaveURL(/\/fresh-list$/);
    await expect(page.getByRole('heading', { name: 'Fresh links' })).toBeVisible();
    const saved = api.bundles.get('fresh-list');
    expect(saved?.description).toBe('Fresh links');
    expect(saved?.links.map((l) => l.url)).toEqual(['https://example.com']);
  });

  test('lists my lists and opens one for editing', async ({ page }) => {
    await mockApi(page, { user: githubUser, bundles: [sample], myLists: [sample] });
    await page.goto('/s/mylists');
    const card = page.locator('.card.list-item');
    await expect(card).toHaveCount(1);
    await expect(card).toContainText('my-list');
    await expect(card).toContainText('2 Links');
    await card.click();
    await expect(page).toHaveURL(/\/s\/edit$/);
    await expect(page.locator('#vanityUrl')).toHaveValue('my-list');
    await expect(page.locator('#vanityUrl')).toBeDisabled();
  });

  test('deletes a published list', async ({ page }) => {
    const api = await mockApi(page, { user: githubUser, bundles: [sample], myLists: [sample] });
    await page.goto('/s/mylists');
    await page.locator('.card.list-item').click();
    await page.locator('#deleteButton').click();
    await expect(page.getByText('Delete this list?')).toBeVisible();
    await page.locator('.modal.is-active').getByRole('button', { name: 'OK' }).click();
    await expect(page).toHaveURL(/\/s\/new$/);
    expect(api.requests.some((r) => r.method() === 'DELETE' && r.url().endsWith('/api/links/my-list'))).toBe(true);
    expect(api.bundles.has('my-list')).toBe(false);
  });
});

test.describe('public list page', () => {
  test('shows the list and adds a protocol to bare links', async ({ page }) => {
    await mockApi(page, { bundles: [sample] });
    await page.goto('/my-list');
    await expect(page.getByRole('heading', { name: 'My favorite sites' })).toBeVisible();
    const links = page.locator('.link-outer a[target=_blank]');
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toHaveAttribute('href', 'https://example.com');
    await expect(links.nth(1)).toHaveAttribute('href', '//docs.example.org/start');
    await expect(links.nth(0).locator('img.is-64x64')).toHaveAttribute('src', '/images/no-image.png');
    await expect(links.nth(1).locator('img.is-64x64')).toHaveAttribute('src', '/images/logo.svg');
  });

  test('shows a QR code for the list', async ({ page }) => {
    const api = await mockApi(page, { bundles: [sample] });
    await page.goto('/my-list');
    await page.getByTitle('View as QR Code').click();
    await expect(page.locator('.qrcode svg#fake-qr')).toBeAttached();
    const qr = api.requests.find((r) => r.url().includes('/api/qrcode/'));
    const encoded = qr!.url().split('/api/qrcode/')[1];
    expect(Buffer.from(decodeURIComponent(encoded), 'base64').toString('utf8')).toBe('https://theurlist.com/my-list');
  });

  test('offers an unknown vanity URL as available', async ({ page }) => {
    await mockApi(page);
    await page.goto('/no-such-list');
    await expect(page.getByText("We couldn't find that Urlist")).toBeVisible();
    await page.locator('h3 a', { hasText: 'no-such-list' }).click();
    await expect(page).toHaveURL(/\/s\/new\/?$/);
    await expect(page.locator('#vanityUrl')).toHaveValue('no-such-list');
  });
});

test.describe('theme', () => {
  test('switches and remembers the theme', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
    await page.locator('#themeSelector').locator('xpath=..').hover();
    await page.locator('#themeSelector a.navbar-item', { hasText: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('preferredTheme'))).toBe('dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
