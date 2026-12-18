import { expect, test } from '@playwright/test';
import { preview } from 'astro';

test('the static home page boots', async ({ page }) => {
  const server = await preview({ server: { host: '127.0.0.1' } });
  try {
    expect((await page.goto(`http://127.0.0.1:${server.port}/`))?.status()).toBe(200);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  } finally {
    await server.stop();
  }
});
