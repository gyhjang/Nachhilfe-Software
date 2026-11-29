import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { APP_VERSION, REPOSITORY_URL } from '../app/config';
import { useManifest } from '../app/hooks';
import { THEMES, THEME_SETTING, type Theme } from '../app/theme';
import { useToast } from '../components/Toaster';
import {
  Button,
  Card,
  Field,
  PageHeader,
  inputClass,
  linkClass,
  mutedClass,
} from '../components/ui';
import { ConfirmDelete } from '../components/widgets';
import { BackupError, backupFileName, parseBackup, serializeBackup } from '../data/backupFile';
import { loadDemoData } from '../data/demo';
import { repo, type ImportMode } from '../data/repo';
import { formatDay } from '../domain/dates';
import { t } from '../i18n/de';

const headingClass = 'mb-2 text-lg font-semibold';

function download(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function SettingsPage() {
  const toast = useToast();
  const manifest = useManifest();
  const fileInput = useRef<HTMLInputElement>(null);
  const lastBackupAt = useLiveQuery(
    () => repo.getSetting<string | null>('lastBackupAt', null),
    [],
    null,
  );
  const theme = useLiveQuery(() => repo.getSetting<Theme>(THEME_SETTING, 'system'), [], 'system');
  const [exportPassword, setExportPassword] = useState('');
  const [importPassword, setImportPassword] = useState('');
  const [mode, setMode] = useState<ImportMode>('replace');
  const [importError, setImportError] = useState<string | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    void navigator.storage?.persisted?.().then((value) => {
      if (active) {
        setPersisted(value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function exportBackup() {
    const backup = await repo.exportBackup();
    const now = new Date();
    download(backupFileName(now), await serializeBackup(backup, exportPassword));
    await repo.setSetting('lastBackupAt', now.toISOString());
    setExportPassword('');
    toast({ message: t.settings.exported });
  }

  async function importBackup() {
    setImportError(null);
    const file = fileInput.current?.files?.[0];
    if (!file) {
      setImportError(t.settings.chooseFile);
      return;
    }
    try {
      const backup = await parseBackup(await file.text(), importPassword);
      const data = await repo.importBackup(backup, mode);
      setImportPassword('');
      if (fileInput.current) {
        fileInput.current.value = '';
      }
      toast({ message: t.settings.imported(data.children.length) });
    } catch (caught) {
      setImportError(caught instanceof BackupError ? caught.message : t.childForm.invalid);
    }
  }

  return (
    <section aria-labelledby="seitentitel">
      <PageHeader title={t.settings.title} />
      <div className="grid gap-4">
        <Card>
          <h2 className={headingClass}>{t.settings.backup}</h2>
          <p className={mutedClass}>{t.settings.backupIntro}</p>
          <p className="mt-2 text-sm">
            {lastBackupAt ? t.settings.lastBackup(formatDay(lastBackupAt)) : t.settings.noBackup}
          </p>
          <div className="mt-3 grid gap-3">
            <Field
              label={`${t.settings.password} ${t.childForm.optional}`}
              htmlFor="export-passwort"
              hint={t.settings.passwordHint}
            >
              <input
                id="export-passwort"
                type="password"
                autoComplete="new-password"
                className={inputClass}
                value={exportPassword}
                onChange={(event) => setExportPassword(event.target.value)}
              />
            </Field>
            <div>
              <Button variant="primary" onClick={() => void exportBackup()}>
                {t.settings.export}
              </Button>
            </div>
          </div>

          <h3 className="mb-2 mt-6 font-semibold">{t.settings.import}</h3>
          <div className="grid gap-3">
            <Field label={t.settings.importFile} htmlFor="import-datei" error={importError}>
              <input
                id="import-datei"
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                className={inputClass}
              />
            </Field>
            <Field
              label={`${t.settings.importPassword} ${t.childForm.optional}`}
              htmlFor="import-passwort"
            >
              <input
                id="import-passwort"
                type="password"
                autoComplete="off"
                className={inputClass}
                value={importPassword}
                onChange={(event) => setImportPassword(event.target.value)}
              />
            </Field>
            <fieldset>
              <legend className="text-sm font-medium">{t.settings.importMode}</legend>
              {(['replace', 'merge'] as const).map((entry) => (
                <label key={entry} className="flex min-h-11 items-center gap-2">
                  <input
                    type="radio"
                    name="import-modus"
                    className="size-5 shrink-0"
                    checked={mode === entry}
                    onChange={() => setMode(entry)}
                  />
                  {t.settings[entry]}
                </label>
              ))}
            </fieldset>
            <div>
              <Button onClick={() => void importBackup()}>{t.settings.importAction}</Button>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className={headingClass}>{t.settings.demo}</h2>
          <p className={mutedClass}>{t.settings.demoIntro}</p>
          <div className="mt-3">
            <Button
              onClick={() =>
                void loadDemoData().then(() => toast({ message: t.settings.demoLoaded }))
              }
            >
              {t.settings.demoLoad}
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className={headingClass}>{t.settings.appearance}</h2>
          <Field label={t.settings.theme} htmlFor="farbmodus">
            <select
              id="farbmodus"
              className={inputClass}
              value={theme}
              onChange={(event) => void repo.setSetting(THEME_SETTING, event.target.value)}
            >
              {THEMES.map((entry) => (
                <option key={entry} value={entry}>
                  {t.settings.themes[entry]}
                </option>
              ))}
            </select>
          </Field>
        </Card>

        <Card>
          <h2 className={headingClass}>{t.settings.packages}</h2>
          {manifest ? (
            <ul className="list-disc pl-5">
              <li>{t.browser.packageVersion(manifest.name, manifest.version)}</li>
            </ul>
          ) : (
            <p>{t.app.loading}</p>
          )}
          <h2 className={`mt-4 ${headingClass}`}>{t.settings.storage}</h2>
          <p className={mutedClass}>{persisted ? t.settings.persisted : t.settings.notPersisted}</p>
        </Card>

        <Card>
          <h2 className={headingClass}>{t.settings.wipe}</h2>
          <p className={`mb-3 ${mutedClass}`}>{t.settings.wipeIntro}</p>
          <ConfirmDelete
            label={t.settings.wipe}
            message={t.settings.wipeMessage}
            onConfirm={async () => {
              await repo.wipeAll();
              toast({ message: t.settings.wiped });
            }}
          />
        </Card>

        <Card>
          <h2 className={headingClass}>{t.settings.about}</h2>
          <p className={mutedClass}>{t.settings.privacy}</p>
          <p className="mt-2 text-sm">
            {t.settings.version} {APP_VERSION} ·{' '}
            <a className={linkClass} href={REPOSITORY_URL} rel="noreferrer">
              {t.settings.repository}
            </a>
          </p>
        </Card>
      </div>
    </section>
  );
}
