import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll } from './helpers';

async function check(page: Page, screen: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const summary = results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} (${violation.nodes.map((node) => node.target.join(' ')).join(' | ')})`,
  );
  expect(summary, `Barrierefreiheit: ${screen}`).toEqual([]);
  await expectNoHorizontalScroll(page);
}

for (const scheme of ['light', 'dark'] as const) {
  test(`9 Jeder Bildschirm ist barrierefrei und passt in die Breite (${scheme})`, async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ colorScheme: scheme });
    const foreign: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (!['data:', 'blob:'].includes(url.protocol) && url.origin !== 'http://127.0.0.1:4173') {
        foreign.push(request.url());
      }
    });

    await page.goto('./');
    await expect(page.getByText('Noch keine Kinder')).toBeVisible();
    await check(page, 'Start, leer');

    await page.getByRole('button', { name: 'Beispieldaten laden' }).click();
    await expect(page.getByRole('link', { name: /Elif \(Beispiel\)/ })).toBeVisible();
    await check(page, 'Start mit Kindern');

    await page.goto('./#/kind/neu');
    await expect(page.getByLabel('Name oder Kürzel')).toBeVisible();
    await check(page, 'Kind anlegen');

    await page.goto('./');
    await page.getByRole('link', { name: /Elif \(Beispiel\)/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Elif (Beispiel)' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'Mathematik' })).toBeVisible();
    await check(page, 'Kind, Übersicht');
    const childUrl = page.url();

    const tabs: [string, string | RegExp][] = [
      ['lehrplan', 'Eigene Lernziele'],
      ['noten', 'Eingetragene Noten'],
      ['verlauf', 'Notiz schreiben'],
      ['stunde', 'Bearbeitete Lernziele'],
      ['bericht', 'Lernstandsbericht für Elif (Beispiel)'],
      ['bearbeiten', 'Kind bearbeiten'],
    ];
    for (const [path, marker] of tabs) {
      await page.goto(`${childUrl}/${path}`);
      await expect(page.getByText(marker).first()).toBeVisible();
      await check(page, `Kind, ${path}`);
    }

    await page.goto('./#/lehrplan');
    await expect(page.getByRole('heading', { level: 2, name: 'Mathematik' })).toBeVisible();
    await check(page, 'Lehrplan durchsuchen');

    await page.goto('./#/gruppen');
    await page.getByLabel('Name der Gruppe').fill('Gruppe A');
    await page.getByRole('button', { name: 'Gruppe anlegen' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Gruppe A' })).toBeVisible();
    await check(page, 'Gruppen');

    await page.goto('./#/einstellungen');
    await expect(page.getByRole('button', { name: 'Sicherung erstellen' })).toBeVisible();
    await check(page, 'Einstellungen');

    await page.goto('./#/gibt-es-nicht');
    await expect(page.getByRole('heading', { name: 'Seite nicht gefunden' })).toBeVisible();
    await check(page, 'Seite nicht gefunden');

    expect(foreign, 'Anfragen an fremde Adressen').toEqual([]);
  });
}
