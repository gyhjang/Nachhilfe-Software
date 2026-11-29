/**
 * Rules every curriculum package must pass (docs/lehrplan.md).
 * Used by `npm run validate:curricula` and by the tests.
 */
import {
  manifestSchema,
  subjectFileSchema,
  type Manifest,
  type ManifestSubject,
  type SubjectFile,
} from './schema';

/** Official NRW hosts a source link may point to. */
export const OFFICIAL_HOSTS = [
  'lehrplannavigator.nrw.de',
  'www.lehrplannavigator.nrw.de',
  'www.schulentwicklung.nrw.de',
  'schulentwicklung.nrw.de',
  'www.qua-lis.nrw.de',
  'bass.schule.nrw',
  'recht.nrw.de',
  'www.schulministerium.nrw',
];

export const FULL_MIN_GOALS = 40;
export const FULL_MIN_GOALS_PER_AREA = 3;

/** Subjects a package must contain, per package id and school type. */
export const REQUIRED_SUBJECTS: Record<string, Record<string, readonly string[]>> = {
  'de-nw': {
    grundschule: [
      'deutsch',
      'mathematik',
      'sachunterricht',
      'englisch',
      'kunst',
      'musik',
      'sport',
      'evangelische-religionslehre',
      'katholische-religionslehre',
      'praktische-philosophie',
    ],
    realschule: [
      'deutsch',
      'mathematik',
      'englisch',
      'geschichte',
      'erdkunde',
      'politik',
      'wirtschaft',
      'biologie',
      'chemie',
      'physik',
      'informatik',
      'kunst',
      'musik',
      'textilgestaltung',
      'religionslehre',
      'praktische-philosophie',
      'sport',
      'wahlpflichtfach',
    ],
    gymnasium: [
      'deutsch',
      'mathematik',
      'englisch',
      'zweite-fremdsprache',
      'erdkunde',
      'geschichte',
      'wirtschaft-politik',
      'biologie',
      'chemie',
      'physik',
      'informatik',
      'kunst',
      'musik',
      'religionslehre',
      'praktische-philosophie',
      'sport',
      'wahlpflichtunterricht',
    ],
  },
};

/** Subjects that must be fully worked out in every school type. */
export const CORE_SUBJECTS = ['deutsch', 'mathematik', 'englisch'] as const;

export interface PackageInput {
  /** Folder name of the package. */
  folder: string;
  manifest: unknown;
  /** Subject files by path relative to the package folder; undefined = missing. */
  readFile: (relativePath: string) => unknown;
}

function issues(prefix: string, error: { issues: { path: PropertyKey[]; message: string }[] }) {
  return error.issues.map(
    (issue) => `${prefix}: ${issue.path.map(String).join('.') || '(Datei)'} – ${issue.message}`,
  );
}

function checkHost(url: string, where: string, errors: string[]): void {
  let host = '';
  try {
    host = new URL(url).host;
  } catch {
    // reported by the schema already
  }
  if (!OFFICIAL_HOSTS.includes(host)) {
    errors.push(`${where}: Quelle muss auf eine amtliche NRW-Adresse zeigen (${url})`);
  }
}

function validateSubjectFile(
  manifest: Manifest,
  schoolType: Manifest['schoolTypes'][number],
  entry: ManifestSubject,
  file: SubjectFile,
  seenGoalIds: Set<string>,
  errors: string[],
): void {
  const where = `${manifest.id}/${entry.file}`;
  if (file.packageId !== manifest.id) {
    errors.push(`${where}: packageId muss "${manifest.id}" sein`);
  }
  if (file.schoolType !== schoolType.id || file.subject !== entry.id) {
    errors.push(`${where}: schoolType und subject müssen zur Übersichtsdatei passen`);
  }
  checkHost(file.source.url, where, errors);

  const stageIds = new Set(file.stages.map((stage) => stage.id));
  const areaIds = new Set(file.areas.map((area) => area.id));
  if (stageIds.size !== file.stages.length) {
    errors.push(`${where}: Stufen-Kennungen müssen eindeutig sein`);
  }
  if (areaIds.size !== file.areas.length) {
    errors.push(`${where}: Bereichs-Kennungen müssen eindeutig sein`);
  }
  for (const stage of file.stages) {
    if (stage.grades.some((grade) => !schoolType.grades.includes(grade))) {
      errors.push(`${where}: Stufe "${stage.id}" nennt Klassen außerhalb der Schulform`);
    }
  }

  const perArea = new Map<string, number>();
  const perStage = new Map<string, number>();
  let active = 0;
  for (const goal of file.goals) {
    if (seenGoalIds.has(goal.id)) {
      errors.push(`${where}: Kennung "${goal.id}" ist doppelt vergeben`);
    }
    seenGoalIds.add(goal.id);
    if (!goal.id.startsWith(`${file.id}.`)) {
      errors.push(`${where}: Kennung "${goal.id}" muss mit "${file.id}." beginnen`);
    }
    if (!stageIds.has(goal.stage)) {
      errors.push(`${where}: Lernziel "${goal.id}" nennt unbekannte Stufe "${goal.stage}"`);
    }
    if (!areaIds.has(goal.area)) {
      errors.push(`${where}: Lernziel "${goal.id}" nennt unbekannten Bereich "${goal.area}"`);
    }
    if (goal.status === 'aktiv') {
      active += 1;
      perArea.set(goal.area, (perArea.get(goal.area) ?? 0) + 1);
      perStage.set(goal.stage, (perStage.get(goal.stage) ?? 0) + 1);
    }
  }

  if (entry.depth === 'full') {
    if (active < FULL_MIN_GOALS) {
      errors.push(`${where}: ${active} Lernziele, mindestens ${FULL_MIN_GOALS} nötig`);
    }
    for (const area of file.areas) {
      if ((perArea.get(area.id) ?? 0) < FULL_MIN_GOALS_PER_AREA) {
        errors.push(
          `${where}: Bereich "${area.id}" braucht mindestens ${FULL_MIN_GOALS_PER_AREA} Lernziele`,
        );
      }
    }
    if (file.areas.length === 0) {
      errors.push(`${where}: voll ausgearbeitete Fächer brauchen Bereiche`);
    }
    for (const stage of file.stages) {
      if (!perStage.has(stage.id)) {
        errors.push(`${where}: Stufe "${stage.id}" hat kein Lernziel`);
      }
    }
  }
}

/** Returns all rule violations of one package; an empty list means valid. */
export function validatePackage(input: PackageInput): string[] {
  const parsedManifest = manifestSchema.safeParse(input.manifest);
  if (!parsedManifest.success) {
    return issues(`${input.folder}/manifest.json`, parsedManifest.error);
  }
  const manifest = parsedManifest.data;
  const errors: string[] = [];
  if (manifest.id !== input.folder) {
    errors.push(`${input.folder}/manifest.json: id muss dem Ordnernamen entsprechen`);
  }

  const seenGoalIds = new Set<string>();
  const seenFiles = new Set<string>();
  for (const schoolType of manifest.schoolTypes) {
    const subjectIds = new Set(schoolType.subjects.map((subject) => subject.id));
    if (subjectIds.size !== schoolType.subjects.length) {
      errors.push(`${manifest.id}: Fächer in "${schoolType.id}" müssen eindeutig sein`);
    }
    const required = REQUIRED_SUBJECTS[manifest.id]?.[schoolType.id] ?? [];
    for (const subject of required) {
      if (!subjectIds.has(subject)) {
        errors.push(`${manifest.id}: Fach "${subject}" fehlt in "${schoolType.id}"`);
      }
    }
    for (const entry of schoolType.subjects) {
      const isCore = (CORE_SUBJECTS as readonly string[]).includes(entry.id);
      if (required.length > 0 && isCore && entry.depth !== 'full') {
        errors.push(`${manifest.id}: Kernfach "${entry.id}" in "${schoolType.id}" muss voll sein`);
      }
      if (seenFiles.has(entry.file)) {
        errors.push(`${manifest.id}: Datei "${entry.file}" ist mehrfach eingetragen`);
      }
      seenFiles.add(entry.file);
      const raw = input.readFile(entry.file);
      if (raw === undefined) {
        errors.push(`${manifest.id}/${entry.file}: Datei fehlt`);
        continue;
      }
      const parsed = subjectFileSchema.safeParse(raw);
      if (!parsed.success) {
        errors.push(...issues(`${manifest.id}/${entry.file}`, parsed.error));
        continue;
      }
      validateSubjectFile(manifest, schoolType, entry, parsed.data, seenGoalIds, errors);
    }
  }
  const requiredTypes = Object.keys(REQUIRED_SUBJECTS[manifest.id] ?? {});
  for (const type of requiredTypes) {
    if (!manifest.schoolTypes.some((schoolType) => schoolType.id === type)) {
      errors.push(`${manifest.id}: Schulform "${type}" fehlt`);
    }
  }
  return errors;
}
