import { useState } from 'react';
import { Button, Icon } from '@cb/ui';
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
    <section aria-labelledby="newsletter-titel" className="flex flex-col gap-space-12 rounded-16 bg-brand-light-sky-100 p-space-16">
      <span className="flex h-space-40 w-space-40 items-center justify-center rounded-pill bg-bg-surface text-text-primary">
        <Icon name={subscribed ? 'checkmark' : 'mail'} size="md" />
      </span>
      <div className="flex flex-col gap-space-4">
        <p id="newsletter-titel" className="m-0 cdx-type-heading-h3 text-text-primary">
          {subscribed ? 'Sie sind dabei' : 'Keine Vorteile mehr verpassen'}
        </p>
        <p className="m-0 cdx-type-body-medium text-text-primary" role="status">
          {subscribed
            ? `Der Newsletter geht${user?.email ? ` an ${user.email}` : ' an Ihre E-Mail-Adresse'}. Sie können ihn jederzeit abbestellen.`
            : 'Neue Angebote, Premium-Deals und Specials einmal pro Woche direkt in Ihr Postfach.'}
        </p>
      </div>
      <Button variant={subscribed ? 'secondary' : 'primary'} size="md" className="w-full justify-center" aria-pressed={subscribed} onClick={toggle}>
        {subscribed ? 'Newsletter abbestellen' : 'Newsletter abonnieren'}
      </Button>
    </section>
  );
}
