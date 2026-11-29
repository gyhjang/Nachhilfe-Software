/**
 * Validates every curriculum package under curricula/ against the rules in
 * src/curriculum/validate.ts (see docs/lehrplan.md). Exits 1 on any violation.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { manifestSchema } from '../src/curriculum/schema';
import { validatePackage } from '../src/curriculum/validate';

const curriculaDir = join(fileURLToPath(new URL('..', import.meta.url)), 'curricula');

function readJson(path: string): unknown {
  if (!existsSync(path)) {
    return undefined;
  }
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    return { __invalidJson: String(error) };
  }
}

const folders = existsSync(curriculaDir)
  ? readdirSync(curriculaDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name !== 'schema')
      .map((entry) => entry.name)
      .sort()
  : [];

const errors: string[] = [];
const summary: string[] = [];

for (const folder of folders) {
  const manifest = readJson(join(curriculaDir, folder, 'manifest.json'));
  if (manifest === undefined) {
    errors.push(`${folder}: manifest.json fehlt`);
    continue;
  }
  const packageErrors = validatePackage({
    folder,
    manifest,
    readFile: (relativePath) => readJson(join(curriculaDir, folder, relativePath)),
  });
  errors.push(...packageErrors);

  const parsed = manifestSchema.safeParse(manifest);
  if (parsed.success) {
    let subjects = 0;
    let goals = 0;
    for (const schoolType of parsed.data.schoolTypes) {
      for (const subject of schoolType.subjects) {
        subjects += 1;
        const file = readJson(join(curriculaDir, folder, subject.file)) as
          { goals?: unknown[] } | undefined;
        goals += Array.isArray(file?.goals) ? file.goals.length : 0;
      }
    }
    summary.push(`${folder} ${parsed.data.version}: ${subjects} Fächer, ${goals} Lernziele`);
  }
}

if (errors.length > 0) {
  console.error(`Lehrplan-Prüfung fehlgeschlagen (${errors.length} Fehler):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

if (folders.length === 0) {
  console.log('Lehrplan-Prüfung: noch keine Pakete vorhanden.');
} else {
  console.log(`Lehrplan-Prüfung bestanden: ${summary.join('; ')}`);
}
