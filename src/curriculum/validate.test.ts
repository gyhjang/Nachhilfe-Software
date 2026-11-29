import { describe, expect, it } from 'vitest';
import type { Manifest, SubjectFile } from './schema';
import { FULL_MIN_GOALS, validatePackage } from './validate';

function subjectFile(overrides: Partial<SubjectFile> = {}): SubjectFile {
  const goals = Array.from({ length: FULL_MIN_GOALS }, (_, index) => ({
    id: `xx-test.gs.mathematik.${index % 2 === 0 ? 'zahlen' : 'raum'}.${String(index).padStart(3, '0')}`,
    title: `Kann Aufgabe ${index} lösen`,
    stage: index < 20 ? 'eingangsphase' : 'klasse-4',
    area: index % 2 === 0 ? 'zahlen' : 'raum',
    section: 'Kompetenzerwartungen',
    status: 'aktiv' as const,
  }));
  return {
    id: 'xx-test.gs.mathematik',
    packageId: 'xx-test',
    schoolType: 'grundschule',
    subject: 'mathematik',
    name: 'Mathematik',
    source: {
      title: 'Lehrplan Mathematik',
      url: 'https://www.lehrplannavigator.nrw.de/beispiel.pdf',
      officialVersion: '2021',
    },
    review: { status: 'geprueft', note: 'Gegen die Quelle gelesen.', checkedOn: '2026-11-29' },
    stages: [
      { id: 'eingangsphase', name: 'Schuleingangsphase', grades: [1, 2] },
      { id: 'klasse-4', name: 'Ende Klasse 4', grades: [3, 4] },
    ],
    areas: [
      { id: 'zahlen', name: 'Zahlen' },
      { id: 'raum', name: 'Raum' },
    ],
    goals,
    ...overrides,
  };
}

const manifest: Manifest = {
  id: 'xx-test',
  name: 'Testland',
  version: '1.0.0',
  schoolTypes: [
    {
      id: 'grundschule',
      name: 'Grundschule',
      grades: [1, 2, 3, 4],
      subjects: [
        {
          id: 'mathematik',
          name: 'Mathematik',
          depth: 'full',
          file: 'grundschule/mathematik.json',
        },
      ],
    },
  ],
};

function run(file: unknown, customManifest: unknown = manifest, folder = 'xx-test'): string[] {
  return validatePackage({ folder, manifest: customManifest, readFile: () => file });
}

describe('validatePackage', () => {
  it('accepts a correct package', () => {
    expect(run(subjectFile())).toEqual([]);
  });

  it('reports a broken manifest and a wrong folder name', () => {
    expect(run(subjectFile(), { id: 'xx-test' })[0]).toContain('manifest.json');
    expect(run(subjectFile(), manifest, 'anderer-ordner').join()).toContain('Ordnernamen');
  });

  it('reports a missing or malformed subject file', () => {
    expect(run(undefined).join()).toContain('Datei fehlt');
    expect(run({ id: 'x' }).length).toBeGreaterThan(0);
  });

  it('reports duplicate and badly prefixed goal ids', () => {
    const file = subjectFile();
    file.goals[1]!.id = file.goals[0]!.id;
    file.goals[2]!.id = 'fremd.001';
    const errors = run(file).join('\n');
    expect(errors).toContain('doppelt vergeben');
    expect(errors).toContain('muss mit');
  });

  it('reports unknown stages and areas', () => {
    const file = subjectFile();
    file.goals[0]!.stage = 'gibt-es-nicht';
    file.goals[1]!.area = 'gibt-es-nicht';
    const errors = run(file).join('\n');
    expect(errors).toContain('unbekannte Stufe');
    expect(errors).toContain('unbekannten Bereich');
  });

  it('requires an official source address', () => {
    const file = subjectFile();
    file.source.url = 'https://example.com/lehrplan.pdf';
    expect(run(file).join()).toContain('amtliche NRW-Adresse');
  });

  it('enforces the minimums of fully worked-out subjects', () => {
    const tooFew = subjectFile();
    tooFew.goals = tooFew.goals.slice(0, 10);
    expect(run(tooFew).join()).toContain('mindestens 40');

    const thinArea = subjectFile();
    thinArea.areas.push({ id: 'leer', name: 'Leer' });
    expect(run(thinArea).join()).toContain('Bereich "leer"');

    const emptyStage = subjectFile();
    emptyStage.stages.push({ id: 'extra', name: 'Extra', grades: [4] });
    expect(run(emptyStage).join()).toContain('Stufe "extra" hat kein Lernziel');

    const replaced = subjectFile();
    replaced.goals[0]!.status = 'abgeloest';
    expect(run(replaced).join()).toContain('39 Lernziele');
  });

  it('checks stage classes, duplicate ids and file identity', () => {
    const file = subjectFile({ packageId: 'anderes', subject: 'deutsch' });
    file.stages[0]!.grades = [9];
    file.stages[1]!.id = 'eingangsphase';
    file.areas[1]!.id = 'zahlen';
    const errors = run(file).join('\n');
    expect(errors).toContain('packageId');
    expect(errors).toContain('zur Übersichtsdatei passen');
    expect(errors).toContain('außerhalb der Schulform');
    expect(errors).toContain('Stufen-Kennungen');
    expect(errors).toContain('Bereichs-Kennungen');
  });

  it('allows skeleton subjects without goals', () => {
    const skeletonManifest = structuredClone(manifest);
    skeletonManifest.schoolTypes[0]!.subjects[0]!.depth = 'skeleton';
    expect(run(subjectFile({ areas: [], goals: [] }), skeletonManifest)).toEqual([]);
  });

  it('reports duplicate subjects and files in the manifest', () => {
    const doubled = structuredClone(manifest);
    doubled.schoolTypes[0]!.subjects.push(doubled.schoolTypes[0]!.subjects[0]!);
    const errors = run(subjectFile(), doubled).join('\n');
    expect(errors).toContain('müssen eindeutig sein');
    expect(errors).toContain('mehrfach eingetragen');
  });

  it('requires all school types and subjects of a known package', () => {
    const nrw = structuredClone(manifest);
    nrw.id = 'de-nw';
    nrw.schoolTypes[0]!.subjects[0]!.depth = 'skeleton';
    const errors = run(subjectFile({ areas: [], goals: [] }), nrw, 'de-nw').join('\n');
    expect(errors).toContain('Fach "deutsch" fehlt in "grundschule"');
    expect(errors).toContain('Kernfach "mathematik" in "grundschule" muss voll sein');
    expect(errors).toContain('Schulform "gymnasium" fehlt');
  });
});
