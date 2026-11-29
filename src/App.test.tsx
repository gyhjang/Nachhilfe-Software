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
  it('shows the children page on the start route', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Kinder' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).toBeInTheDocument();
  });

  it('navigates between the main areas', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('link', { name: 'Lehrplan' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Lehrplan' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Gruppen' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Gruppen' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Einstellungen' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Einstellungen' })).toBeInTheDocument();
    expect(screen.getByText(/^Version /)).toBeInTheDocument();
  });

  it('marks the current area in the navigation', () => {
    renderAt('/gruppen');
    expect(screen.getByRole('link', { name: 'Gruppen' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Kinder' })).not.toHaveAttribute('aria-current');
  });

  it('shows a not-found page for unknown addresses', async () => {
    const user = userEvent.setup();
    renderAt('/gibt-es-nicht');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Seite nicht gefunden' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Zur Startseite' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Kinder' })).toBeInTheDocument();
  });
});
