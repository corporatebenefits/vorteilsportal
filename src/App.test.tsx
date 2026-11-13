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

const signIn = () =>
  window.localStorage.setItem(
    'cb-vorteilsportal:user',
    JSON.stringify({ email: 'urs.schary@firma.de', firstName: 'Urs', lastName: 'Schary', portalId: 'cb-firmenkunden' })
  );

describe('Vorteilsportal', () => {
  it('führt ohne Anmeldung zum Login und ist barrierefrei aufgebaut', async () => {
    const { container } = renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: /Ihr Vorteilsportal für/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('meldet an, zeigt die Listenansicht und merkt Angebote', async () => {
    const user = userEvent.setup();
    renderAt('/merkliste');

    await user.type(screen.getByLabelText('E-Mail-Adresse'), 'urs.schary@firma.de');
    await user.type(screen.getByLabelText('Passwort'), 'geheim123');
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));

    // Zurück auf die ursprünglich aufgerufene Seite
    expect(await screen.findByRole('heading', { level: 1, name: 'Merkliste' })).toBeInTheDocument();
    expect(screen.getByText('Ihre Merkliste ist noch leer')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Angebote entdecken' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Alle Angebote' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sennheiser merken' }));
    expect(await screen.findByText('Sennheiser ist jetzt auf Ihrer Merkliste.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Merkliste, 1 gespeichert/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Merkliste' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sennheiser' })).toBeInTheDocument();
  });

  it('zeigt die Startseite mit den Bannern, dem Special und den Produktwelten', async () => {
    signIn();
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Willkommen, Urs!' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Fossil' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'PALAZZO - Die Dinner-Show im Spiegelpalast' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Special: Adventskalender' })).toBeInTheDocument();

    const worlds = screen.getByRole('navigation', { name: 'Produktwelten' });
    expect(within(worlds).getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Vorteilsportal',
      'cb-experience',
      'cb-mystay+',
      'cb-cars',
    ]);
    expect(within(worlds).getByRole('link', { name: 'Vorteilsportal' })).toHaveAttribute('aria-current', 'page');
  });

  it('gliedert die Kategorie Mode als Liste', async () => {
    signIn();
    const { container } = renderAt('/angebote/mode');
    expect(await screen.findByRole('heading', { level: 1, name: 'Mode' })).toBeInTheDocument();
    expect(screen.getByText('122 Angebote')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Angebot des Monats' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Streetwear & Sneakers' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ABOUT YOU' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('zeigt die Angebotsdetailseite von ABOUT YOU', async () => {
    signIn();
    renderAt('/angebot/about-you');
    expect(await screen.findByRole('heading', { level: 1, name: 'ABOUT YOU' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Erhalten Sie 15% Rabatt bei ABOUT YOU!' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Unsere Marken' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'BIRKENSTOCK' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Häufige Fragen, schnell beantwortet' })).toBeInTheDocument();
    expect(screen.getAllByText('Online 15%').length).toBeGreaterThan(0);
  });

  it('öffnet eine Produktwelt', async () => {
    signIn();
    renderAt('/welt/experience');
    expect(await screen.findByRole('heading', { level: 1, name: 'cb-experience' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cirque du Soleil ALIZÉ' })).toBeInTheDocument();
    expect(within(screen.getByRole('navigation', { name: 'Produktwelten' })).getByRole('link', { name: 'cb-experience' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
});
