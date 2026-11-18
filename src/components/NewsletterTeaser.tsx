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
    // gezeichnete Illustration (Umschlag in Jet Black, daraus ein Brief mit Prozentzeichen, Papierflieger auf gestrichelter
    // Bahn, Funken in Weiß), darunter Überschrift, Text und Button.
    <section aria-labelledby="newsletter-titel" className="relative isolate flex flex-col overflow-hidden rounded-24 bg-brand-gold-beige-300 text-text-primary">
      <svg aria-hidden="true" viewBox="0 0 308 132" preserveAspectRatio="xMidYMid slice" className="block h-[132px] w-full">
        {/* Flugbahn und Papierflieger */}
        <path d="M-10 96C40 60 70 112 104 84" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" opacity="0.9" />
        <path d="M204 60c26-34 60-30 80-54" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" opacity="0.9" />
        <path d="M262 4l42 6-24 30-4-16z" fill={ink} />
        <path d="M276 24l28-14" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        {/* Umschlag mit Brief */}
        <rect x="106" y="52" width="96" height="66" rx="8" fill={ink} />
        <g transform="rotate(-6 154 56)">
          <rect x="120" y="22" width="68" height="64" rx="6" fill="#fff" />
          <text x="154" y="62" textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="30" fill={ink}>
            %
          </text>
        </g>
        <path d="M106 74l48 30 48-30v36a8 8 0 01-8 8h-80a8 8 0 01-8-8z" fill={ink} />
        <path d="M107 75l47 29 47-29" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
        {/* Funken */}
        <g stroke="#fff" strokeWidth="3" strokeLinecap="round">
          <path d="M60 30v14M53 37h14" />
          <path d="M236 92v10M231 97h10" />
          <path d="M84 110v8M80 114h8" />
        </g>
        <circle cx="226" cy="40" r="3" fill="#fff" />
        <circle cx="36" cy="64" r="2.5" fill="#fff" />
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
