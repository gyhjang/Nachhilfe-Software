import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { Button, Card, Field, PageHeader, inputClass, mutedClass } from '../components/ui';
import { ConfirmDelete } from '../components/widgets';
import { repo } from '../data/repo';
import { t } from '../i18n/de';

export function GroupsPage() {
  const groups = useLiveQuery(() => repo.listGroups(), []);
  const children = useLiveQuery(() => repo.listChildren(), []);
  const [name, setName] = useState('');

  if (!groups || !children) {
    return <p>{t.app.loading}</p>;
  }
  const active = children
    .filter((child) => !child.archived)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  async function addGroup(event: FormEvent) {
    event.preventDefault();
    if (name.trim() === '') {
      return;
    }
    await repo.saveGroup({ name, color: 'teal' });
    setName('');
  }

  return (
    <section aria-labelledby="seitentitel">
      <PageHeader title={t.groups.title} />
      <p className={`mb-4 ${mutedClass}`}>{t.groups.intro}</p>
      <form
        onSubmit={(event) => void addGroup(event)}
        className="mb-6 flex flex-wrap items-end gap-2"
      >
        <div className="min-w-0 flex-1">
          <Field label={t.groups.name} htmlFor="gruppenname">
            <input
              id="gruppenname"
              className={inputClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
        </div>
        <Button type="submit" variant="primary">
          {t.groups.add}
        </Button>
      </form>

      {groups.length === 0 ? <p className={mutedClass}>{t.groups.empty}</p> : null}
      <ul className="grid gap-3">
        {[...groups]
          .sort((a, b) => a.name.localeCompare(b.name, 'de'))
          .map((group) => {
            const members = active.filter((child) => child.groupIds.includes(group.id));
            return (
              <li key={group.id}>
                <Card>
                  <h2 className="text-lg font-semibold">{group.name}</h2>
                  <p className={mutedClass}>{t.groups.memberCount(members.length)}</p>
                  <fieldset className="mt-2">
                    <legend className="text-sm font-medium">{t.groups.members}</legend>
                    {active.length === 0 ? (
                      <p className={mutedClass}>{t.groups.noChildren}</p>
                    ) : (
                      <ul className="grid gap-x-4 sm:grid-cols-2">
                        {active.map((child) => (
                          <li key={child.id}>
                            <label className="flex min-h-11 items-center gap-2">
                              <input
                                type="checkbox"
                                className="size-5"
                                checked={child.groupIds.includes(group.id)}
                                onChange={(event) =>
                                  void repo.setGroupMembers(
                                    group.id,
                                    event.target.checked
                                      ? [...members.map((member) => member.id), child.id]
                                      : members
                                          .map((member) => member.id)
                                          .filter((id) => id !== child.id),
                                  )
                                }
                              />
                              {child.name}
                            </label>
                          </li>
                        ))}
                      </ul>
                    )}
                  </fieldset>
                  <div className="mt-3">
                    <ConfirmDelete
                      label={t.groups.deleteGroup}
                      message={t.groups.deleteMessage(group.name)}
                      onConfirm={() => repo.deleteGroup(group.id)}
                    />
                  </div>
                </Card>
              </li>
            );
          })}
      </ul>
    </section>
  );
}
