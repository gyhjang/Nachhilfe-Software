import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('App shell', () => {
  it('shows the empty start page with the next step', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Kinder' })).toBeInTheDocument();
    expect(screen.getByText('Noch keine Kinder')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Erstes Kind anlegen' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).toBeInTheDocument();
  });

  it('navigates between the main areas', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('link', { name: 'Lehrplan' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Lehrplan' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Gruppen' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Gruppen' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Einstellungen' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Einstellungen' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^Version /)).toBeInTheDocument();
  });

  it('marks the current area in the navigation', async () => {
    renderAt('/gruppen');
    expect(await screen.findByRole('link', { name: 'Gruppen' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Kinder' })).not.toHaveAttribute('aria-current');
  });

  it('shows the curriculum of a school type with its goals', async () => {
    renderAt('/lehrplan');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Mathematik' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Kann Zahlen bis 100 lesen, schreiben und der Größe nach ordnen'),
    ).toBeInTheDocument();
  });

  it('creates a child with subjects and opens its page', async () => {
    const user = userEvent.setup();
    renderAt('/kind/neu');
    await user.type(await screen.findByLabelText('Name oder Kürzel'), 'Testkind');
    await user.click(screen.getByRole('button', { name: 'Speichern' }));
    expect(await screen.findByText('Bitte mindestens ein Fach wählen.')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: /^Mathematik/ }));
    await user.click(screen.getByRole('button', { name: 'Speichern' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Testkind' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 3, name: 'Mathematik' }),
    ).toBeInTheDocument();
  });

  it('shows a not-found page for unknown addresses', async () => {
    const user = userEvent.setup();
    renderAt('/gibt-es-nicht');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Seite nicht gefunden' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Zur Startseite' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Kinder' })).toBeInTheDocument();
  });
});
