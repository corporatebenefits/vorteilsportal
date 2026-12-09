import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { AppProviders, AppRoutes } from './App';

function renderAt(path: string) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>
  );
}

describe('Vorteilsportal', () => {
  it('führt ohne Anmeldung zum Login und ist barrierefrei aufgebaut', async () => {
    const { container } = renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: /Ihr Vorteilsportal für/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('meldet an, zeigt die Startseite und merkt Angebote', async () => {
    const user = userEvent.setup();
    renderAt('/merkliste');

    await user.type(screen.getByLabelText('E-Mail-Adresse'), 'max.mustermann@yourcompany.de');
    await user.type(screen.getByLabelText('Passwort'), 'geheim123');
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));

    // Zurück auf die ursprünglich aufgerufene Seite
    expect(await screen.findByRole('heading', { level: 1, name: 'Merkliste' })).toBeInTheDocument();
    expect(screen.getByText('Ihre Merkliste ist noch leer')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Angebote entdecken' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Alle Angebote' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'Angebote in diesem Monat' })).toBeInTheDocument();

    const rituals = screen.getAllByRole('link', { name: 'Rituals' })[0]!;
    const card = rituals.closest('li')!;
    await user.click(within(card).getByRole('button', { name: 'Merken' }));
    expect(await screen.findByText('Rituals ist jetzt auf Ihrer Merkliste.')).toBeInTheDocument();

    // Die GroupNavigation rendert Desktop- und mobile Kopfzeile (per CSS umgeschaltet) – beide tragen die Merkliste.
    await user.click(screen.getAllByRole('button', { name: /Merkliste, 1 gespeichert/ })[0]!);
    expect(await screen.findByRole('heading', { level: 1, name: 'Merkliste' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rituals' })).toBeInTheDocument();
  });

  it('filtert Angebote über die Kategorie', async () => {
    window.localStorage.setItem(
      'cb-vorteilsportal:user',
      JSON.stringify({ email: 'a@b.de', firstName: 'A', lastName: 'B', portalId: 'your-company' })
    );
    renderAt('/angebote/technik');
    expect(await screen.findByRole('heading', { level: 1, name: 'Technik' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '2 Angebote' })).toBeInTheDocument();
  });
});
