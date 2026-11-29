import { expect, type Page } from '@playwright/test';

/** A goal of the NRW package for Gymnasium, Mathematik, Erprobungsstufe. */
export const GOAL = 'Kann mit natürlichen Zahlen sicher in allen vier Grundrechenarten rechnen';

export interface ChildOptions {
  name?: string;
  schoolType?: string;
  classLevel?: string;
  subjects?: string[];
}

/** Creates a child through the form and ends on the child's overview page. */
export async function createChild(page: Page, options: ChildOptions = {}): Promise<void> {
  const {
    name = 'Testkind',
    schoolType = 'Gymnasium',
    classLevel = '6',
    subjects = ['Mathematik'],
  } = options;
  await page.goto('./#/kind/neu');
  await page.getByLabel('Name oder Kürzel').fill(name);
  await page.getByLabel('Schulform').selectOption({ label: schoolType });
  await page.getByLabel('Klasse', { exact: true }).selectOption(classLevel);
  for (const subject of subjects) {
    await page.getByRole('checkbox', { name: new RegExp(`^${subject}`) }).check();
  }
  await page.getByRole('button', { name: 'Speichern' }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

export async function openTab(page: Page, name: string): Promise<void> {
  await page
    .getByRole('navigation', { name: 'Bereiche des Kindes' })
    .getByRole('link', { name, exact: true })
    .click();
}

export async function setMastery(page: Page, goal: string, level: string): Promise<void> {
  await page
    .getByRole('radiogroup', { name: `Lernstand: ${goal}` })
    .getByRole('radio', { name: level })
    .click();
}

export async function addGrade(page: Page, value: string): Promise<void> {
  await page.getByLabel('Note', { exact: true }).selectOption(value);
  await page.getByRole('button', { name: 'Note eintragen' }).click();
}

/** Number of rows in each table of the app's IndexedDB database. */
export function countRows(page: Page): Promise<Record<string, number>> {
  return page.evaluate(
    () =>
      new Promise<Record<string, number>>((resolve, reject) => {
        const request = indexedDB.open('lernspur');
        request.onerror = () => reject(new Error('IndexedDB konnte nicht geöffnet werden'));
        request.onsuccess = () => {
          const database = request.result;
          const names = [...database.objectStoreNames];
          const counts: Record<string, number> = {};
          const transaction = database.transaction(names, 'readonly');
          for (const name of names) {
            const count = transaction.objectStore(name).count();
            count.onsuccess = () => {
              counts[name] = count.result;
            };
          }
          transaction.oncomplete = () => {
            database.close();
            resolve(counts);
          };
        };
      }),
  );
}

export async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}
