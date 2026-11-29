import { APP_VERSION } from '../app/config';
import { t } from '../i18n/de';
import { PlaceholderPage } from './PlaceholderPage';

export function SettingsPage() {
  return (
    <>
      <PlaceholderPage title={t.pages.settings.title} intro={t.pages.settings.intro} />
      <p className="mt-6 text-sm text-stone-600 dark:text-stone-400">
        {t.pages.settings.version} {APP_VERSION}
      </p>
    </>
  );
}
