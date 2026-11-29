/**
 * Format of the curriculum packages under curricula/.
 * Human-readable description: curricula/schema/README.md and docs/lehrplan.md.
 */
import { z } from 'zod';
import { SCHOOL_TYPES } from '../data/schema';

const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'nur Kleinbuchstaben, Ziffern, Bindestrich');
const label = z.string().trim().min(1).max(200);
const classLevel = z.number().int().min(1).max(13);

export const manifestSubjectSchema = z.object({
  id: slug,
  name: label,
  /** "full": stages, areas and goals. "skeleton": subject and stages only. */
  depth: z.enum(['full', 'skeleton']),
  /** Optional learning area the subject belongs to, e.g. "Naturwissenschaften". */
  group: label.optional(),
  /** Path of the subject file relative to the package folder. */
  file: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.json$/),
});

export const manifestSchema = z.object({
  id: slug,
  name: label,
  /** Package version, independent of the app version. */
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  schoolTypes: z
    .array(
      z.object({
        id: z.enum(SCHOOL_TYPES),
        name: label,
        grades: z.array(classLevel).min(1),
        subjects: z.array(manifestSubjectSchema).min(1),
      }),
    )
    .min(1),
});

export const goalSchema = z.object({
  /** Stable forever. Format: <file id>.<area>.<number>. */
  id: z.string().regex(/^[a-z0-9.-]+$/),
  /** One observable skill in the project's own words. */
  title: label,
  description: z.string().trim().max(1000).optional(),
  stage: slug,
  area: slug,
  /** Where the official document covers this, e.g. the chapter heading. */
  section: label,
  status: z.enum(['aktiv', 'abgeloest']),
});

export const subjectFileSchema = z.object({
  id: z.string().regex(/^[a-z0-9.-]+$/),
  packageId: slug,
  schoolType: z.enum(SCHOOL_TYPES),
  subject: slug,
  name: label,
  /** The official document the file was written against. */
  source: z.object({
    title: label,
    url: z.url(),
    /** Date or edition of the official document, e.g. "2021" or "23.06.2019". */
    officialVersion: label,
  }),
  /** Whether the content was read against the official document. */
  review: z.object({
    status: z.enum(['geprueft', 'offen']),
    note: z.string().trim().min(1).max(500),
    checkedOn: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  }),
  stages: z.array(z.object({ id: slug, name: label, grades: z.array(classLevel).min(1) })).min(1),
  areas: z.array(z.object({ id: slug, name: label })),
  goals: z.array(goalSchema),
});

export type Manifest = z.infer<typeof manifestSchema>;
export type ManifestSubject = z.infer<typeof manifestSubjectSchema>;
export type SubjectFile = z.infer<typeof subjectFileSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type Stage = SubjectFile['stages'][number];
export type Area = SubjectFile['areas'][number];
