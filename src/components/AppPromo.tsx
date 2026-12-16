import { useToast } from '../state/toast';

const STORES = [
  { id: 'ios', kicker: 'Laden im', name: 'App Store', system: 'iOS' },
  { id: 'android', kicker: 'Jetzt bei', name: 'Google Play', system: 'Android' },
] as const;

/**
 * Bewerbung der corporate benefits App direkt über dem Footer: kurzer Hinweis links, rechts die beiden Store-Kacheln
 * (App Store für iOS, Google Play für Android) als direkter Einstieg. Die Kacheln sind im Stil der Store-Badges gebaut
 * (schwarze Kachel, kleine Zeile über dem Store-Namen), aber ohne die geschützten Logos von Apple und Google – die
 * offiziellen Badge-Dateien werden eingesetzt, sobald sie vorliegen. In der Vorschau öffnen die Kacheln keine externen Seiten.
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
                className="flex h-[56px] w-[168px] cursor-pointer flex-col items-start justify-center rounded-8 border border-solid border-[rgba(255,255,255,0.55)] bg-[#000] px-space-16 text-left !text-neutral-0 transition-colors duration-standard ease-standard hover:border-neutral-0 hover:bg-[#1a1a1c]"
                onClick={() =>
                  toast({
                    variant: 'info',
                    description: `Im Portal öffnet sich hier die App im ${store.name}. In dieser Vorschau werden keine externen Seiten geöffnet.`,
                  })
                }
              >
                <span className="text-[11px] leading-[14px] !text-neutral-0 opacity-80">{store.kicker}</span>
                <span className="font-[var(--cdx-font-family-headline)] text-[20px] font-semibold leading-[24px] !text-neutral-0">{store.name}</span>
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
