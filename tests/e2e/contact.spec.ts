import { expect, previewWorkspace, test, writeJson } from './workspace';

test('only approved professional destinations are offered and the CV is private', async ({ page, workspace }) => {
  await writeJson(workspace, 'content/public/facts.json', [
    { id: 'email', kind: 'email', text: 'owner@example.test', publicCleared: true },
    { id: 'profile', kind: 'linkedin', text: 'https://www.linkedin.com/in/synthetic-portfolio', publicCleared: true },
    { id: 'held-email', kind: 'email', text: 'held@example.test', cvCleared: true },
  ]);
  const server = await previewWorkspace(workspace);
  try {
    const url = 'http://127.0.0.1:' + server.port + '/';
    await page.goto(url);
    const contact = page.getByRole('region', { name: 'Contact' });
    await expect(contact.getByRole('link', { name: 'Email' })).toHaveAttribute('href', 'mailto:owner@example.test');
    await expect(contact.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href', 'https://www.linkedin.com/in/synthetic-portfolio',
    );
    await expect(page.locator('a[href="mailto:held@example.test"]')).toHaveCount(0);
    await expect(page.locator('a[download], a[href$=".pdf"]')).toHaveCount(0);
    expect((await page.request.get(new URL('cv.pdf', url).href)).ok()).toBe(false);
  } finally {
    await server.stop();
  }
});

test('contact is omitted when no destination is public-cleared', async ({ page, workspace }) => {
  await writeJson(workspace, 'content/public/facts.json', [
    { id: 'held-email', kind: 'email', text: 'held@example.test', publicCleared: false },
  ]);
  const server = await previewWorkspace(workspace);
  try {
    await page.goto('http://127.0.0.1:' + server.port + '/');
    await expect(page.getByRole('heading', { name: 'Contact' })).toHaveCount(0);
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  } finally {
    await server.stop();
  }
});
