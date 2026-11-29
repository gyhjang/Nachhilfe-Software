/**
 * Loads curriculum packages. The JSON files under curricula/ are bundled as
 * separate chunks and fetched only when a child needs that subject.
 */
import {
  manifestSchema,
  subjectFileSchema,
  type Manifest,
  type ManifestSubject,
  type SubjectFile,
} from './schema';

type Importer = () => Promise<unknown>;

const manifestImporters = import.meta.glob('../../curricula/*/manifest.json', {
  import: 'default',
}) as Record<string, Importer>;

const subjectImporters = import.meta.glob('../../curricula/*/*/*.json', {
  import: 'default',
}) as Record<string, Importer>;

const manifestCache = new Map<string, Promise<Manifest>>();
const subjectCache = new Map<string, Promise<SubjectFile>>();

export const DEFAULT_PACKAGE_ID = 'de-nw';

export function availablePackageIds(): string[] {
  return Object.keys(manifestImporters)
    .map((path) => path.split('/').at(-2) ?? '')
    .sort();
}

export function loadManifest(packageId: string = DEFAULT_PACKAGE_ID): Promise<Manifest> {
  let cached = manifestCache.get(packageId);
  if (!cached) {
    const importer = manifestImporters[`../../curricula/${packageId}/manifest.json`];
    cached = importer
      ? importer().then((raw) => manifestSchema.parse(raw))
      : Promise.reject(new Error(`Lehrplan-Paket "${packageId}" ist nicht vorhanden`));
    manifestCache.set(packageId, cached);
  }
  return cached;
}

export function loadSubjectFile(packageId: string, file: string): Promise<SubjectFile> {
  const key = `${packageId}/${file}`;
  let cached = subjectCache.get(key);
  if (!cached) {
    const importer = subjectImporters[`../../curricula/${key}`];
    cached = importer
      ? importer().then((raw) => subjectFileSchema.parse(raw))
      : Promise.reject(new Error(`Lehrplan-Datei "${key}" ist nicht vorhanden`));
    subjectCache.set(key, cached);
  }
  return cached;
}

export function findSubjects(manifest: Manifest, schoolType: string): ManifestSubject[] {
  return manifest.schoolTypes.find((entry) => entry.id === schoolType)?.subjects ?? [];
}

/** Loads the file of one subject of a school type, or null if it is unknown. */
export async function loadSubject(
  packageId: string,
  schoolType: string,
  subjectId: string,
): Promise<SubjectFile | null> {
  const manifest = await loadManifest(packageId);
  const entry = findSubjects(manifest, schoolType).find((subject) => subject.id === subjectId);
  return entry ? loadSubjectFile(packageId, entry.file) : null;
}
