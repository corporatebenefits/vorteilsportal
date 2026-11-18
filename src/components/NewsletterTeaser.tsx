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
    // gezeichnete, symmetrische Illustration (zwei helle Ringe, mittig der Umschlag in Jet Black mit geradem Brief und
    // Prozent-Siegel, Funken in Weiß), darunter Überschrift, Text und Button.
    <section aria-labelledby="newsletter-titel" className="relative isolate flex flex-col overflow-hidden rounded-24 bg-brand-gold-beige-300 text-text-primary">
      <svg aria-hidden="true" viewBox="0 0 308 132" preserveAspectRatio="xMidYMid slice" className="block h-[132px] w-full overflow-visible">
        {/* Ruhiger, symmetrischer Aufbau: zwei Ringe als Bühne, mittig der Umschlag mit geradem Brief. */}
        <circle cx="154" cy="78" r="86" fill="#fff" opacity="0.22" />
        <circle cx="154" cy="78" r="58" fill="#fff" opacity="0.3" />
        {/* Umschlag (Rückseite) */}
        <rect x="102" y="54" width="104" height="68" rx="10" fill={ink} />
        {/* Brief: Prozent-Siegel und zwei Textzeilen */}
        <rect x="116" y="20" width="76" height="74" rx="8" fill="#fff" />
        <circle cx="154" cy="46" r="14" fill={ink} />
        <text x="154" y="52" textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="16" fill="#fff">
          %
        </text>
        <rect x="132" y="68" width="44" height="4" rx="2" fill={ink} opacity="0.28" />
        <rect x="140" y="78" width="28" height="4" rx="2" fill={ink} opacity="0.28" />
        {/* Umschlag (Vorderseite) mit Falz */}
        <path d="M102 78l52 28 52-28v34a10 10 0 01-10 10h-84a10 10 0 01-10-10z" fill={ink} />
        <path d="M103 79l51 27 51-27" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
        {/* Funken: links und rechts spiegelgleich */}
        <g fill="#fff">
          <path d="M62 30l3.5 9.5L75 43l-9.5 3.5L62 56l-3.5-9.5L49 43l9.5-3.5z" />
          <path d="M246 30l3.5 9.5L259 43l-9.5 3.5L246 56l-3.5-9.5L233 43l9.5-3.5z" />
          <circle cx="42" cy="92" r="3" />
          <circle cx="266" cy="92" r="3" />
          <circle cx="82" cy="104" r="2" />
          <circle cx="226" cy="104" r="2" />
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
