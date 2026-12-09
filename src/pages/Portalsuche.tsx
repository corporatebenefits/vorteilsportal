import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, IconButton, Input, Link, Logo } from '@cb/ui';
import { GlobalDialogs } from '../components/GlobalDialogs';
import { portals } from '../data/portal';
import { normalize } from '../lib/offerQueries';
import { paths } from '../lib/paths';
import { useDialogs } from '../state/dialogs';
import { useToast } from '../state/toast';

/** Erklärgrafik „So finden Sie Ihr Vorteilsportal" (Figma Platformsuche_Suche1) aus Tokens gebaut. */
function AddressHint() {
  return (
    <section aria-labelledby="so-finden" className="flex flex-col gap-space-16 rounded-24 bg-bg-surface p-space-24 text-center">
      <h2 id="so-finden" className="cdx-type-heading-h3 text-text-primary">
        So finden Sie Ihr Vorteilsportal
      </h2>
      <div aria-hidden="true" className="flex flex-col gap-space-8 rounded-16 bg-neutral-100 p-space-12 text-left">
        <div className="flex items-center gap-space-4">
          <span className="h-space-8 w-space-8 rounded-pill bg-neutral-300" />
          <span className="h-space-8 w-space-8 rounded-pill bg-neutral-300" />
          <span className="h-space-8 w-space-8 rounded-pill bg-neutral-300" />
          <span className="ml-space-8 inline-flex items-center gap-space-8 rounded-t-12 bg-neutral-800 px-space-12 py-space-4 cdx-type-label-badge text-text-inverse">
            <Logo design="light" signetOnly height={16} alt="" />
            IHRE FIRMA
          </span>
        </div>
        <div className="truncate rounded-pill border border-border-subtle bg-bg-surface px-space-12 py-space-8 cdx-type-body-medium text-text-secondary">
          https://<strong className="text-text-primary">ihrefirma.</strong>mitarbeiterangebote.de
        </div>
      </div>
      <p className="cdx-type-body-medium text-text-secondary">
        Geben Sie den Namen Ihrer Organisation oder die Internetadresse Ihres Vorteilsportals ein, zum Beispiel{' '}
        <strong className="text-text-primary">ihrefirma.mitarbeiterangebote.de</strong> oder{' '}
        <strong className="text-text-primary">ihrverband.rahmenvereinbarungen.de</strong>.
      </p>
    </section>
  );
}

/**
 * Plattformsuche (Figma cb-App „Platformsuche", „…_Suche1/2", „…_FAQ"): Portal über Namen oder
 * Internetadresse finden, Ergebnisliste, QR-Code-Hinweis und Hilfe & FAQ.
 */
export function Portalsuche() {
  const navigate = useNavigate();
  const toast = useToast();
  const { openDialog } = useDialogs();
  const [query, setQuery] = useState('');
  const listId = useId();

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (q.length < 2) return [];
    return portals.filter((portal) => normalize(`${portal.name} ${portal.host}`).includes(q));
  }, [query]);

  const searching = query.trim().length >= 2;

  return (
    <div className="relative flex min-h-screen flex-col bg-gradient-brand px-space-16 pb-space-48 pt-[calc(env(safe-area-inset-top,0px)+var(--cdx-space-56))]">
      <header className="absolute right-space-0 top-space-0 flex h-[56px] items-center gap-space-8 rounded-bl-32 bg-neutral-900 px-space-16">
        <IconButton
          variant="glass"
          theme="dark"
          size="sm"
          label="Hilfe & FAQ"
          icon={<Icon name="questionmark" size="md" />}
          onClick={() => openDialog('faq')}
        />
        <Logo design="light" height={32} />
      </header>

      <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-space-32 pt-space-32">
        <div className="flex flex-col items-center gap-space-24 text-center">
          <Logo design="light" signetOnly height={120} alt="corporate benefits" />
          <h1 className="font-headline text-type-heading-h1 text-text-inverse">Ihr Vorteilsportal</h1>
          <p className="cdx-type-body-large text-text-inverse">
            Geben Sie die Internetadresse Ihres Vorteilsportals oder den Namen Ihrer Organisation (Arbeitgeber oder
            Verband) ein und wählen Sie Ihr Portal aus.
          </p>
        </div>

        <div className="flex flex-col gap-space-12">
          <Input
            id="portal-search"
            label="Portalname"
            icon="lens/outline"
            placeholder="z. B. ihrefirma.mitarbeiterangebote.de"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-controls={searching ? listId : undefined}
          />
          {searching ? (
            <section aria-labelledby={`${listId}-titel`} className="flex flex-col gap-space-8 rounded-24 bg-bg-surface p-space-16">
              <h2 id={`${listId}-titel`} className="cdx-type-heading-h4 text-text-primary">
                Ergebnisse
              </h2>
              {results.length > 0 ? (
                <ul id={listId} className="flex flex-col">
                  {results.map((portal, index) => (
                    <li key={portal.id} className={index > 0 ? 'border-t border-divider-default' : undefined}>
                      <button
                        type="button"
                        onClick={() => navigate(paths.login, { state: { portalId: portal.id } })}
                        className="flex w-full cursor-pointer flex-col items-start gap-space-4 rounded-8 border-0 bg-transparent px-space-8 py-space-12 text-left hover:bg-neutral-100"
                      >
                        <span className="cdx-type-label-strong text-text-primary">{portal.name}</span>
                        <span className="cdx-type-body-small text-text-secondary">{portal.host}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p id={listId} className="cdx-type-body-medium text-text-secondary">
                  Kein Vorteilsportal gefunden. Prüfen Sie die Schreibweise oder fragen Sie bei Ihrem Arbeitgeber nach.
                </p>
              )}
            </section>
          ) : (
            <AddressHint />
          )}
        </div>

        <div className="flex justify-center">
          <Link asChild variant="inverted" size="sm">
            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-space-0"
              onClick={() =>
                toast({ variant: 'info', description: 'Den QR-Code scannen Sie in der corporate benefits App. Im Browser suchen Sie Ihr Portal über den Namen.' })
              }
            >
              oder Vorteilsportal mit QR-Code finden
              <Icon name="expand" size="sm" />
            </button>
          </Link>
        </div>
      </main>
      <GlobalDialogs />
    </div>
  );
}
