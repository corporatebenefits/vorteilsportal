import { useToast } from '../state/toast';
import { AppStoreBadge, GooglePlayBadge } from './StoreBadges';

const STORES = [
  { id: 'ios', kicker: 'Laden im', name: 'App Store', system: 'iOS', Badge: AppStoreBadge },
  { id: 'android', kicker: 'Jetzt bei', name: 'Google Play', system: 'Android', Badge: GooglePlayBadge },
] as const;

/**
 * Bewerbung der corporate benefits App direkt über dem Footer: kurzer Hinweis links, rechts die beiden Store-Kacheln
 * (App Store für iOS, Google Play für Android) als direkter Einstieg – mit den offiziellen Store-Badges (`StoreBadges`).
 * In der Vorschau öffnen die Badges keine externen Seiten.
 */
export function AppPromo() {
  const toast = useToast();
  return (
    <section aria-labelledby="app-promo-titel" className="cb-app-promo bg-brand-jet-black-300 text-text-inverse">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-space-24 px-space-16 py-space-32 sm:flex-row sm:items-center sm:justify-between sm:px-space-32">
        <div className="flex min-w-0 flex-col gap-space-4">
          <h2 id="app-promo-titel" className="m-0 cdx-type-heading-h2 !text-neutral-0">
            Ihr Vorteilsportal als App
          </h2>
          <p className="m-0 cdx-type-body-medium !text-neutral-0 opacity-80">
            Alle Angebote auch unterwegs – mit der corporate benefits App für iOS und Android.
          </p>
        </div>
        <ul className="m-0 flex shrink-0 list-none flex-wrap gap-space-12 p-space-0">
          {STORES.map((store) => (
            <li key={store.id}>
              <button
                type="button"
                aria-label={`${store.kicker} ${store.name} (${store.system})`}
                className="block cursor-pointer rounded-8 border-0 bg-transparent p-space-0 transition-opacity duration-standard ease-standard hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-0"
                onClick={() =>
                  toast({
                    variant: 'info',
                    description: `Im Portal öffnet sich hier die App im ${store.name}. In dieser Vorschau werden keine externen Seiten geöffnet.`,
                  })
                }
              >
                <store.Badge className="block h-[56px] w-[168px]" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {/* Trennlinie zum Footer – im Stil der Linie über der Rechtszeile im Footer, auf den Inhaltskanten. */}
      <div aria-hidden="true" className="mx-auto w-full max-w-[1440px] px-space-16 sm:px-space-32">
        <div className="border-0 border-t border-solid border-neutral-700" />
      </div>
    </section>
  );
}
