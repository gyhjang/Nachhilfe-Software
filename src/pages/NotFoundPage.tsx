import { Link } from 'react-router-dom';
import { t } from '../i18n/de';

export function NotFoundPage() {
  return (
    <section aria-labelledby="seitentitel">
      <h1 id="seitentitel" className="text-2xl font-semibold">
        {t.pages.notFound.title}
      </h1>
      <p className="mt-2 text-stone-700 dark:text-stone-300">{t.pages.notFound.text}</p>
      <Link
        className="mt-4 inline-block font-medium text-teal-800 underline dark:text-teal-300"
        to="/"
      >
        {t.pages.notFound.back}
      </Link>
    </section>
  );
}
