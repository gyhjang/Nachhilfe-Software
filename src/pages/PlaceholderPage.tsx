import { REPOSITORY_URL } from '../app/config';
import { t } from '../i18n/de';

interface PlaceholderPageProps {
  title: string;
  intro: string;
}

/** Honest "under construction" page for areas that later phases will build. */
export function PlaceholderPage({ title, intro }: PlaceholderPageProps) {
  return (
    <section aria-labelledby="seitentitel">
      <h1 id="seitentitel" className="text-2xl font-semibold">
        {title}
      </h1>
      <p className="mt-2 text-stone-700 dark:text-stone-300">{intro}</p>
      <div className="mt-6 rounded-lg border border-dashed border-stone-400 p-4 dark:border-stone-600">
        <h2 className="font-medium">{t.underConstruction.title}</h2>
        <p className="mt-1 text-sm text-stone-700 dark:text-stone-300">
          {t.underConstruction.text}
        </p>
        <a
          className="mt-3 inline-block text-sm font-medium text-teal-800 underline dark:text-teal-300"
          href={`${REPOSITORY_URL}/blob/main/docs/fahrplan.md`}
          rel="noreferrer"
        >
          {t.underConstruction.roadmapLink}
        </a>
      </div>
    </section>
  );
}
