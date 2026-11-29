import { expect, test } from '@playwright/test';

test('App lädt und zeigt die Kinder-Seite', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Lernspur');
  await expect(page.getByRole('heading', { level: 1, name: 'Kinder' })).toBeVisible();
});

test('Navigation wechselt die Bereiche über Hash-Adressen', async ({ page }) => {
  await page.goto('./');
  const nav = page.getByRole('navigation', { name: 'Hauptnavigation' });

  await nav.getByRole('link', { name: 'Einstellungen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Einstellungen' })).toBeVisible();
  await expect(page).toHaveURL(/#\/einstellungen$/);

  await nav.getByRole('link', { name: 'Lehrplan' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Lehrplan' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Lehrplan' })).toBeVisible();
});

test('Seite passt ohne Querscrollen in den Bildschirm', async ({ page }) => {
  await page.goto('./');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
