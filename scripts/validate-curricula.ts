/**
 * Validates the curriculum packages under curricula/.
 *
 * Current scope (phase 1): finds packages and checks that every manifest is
 * readable JSON with an id and a version. The full rule set from
 * docs/lehrplan.md (unique goal IDs, sources, stages, subject coverage)
 * arrives with the package format in phase 3.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const curriculaDir = join(fileURLToPath(new URL('..', import.meta.url)), 'curricula');

function findPackages(): string[] {
  if (!existsSync(curriculaDir)) {
    return [];
  }
  return readdirSync(curriculaDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'schema')
    .map((entry) => entry.name)
    .sort();
}

function validateManifest(packageName: string): string[] {
  const manifestPath = join(curriculaDir, packageName, 'manifest.json');
  if (!existsSync(manifestPath)) {
    return [`${packageName}: manifest.json fehlt`];
  }
  let manifest: unknown;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    return [`${packageName}: manifest.json ist kein gültiges JSON (${String(error)})`];
  }
  if (typeof manifest !== 'object' || manifest === null) {
    return [`${packageName}: manifest.json muss ein Objekt sein`];
  }
  const record = manifest as Record<string, unknown>;
  const errors: string[] = [];
  if (record.id !== packageName) {
    errors.push(`${packageName}: Feld "id" muss dem Ordnernamen entsprechen`);
  }
  if (typeof record.version !== 'string' || record.version.length === 0) {
    errors.push(`${packageName}: Feld "version" fehlt`);
  }
  return errors;
}

const packages = findPackages();
const errors = packages.flatMap(validateManifest);

if (errors.length > 0) {
  console.error(`Lehrplan-Prüfung fehlgeschlagen (${errors.length} Fehler):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

if (packages.length === 0) {
  console.log('Lehrplan-Prüfung: noch keine Pakete vorhanden (das NRW-Paket folgt in Phase 4).');
} else {
  console.log(`Lehrplan-Prüfung bestanden: ${packages.length} Paket(e) – ${packages.join(', ')}`);
}
