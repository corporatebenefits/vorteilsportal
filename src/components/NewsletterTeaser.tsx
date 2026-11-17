import { useState } from 'react';
import { Button } from '@cb/ui';
import ciBackground from '../assets/hero/buehne-start.jpg';
import { readJson, writeJson } from '../lib/storage';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

/**
 * Newsletter-Teaser in der Sidenav der Startseite (anstelle des Special-Banners): fordert zum Abonnieren auf. Ein Klick
 * auf „Newsletter abonnieren" meldet direkt an (an die E-Mail-Adresse des Kontos); danach zeigt der Teaser die
 * Bestätigung und der Button wechselt zu „Newsletter abbestellen" (Secondary). Der Stand bleibt im Browser gespeichert.
 */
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
  return (
    // Werblicher Teaser auf dem CI-Hintergrundbild: illustratives Brief-Motiv (kein Icon-Button), Headline in Light Sky,
    // weißer Text, Button im dunklen Theme.
    <section aria-labelledby="newsletter-titel" className="relative isolate flex flex-col gap-space-16 overflow-hidden rounded-24 bg-brand-jet-black-300 p-space-20 text-text-inverse">
      <img src={ciBackground} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgba(15,15,20,0.35)]" />
      {/* Illustration, mehrfarbig: Briefumschlag in Weiß, Funken (Plus-Zeichen und Punkt) in Gold (`brand/gold-beige/400`). */}
      <svg aria-hidden="true" width="88" height="72" viewBox="0 0 88 72" fill="none" className="text-neutral-0">
        <rect x="6" y="18" width="62" height="44" rx="8" stroke="currentColor" strokeWidth="3" />
        <path d="M8 24l25.5 19a6 6 0 007 0L66 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 58l19-16M66 58L47 42" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M76 4v12M70 10h12" stroke="var(--cdx-color-brand-gold-beige-400)" strokeWidth="3" strokeLinecap="round" />
        <path d="M82 26v6M79 29h6" stroke="var(--cdx-color-brand-gold-beige-400)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="62" cy="8" r="2" fill="var(--cdx-color-brand-gold-beige-400)" />
      </svg>
      {/* Beide Zustände liegen im selben Rasterfeld übereinander; der nicht aktive ist unsichtbar, hält aber die Höhe.
          So ist der Teaser vor und nach dem Abonnieren gleich hoch und die Seite springt nicht. */}
      <div className="grid">
        {[false, true].map((state) => (
          <div
            key={String(state)}
            {...(state === subscribed ? { role: 'status' as const } : { 'aria-hidden': true })}
            className={`col-start-1 row-start-1 flex flex-col gap-space-8 ${state === subscribed ? '' : 'invisible'}`}
          >
            <p {...(state === subscribed ? { id: 'newsletter-titel' } : {})} className="m-0 cdx-type-heading-h2 text-balance text-brand-light-sky-300">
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
      <Button variant={subscribed ? 'secondary' : 'primary'} theme="dark" size="md" className="w-full justify-center" aria-pressed={subscribed} onClick={toggle}>
        {subscribed ? 'Newsletter abbestellen' : 'Jetzt Newsletter abonnieren'}
      </Button>
    </section>
  );
}
