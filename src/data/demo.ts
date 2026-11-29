/** Invented example data so new users can try everything out. */
import { loadSubject } from '../curriculum/loader';
import { addDays, schoolYearOf, toDay } from '../domain/dates';
import { gradesEnabled } from '../domain/grades';
import { stageForClass } from '../domain/progress';
import { repo as defaultRepo, type Repo } from './repo';
import type { MasteryLevel, SchoolType } from './schema';

const PACKAGE_ID = 'de-nw';

const DEMO_CHILDREN: {
  name: string;
  schoolType: SchoolType;
  classLevel: number;
  subjects: string[];
}[] = [
  {
    name: 'Mia (Beispiel)',
    schoolType: 'grundschule',
    classLevel: 3,
    subjects: ['mathematik', 'deutsch'],
  },
  {
    name: 'Jonas (Beispiel)',
    schoolType: 'realschule',
    classLevel: 6,
    subjects: ['mathematik', 'englisch'],
  },
  {
    name: 'Elif (Beispiel)',
    schoolType: 'gymnasium',
    classLevel: 8,
    subjects: ['mathematik', 'deutsch', 'englisch'],
  },
];

const LEVEL_PATTERN: MasteryLevel[] = ['sicher', 'sicher', 'mit-hilfe', 'angefangen', 'sicher'];
const GRADE_PATTERN = [3, 3, 2] as const;

/** Adds three invented children with subjects, mastery, grades, a session and a note. */
export async function loadDemoData(
  repo: Repo = defaultRepo,
  today: string = toDay(new Date()),
): Promise<void> {
  for (const spec of DEMO_CHILDREN) {
    const child = await repo.saveChild({
      name: spec.name,
      packageId: PACKAGE_ID,
      schoolType: spec.schoolType,
      classLevel: spec.classLevel,
      schoolYear: schoolYearOf(today),
      school: '',
      note: 'Erfundenes Beispielkind zum Ausprobieren.',
      archived: false,
      gradesEnabled: null,
      groupIds: [],
    });
    await repo.setEnrollments(child.id, spec.subjects);

    for (const [subjectIndex, subjectId] of spec.subjects.entries()) {
      const file = await loadSubject(PACKAGE_ID, spec.schoolType, subjectId);
      const stage = file ? stageForClass(file.stages, spec.classLevel) : undefined;
      const goals = file?.goals.filter((goal) => goal.stage === stage?.id).slice(0, 5) ?? [];
      for (const [index, goal] of goals.entries()) {
        await repo.setMastery(child.id, goal.id, LEVEL_PATTERN[index % LEVEL_PATTERN.length]!);
      }
      if (gradesEnabled(child)) {
        for (const [index, value] of GRADE_PATTERN.entries()) {
          await repo.saveGrade({
            childId: child.id,
            subjectId,
            value,
            tendency: index === 2 ? 'minus' : 'none',
            kind: index === 1 ? 'test' : 'klassenarbeit',
            date: addDays(today, -80 + index * 30 + subjectIndex),
            weight: index === 1 ? 1 : 2,
            comment: index === 2 ? 'Deutlich sicherer als bei der letzten Arbeit.' : '',
          });
        }
      }
      if (subjectIndex === 0) {
        await repo.saveSession({
          childId: child.id,
          date: addDays(today, -6),
          durationMinutes: 60,
          subjectId,
          goalIds: goals.slice(0, 2).map((goal) => goal.id),
          note: 'Konzentriert gearbeitet, braucht noch Übung beim selbstständigen Rechnen.',
          homework: 'Übungsblatt bis zur nächsten Stunde.',
        });
      }
    }
    await repo.saveNote({
      childId: child.id,
      kind: 'notiz',
      text: 'Arbeitet gern mit Beispielen aus dem Alltag.',
      date: addDays(today, -12),
      subjectId: null,
    });
  }
}
