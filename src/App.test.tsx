import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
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
    expect(await screen.findByRole('heading', { level: 1, name: 'Ihr Vorteilsportal für Mercedes-Benz' })).toBeInTheDocument();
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
    expect(await screen.findByRole('heading', { level: 1, name: /^Alle Angebote/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sennheiser merken' }));
    expect(await screen.findByText('Sennheiser ist jetzt auf Ihrer Merkliste.')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Merkliste' })[0]!);
    expect(await screen.findByRole('heading', { level: 1, name: 'Merkliste' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sennheiser' })).toBeInTheDocument();
  });

  it('zeigt die Startseite mit den Bannern, dem Special und den Produktwelten', async () => {
    signIn();
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Willkommen, Urs!' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Fossil' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'PALAZZO - Die Dinner-Show im Spiegelpalast' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Erinnerung einschalten/ })).toBeInTheDocument();

    const navigation = screen.getByRole('navigation', { name: 'Kategorien' });
    const chips = within(navigation).getAllByRole('listitem');
    expect(chips.filter((chip) => chip.hasAttribute('data-product-chip')).map((chip) => chip.textContent)).toEqual(['Experiences', 'mystay+', 'Cars']);
    expect(chips.filter((chip) => !chip.hasAttribute('data-product-chip'))).toHaveLength(12);
  });

  it('führt über das Logo zur Startseite', async () => {
    signIn();
    renderAt('/angebote/mode');
    await userEvent.setup().click((await screen.findAllByRole('link', { name: 'corporate benefits – zur Startseite' }))[0]!);
    expect(await screen.findByRole('heading', { level: 1, name: 'Willkommen, Urs!' })).toBeInTheDocument();
  });

  it('gliedert die Kategorie Mode als Liste', async () => {
    signIn();
    const { container } = renderAt('/angebote/mode');
    expect(await screen.findByRole('heading', { level: 1, name: /^Mode/ })).toBeInTheDocument();
    // Kategorieseiten haben keinen sichtbaren Kopf: weder Zähler noch Sortierung.
    expect(screen.queryByLabelText('Sortieren nach')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Angebot des Monats' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Streetwear & Sneakers' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'ABOUT YOU' }).length).toBeGreaterThan(0);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('zeigt die Angebotsdetailseite von ABOUT YOU', async () => {
    signIn();
    renderAt('/angebot/about-you');
    expect(await screen.findByRole('heading', { level: 1, name: 'ABOUT YOU' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Erhalten Sie 15% Rabatt bei ABOUT YOU!' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Häufige Fragen, schnell beantwortet' })).toBeInTheDocument();
    expect(screen.getAllByText('Online 15%').length).toBeGreaterThan(0);

    // Sprungmarken statt Tabs: alle Abschnitte stehen untereinander auf der Seite.
    expect(screen.getByRole('link', { name: 'Über die Marke' })).toHaveAttribute('href', '#marken');
    expect(screen.getByRole('heading', { level: 2, name: 'Bedingungen' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Unsere Marken' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'BIRKENSTOCK' })).toBeInTheDocument();
  });

  it('öffnet eine Produktwelt', async () => {
    signIn();
    renderAt('/welt/experience');
    // Zuerst die Stadtwahl, danach die Angebote der Stadt.
    expect(await screen.findByRole('heading', { level: 1, name: 'Wo möchten Sie etwas erleben?' })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /^Berlin\s*\d+ Angebote/ })[0]!);
    expect(screen.getByRole('heading', { level: 1, name: 'Was möchten Sie in Berlin erleben?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Angebote in Berlin/ })).toBeInTheDocument();
    // In cb Experiences ist die Zeile mit Kategorien und Produkten vorerst ausgeblendet.
    expect(screen.queryByRole('navigation', { name: 'Kategorien' })).toBeNull();
  });
});
