import { useState } from 'react';
import { Button } from '@cb/ui';
import { readJson, writeJson } from '../lib/storage';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

/**
 * Newsletter-Teaser in der Sidenav der Startseite (anstelle des Special-Banners): fordert zum Abonnieren auf. Ein Klick
 * auf „Newsletter abonnieren" meldet direkt an (an die E-Mail-Adresse des Kontos); danach zeigt der Teaser die
 * Bestätigung und der Button wechselt zu „Newsletter abbestellen" (Secondary). Der Stand bleibt im Browser gespeichert.
 */
/** Feine Bildkörnung wie im CI-Hintergrundbild (dieselbe wie im Karten-Teaser). */
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 0.55 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>',
)}")`;

export function NewsletterTeaser() {
  const toast = useToast();
  const { user } = useAuth();
  const [subscribed, setSubscribed] = useState(() => readJson('newsletter-abonniert', false));
  const toggle = () => {
    const next = !subscribed;
    setSubscribed(next);
    writeJson('newsletter-abonniert', next);
    toast(
      next
        ? { variant: 'success', title: 'Newsletter abonniert', description: 'Sie erhalten neue Angebote künftig per E-Mail.' }
        : { variant: 'info', description: 'Sie haben den Newsletter abbestellt.' },
    );
  };
  const ink = 'var(--cdx-color-brand-jet-black-300)';
  return (
    // Aufbau wie der Karten-Teaser darüber, in einer zweiten CI-Farbe: Fläche in Gold-Beige mit feiner Körnung, oben eine
    // gezeichnete, symmetrische Illustration als rundes Outline-Icon (geöffneter Umschlag mit Brief in Jet Black,
    // Funken in Weiß), darunter Überschrift, Text und Button.
    <section aria-labelledby="newsletter-titel" className="relative isolate flex flex-col overflow-hidden rounded-24 bg-brand-gold-beige-300 text-text-primary">
      <svg aria-hidden="true" viewBox="0 0 308 132" preserveAspectRatio="xMidYMid slice" className="block h-[132px] w-full overflow-visible">
        {/* Helle Kreisfläche als ruhige Bühne. */}
        <circle cx="154" cy="78" r="60" fill="#fff" opacity="0.3" />
        {/* Motiv als rundes Outline-Icon wie im Icon-Set des CI: gleichmäßige Linie, runde Enden und Ecken, keine Füllung. */}
        <g fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Geöffneter Umschlag: aufgeklappte Lasche mit Spitze oben, darin der Brief mit zwei Zeilen */}
          <path d="M104 58l14-10M132 36l22-16 22 16M190 48l14 10" />
          <path d="M118 73V44a8 8 0 018-8h56a8 8 0 018 8v29" />
          <path d="M136 54h36M136 66h36" />
          {/* Körper des Umschlags mit den Falzen der Seiten- und der unteren Lasche */}
          <path d="M104 58v50a10 10 0 0010 10h80a10 10 0 0010-10V58" />
          <path d="M104 60l34 32M204 60l-34 32" />
          <path d="M108 115l46-35 46 35" />
        </g>
        {/* Funken: Plus-Zeichen und Ringe als Outline in Weiß, links und rechts gespiegelt */}
        <g fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round">
          <path d="M62 33v20M52 43h20" />
          <path d="M246 33v20M236 43h20" />
          <circle cx="42" cy="94" r="4" />
          <circle cx="266" cy="94" r="4" />
        </g>
      </svg>
      {/* Körnung über der ganzen Fläche; Text und Button liegen darüber. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
      <div className="relative flex flex-col gap-space-12 p-space-16 pt-space-12">
      {/* Beide Zustände liegen im selben Rasterfeld übereinander; der nicht aktive ist unsichtbar, hält aber die Höhe.
          So ist der Teaser vor und nach dem Abonnieren gleich hoch und die Seite springt nicht. */}
      <div className="grid">
        {[false, true].map((state) => (
          <div
            key={String(state)}
            {...(state === subscribed ? { role: 'status' as const } : { 'aria-hidden': true })}
            className={`col-start-1 row-start-1 flex flex-col gap-space-4 ${state === subscribed ? '' : 'invisible'}`}
          >
            <p {...(state === subscribed ? { id: 'newsletter-titel' } : {})} className="m-0 cdx-type-heading-h2 text-balance">
              {state ? 'Sie sind dabei!' : 'Die besten Deals zuerst für Sie'}
            </p>
            <p className="m-0 cdx-type-body-medium">
              {state
                ? `Ihre Vorteile kommen ab jetzt jede Woche${user?.email ? ` an ${user.email}` : ' in Ihr Postfach'}. Sie können den Newsletter jederzeit abbestellen.`
                : 'Exklusive Mitarbeiterangebote, Premium-Deals und Specials – jede Woche frisch in Ihrem Postfach. Kostenlos und jederzeit kündbar.'}
            </p>
          </div>
        ))}
      </div>
      <Button variant={subscribed ? 'secondary' : 'primary'} size="md" className="w-full justify-center" aria-pressed={subscribed} onClick={toggle}>
        {subscribed ? 'Newsletter abbestellen' : 'Jetzt Newsletter abonnieren'}
      </Button>
      </div>
    </section>
  );
}
