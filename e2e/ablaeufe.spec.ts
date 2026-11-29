import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { GOAL, addGrade, countRows, createChild, openTab, setMastery } from './helpers';

test('1 Kind anlegen: Schulform und Fächer wählen, Lehrplan erscheint', async ({ page }) => {
  await createChild(page);
  await expect(page.getByText('Klasse 6 · Gymnasium')).toBeVisible();
  await openTab(page, 'Lehrplan');
  await expect(page.getByText(GOAL)).toBeVisible();
  await expect(page.getByText('Hinweis zu diesem Fach')).toBeVisible();

  await page.goto('./');
  await expect(page.getByRole('link', { name: /Testkind/ })).toBeVisible();
});

test('2 Lernstand setzen bleibt nach dem Neuladen erhalten und steht im Verlauf', async ({
  page,
}) => {
  await createChild(page);
  await openTab(page, 'Lehrplan');
  await setMastery(page, GOAL, 'Sicher');
  const secure = page
    .getByRole('radiogroup', { name: `Lernstand: ${GOAL}` })
    .getByRole('radio', { name: 'Sicher' });
  await expect(secure).toHaveAttribute('aria-checked', 'true');

  await page.getByText('Notiz hinzufügen').first().click();
  await page.getByLabel(`Notiz zum Lernziel: ${GOAL}`).fill('Sitzt nach drei Stunden');
  await page.getByLabel(`Notiz zum Lernziel: ${GOAL}`).blur();
  await expect(page.getByText('Notiz: Sitzt nach drei Stunden')).toBeVisible();

  await page.reload();
  await expect(secure).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Notiz: Sitzt nach drei Stunden')).toBeVisible();
  await expect(page.getByText(/^1 von \d+ sicher/).first()).toBeVisible();

  await openTab(page, 'Verlauf');
  await expect(page.getByText(`${GOAL}: Offen → Sicher`)).toBeVisible();
});

test('3 Noten eintragen: Durchschnitt und Verlauf stimmen', async ({ page }) => {
  await createChild(page);
  await openTab(page, 'Noten');
  await expect(page.getByText('Noch keine Noten.')).toBeVisible();
  await addGrade(page, '2');
  await addGrade(page, '3');
  await expect(page.getByTestId('durchschnitt')).toHaveText('2,50');
  await expect(page.getByRole('img', { name: 'Notenverlauf Mathematik: 2 Noten' })).toBeVisible();

  await page.getByLabel('Art').selectOption({ label: 'Zeugnis' });
  await addGrade(page, '6');
  await expect(page.getByTestId('durchschnitt')).toHaveText('2,50');

  await page.getByRole('button', { name: /^Note 6 vom/ }).click();
  await expect(page.getByText('Gelöscht.')).toBeVisible();
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(page.getByRole('button', { name: /^Note 6 vom/ })).toBeVisible();
});

test('4 Stunde mit Lernzielen eintragen, die Zeitleiste zeigt sie', async ({ page }) => {
  await createChild(page);
  await page.getByRole('link', { name: 'Stunde eintragen' }).click();
  await page.getByRole('checkbox', { name: GOAL }).check();
  await setMastery(page, GOAL, 'Mit Hilfe');
  await page.getByLabel('Notiz zur Stunde').fill('Bruchrechnen wiederholt');
  await page.getByLabel('Hausaufgabe').fill('Seite 12');
  await page.getByRole('button', { name: 'Speichern' }).click();

  await expect(page).toHaveURL(/\/verlauf$/);
  await expect(page.getByText('Bruchrechnen wiederholt')).toBeVisible();
  await expect(page.getByText('Hausaufgabe: Seite 12')).toBeVisible();
  await expect(page.getByText('1 Lernziele bearbeitet')).toBeVisible();
  await expect(page.getByText(`${GOAL}: Offen → Mit Hilfe`)).toBeVisible();

  await page.goto('./');
  await expect(page.getByText(/^Letzte Stunde:/)).toBeVisible();
});

test('5 Bericht enthält Fortschritt und Noten, auch in der Druckansicht', async ({ page }) => {
  await createChild(page);
  await openTab(page, 'Lehrplan');
  await setMastery(page, GOAL, 'Sicher');
  await openTab(page, 'Noten');
  await addGrade(page, '2');
  await openTab(page, 'Bericht');

  const report = page.getByRole('article', { name: 'Lernstandsbericht' });
  await expect(
    report.getByRole('heading', { name: 'Lernstandsbericht für Testkind' }),
  ).toBeVisible();
  await expect(report.getByText(/^1 von \d+ sicher/)).toBeVisible();
  await expect(report.getByText(`${GOAL}: Offen → Sicher`)).toBeVisible();
  await expect(report.getByText(/: 2 \(Klassenarbeit\)$/)).toBeVisible();
  await expect(report.getByText('Durchschnitt: 2,00')).toBeVisible();

  await page.emulateMedia({ media: 'print' });
  await expect(report).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Hauptnavigation' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Drucken oder als PDF speichern' })).toBeHidden();
});

for (const password of ['', 'geheim-123']) {
  test(`6 Sicherung ${password ? 'mit Passwort' : 'ohne Passwort'}: exportieren, alles löschen, einspielen`, async ({
    page,
  }) => {
    await createChild(page);
    await openTab(page, 'Lehrplan');
    await setMastery(page, GOAL, 'Sicher');
    await openTab(page, 'Noten');
    await addGrade(page, '3');
    const before = await countRows(page);

    await page.goto('./#/einstellungen');
    await page.getByLabel('Passwort (freiwillig)', { exact: true }).fill(password);
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Sicherung erstellen' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^lernspur-sicherung-\d{4}-\d{2}-\d{2}\.json$/);
    const path = await download.path();
    const fileText = await readFile(path, 'utf8');
    expect(fileText.includes('Testkind')).toBe(password === '');

    await page.getByRole('button', { name: 'Alles löschen' }).click();
    await page.getByRole('button', { name: 'Endgültig löschen' }).click();
    await expect(page.getByText('Alle Daten wurden gelöscht.')).toBeVisible();
    expect((await countRows(page)).children).toBe(0);

    await page.getByLabel('Sicherungsdatei').setInputFiles(path);
    if (password) {
      await page.getByRole('button', { name: 'Einspielen' }).click();
      await expect(
        page.getByText('Diese Sicherung ist mit einem Passwort geschützt.'),
      ).toBeVisible();
      await page.getByLabel('Passwort der Sicherung (freiwillig)').fill('falsch');
      await page.getByRole('button', { name: 'Einspielen' }).click();
      await expect(page.getByText('Das Passwort passt nicht zu dieser Sicherung.')).toBeVisible();
      expect((await countRows(page)).children).toBe(0);
      await page.getByLabel('Passwort der Sicherung (freiwillig)').fill(password);
    }
    await page.getByRole('button', { name: 'Einspielen' }).click();
    await expect(page.getByText('Sicherung eingespielt: 1 Kinder.')).toBeVisible();

    const after = await countRows(page);
    for (const table of ['children', 'enrollments', 'mastery', 'masteryHistory', 'grades']) {
      expect(after[table], table).toBe(before[table]);
    }
    await page.goto('./');
    await page.getByRole('link', { name: /Testkind/ }).click();
    await openTab(page, 'Lehrplan');
    await expect(
      page
        .getByRole('radiogroup', { name: `Lernstand: ${GOAL}` })
        .getByRole('radio', { name: 'Sicher' }),
    ).toHaveAttribute('aria-checked', 'true');
  });
}

test('7 Kind löschen entfernt alle zugehörigen Einträge, Rückgängig holt sie zurück', async ({
  page,
}) => {
  await createChild(page);
  await openTab(page, 'Lehrplan');
  await setMastery(page, GOAL, 'Angefangen');
  await openTab(page, 'Noten');
  await addGrade(page, '4');
  await openTab(page, 'Verlauf');
  await page.getByLabel('Notiz', { exact: true }).fill('Eine Notiz');
  await page.getByRole('button', { name: 'Notiz speichern' }).click();
  await expect(page.getByLabel('Notiz', { exact: true })).toHaveValue('');
  await expect(page.getByRole('listitem').filter({ hasText: 'Eine Notiz' })).toBeVisible();
  const before = await countRows(page);
  expect(before.mastery).toBe(1);

  await openTab(page, 'Übersicht');
  await page.getByRole('button', { name: 'Kind löschen' }).click();
  await expect(
    page.getByText(/wird mit allen Lernständen, Noten, Stunden und Notizen gelöscht/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Endgültig löschen' }).click();
  await expect(page.getByText('Noch keine Kinder')).toBeVisible();
  const deleted = await countRows(page);
  for (const table of ['children', 'enrollments', 'mastery', 'masteryHistory', 'grades', 'notes']) {
    expect(deleted[table], table).toBe(0);
  }

  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(page.getByRole('link', { name: /Testkind/ })).toBeVisible();
  const restored = await countRows(page);
  for (const table of ['children', 'enrollments', 'mastery', 'masteryHistory', 'grades', 'notes']) {
    expect(restored[table], table).toBe(before[table]);
  }
});

test('Klassen 1 und 2: Einschätzung in Worten statt Noten', async ({ page }) => {
  await createChild(page, { schoolType: 'Grundschule', classLevel: '2', subjects: ['Deutsch'] });
  await openTab(page, 'Noten');
  await expect(page.getByText('Einschätzung statt Noten')).toBeVisible();
  await page.getByLabel('Einschätzung in Worten').fill('Liest kurze Sätze flüssig.');
  await page.getByRole('button', { name: 'Einschätzung speichern' }).click();
  await expect(page.getByText('Liest kurze Sätze flüssig.')).toBeVisible();
  await page.getByRole('button', { name: 'Noten für dieses Kind einschalten' }).click();
  await expect(page.getByRole('button', { name: 'Note eintragen' })).toBeVisible();
});

test('Gruppen: anlegen, Kind zuordnen, auf der Startseite filtern', async ({ page }) => {
  await createChild(page, { name: 'Anna' });
  await createChild(page, { name: 'Ben' });
  await page.goto('./#/gruppen');
  await page.getByLabel('Name der Gruppe').fill('Dienstag 16 Uhr');
  await page.getByRole('button', { name: 'Gruppe anlegen' }).click();
  // The checkbox reflects the stored state, which updates right after the click.
  await page.getByRole('checkbox', { name: 'Anna' }).click();
  await expect(page.getByRole('checkbox', { name: 'Anna' })).toBeChecked();
  await expect(page.getByText('1 Kinder')).toBeVisible();

  await page.goto('./');
  await page.getByLabel('Gruppe').selectOption({ label: 'Dienstag 16 Uhr' });
  await expect(page.getByRole('link', { name: /Anna/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Ben/ })).toBeHidden();
  await page.getByLabel('Gruppe').selectOption({ label: 'Alle' });
  await page.getByLabel('Kinder suchen').fill('be');
  await expect(page.getByRole('link', { name: /Ben/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Anna/ })).toBeHidden();
});

test('8 App funktioniert ohne Netzverbindung', async ({ page, context }) => {
  await createChild(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);

  await context.setOffline(true);
  await page.goto('./');
  await page.reload();
  await page.getByRole('link', { name: /Testkind/ }).click();
  await openTab(page, 'Lehrplan');
  await setMastery(page, GOAL, 'Sicher');
  await expect(page.getByText(/^1 von \d+ sicher/).first()).toBeVisible();

  await page.goto('./#/lehrplan');
  await page.getByLabel('Schulform').selectOption({ label: 'Realschule' });
  await expect(page.getByRole('heading', { level: 2, name: 'Englisch' })).toBeVisible();
  await context.setOffline(false);
});

test('Die gebaute App hat eine strenge Inhaltsrichtlinie und verletzt sie nicht', async ({
  page,
}) => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      violations.push(message.text());
    }
  });
  await createChild(page);
  await openTab(page, 'Noten');
  await addGrade(page, '2');
  await addGrade(page, '3');
  await openTab(page, 'Bericht');
  const policy = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content');
  expect(policy).toContain("default-src 'self'");
  expect(policy).toContain("connect-src 'self'");
  expect(policy).not.toContain('unsafe');
  expect(violations).toEqual([]);
});
