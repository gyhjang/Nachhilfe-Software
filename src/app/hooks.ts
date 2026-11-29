import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useToast } from '../components/Toaster';
import {
  DEFAULT_PACKAGE_ID,
  findSubjects,
  loadManifest,
  loadSubjectFile,
} from '../curriculum/loader';
import type { Manifest, ManifestSubject, SubjectFile } from '../curriculum/schema';
import { repo, type UndoableTable } from '../data/repo';
import type { Child, Enrollment } from '../data/schema';
import { t } from '../i18n/de';

/** Runs an async loader whenever `key` changes; undefined while loading. */
export function useAsync<T>(key: string, load: () => Promise<T>): T | undefined {
  const [state, setState] = useState<{ key: string; value: T } | undefined>();
  useEffect(() => {
    let active = true;
    load().then(
      (value) => {
        if (active) {
          setState({ key, value });
        }
      },
      (error: unknown) => {
        console.error(error);
      },
    );
    return () => {
      active = false;
    };
    // The loader is identified by `key`; callers pass a fresh closure each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state?.key === key ? state.value : undefined;
}

export function useManifest(packageId: string = DEFAULT_PACKAGE_ID): Manifest | undefined {
  return useAsync(`manifest:${packageId}`, () => loadManifest(packageId));
}

/** Loads the files of several subjects of one school type, keyed by subject id. */
export function useSubjectFiles(
  packageId: string,
  schoolType: string,
  subjectIds: readonly string[],
): Map<string, SubjectFile> | undefined {
  const ids = [...subjectIds].sort();
  return useAsync(`files:${packageId}:${schoolType}:${ids.join(',')}`, async () => {
    const manifest = await loadManifest(packageId);
    const entries = findSubjects(manifest, schoolType).filter((entry) => ids.includes(entry.id));
    const files = await Promise.all(entries.map((entry) => loadSubjectFile(packageId, entry.file)));
    return new Map(files.map((file) => [file.subject, file]));
  });
}

/** What the child pages share: the child, its subjects and their curriculum files. */
export interface ChildContext {
  child: Child;
  enrollments: Enrollment[];
  /** Enrolled subjects in the order of the curriculum package. */
  subjects: ManifestSubject[];
  files: Map<string, SubjectFile>;
}

export function useChild(): ChildContext {
  return useOutletContext<ChildContext>();
}

/** Deletes a record and offers "Rückgängig" for a few seconds. */
export function useUndoableDelete(): (table: UndoableTable, id: string) => Promise<void> {
  const toast = useToast();
  return async (table, id) => {
    const record = await repo.deleteRecord(table, id);
    toast({
      message: t.common.deleted,
      actionLabel: t.common.undo,
      onAction: () => repo.restoreRecord(table, record),
    });
  };
}
