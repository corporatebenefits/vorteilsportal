import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Divider, Icon, Select, Switch } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { company, findPortal } from '../data/portal';
import { paths } from '../lib/paths';
import { readJson, writeJson } from '../lib/storage';
import { useAuth } from '../state/auth';
import { usePortalState } from '../state/portal';
import { useToast } from '../state/toast';

/** Profil (Header-Button „Profil"): Konto, Benachrichtigungen, Portal wechseln, Abmelden. */
export function Profil() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, logout } = useAuth();
  const { premiumReminder, setPremiumReminder } = usePortalState();
  const [newsletter, setNewsletter] = useState(() => readJson('newsletter', true));
  const portal = findPortal(user?.portalId);
  const initials = `${user?.firstName.charAt(0) ?? ''}${user?.lastName.charAt(0) ?? ''}`.toUpperCase() || 'CB';

  return (
    <PageContainer className="pt-space-24 lg:pt-space-32">
      <div className="mx-auto flex max-w-[736px] flex-col gap-space-32">
        <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">Mein Profil</h1>

        <section
          aria-label="Konto"
          className="flex flex-col gap-space-16 rounded-24 border border-border-subtle bg-bg-surface p-space-24 sm:flex-row sm:items-center"
        >
          <span
            aria-hidden="true"
            className="grid h-space-64 w-space-64 shrink-0 place-items-center rounded-pill bg-brand-light-sky-200 cdx-type-heading-h3 text-text-primary"
          >
            {initials}
          </span>
          <div className="flex min-w-0 flex-col gap-space-4">
            <p className="cdx-type-heading-h3 text-text-primary">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="truncate cdx-type-body-medium text-text-secondary">{user?.email}</p>
            <p className="cdx-type-body-small text-text-secondary">
              Vorteilsportal {portal?.name ?? company.name}
              {portal ? ` · ${portal.host}` : ''}
            </p>
          </div>
        </section>

        <section aria-labelledby="benachrichtigungen" className="flex flex-col gap-space-16">
          <h2 id="benachrichtigungen" className="cdx-type-heading-h3 text-text-primary">
            Benachrichtigungen
          </h2>
          <div className="flex flex-col rounded-24 border border-border-subtle bg-bg-surface p-space-24">
            <Switch
              id="profil-newsletter"
              label="E-Mail bei neuen Angeboten"
              checked={newsletter}
              onCheckedChange={(checked) => {
                setNewsletter(checked);
                writeJson('newsletter', checked);
              }}
            />
            <Divider spacing={16} />
            <Switch
              id="profil-premium"
              label="Erinnerung an den nächsten Premium Deal"
              checked={premiumReminder}
              onCheckedChange={setPremiumReminder}
            />
          </div>
        </section>

        <section aria-labelledby="einstellungen" className="flex flex-col gap-space-16">
          <h2 id="einstellungen" className="cdx-type-heading-h3 text-text-primary">
            Einstellungen
          </h2>
          <div className="flex flex-col gap-space-16 rounded-24 border border-border-subtle bg-bg-surface p-space-24">
            <Select
              label="Sprache"
              value="de"
              options={[
                { value: 'de', label: 'Deutsch' },
                { value: 'en', label: 'English' },
              ]}
              onValueChange={(value) => {
                if (value === 'en') toast({ variant: 'info', description: 'Die englische Fassung ist im Prototyp nicht enthalten.' });
              }}
            />
            <div className="flex flex-col gap-space-8 sm:flex-row">
              <Button variant="secondary" iconRight={<Icon name="password" size="md" />} onClick={() => toast({ variant: 'info', description: 'Passwort ändern ist im Prototyp nicht enthalten.' })}>
                Passwort ändern
              </Button>
              <Button variant="secondary" iconRight={<Icon name="arrow-right" size="md" />} onClick={() => navigate(paths.portal)}>
                Vorteilsportal wechseln
              </Button>
            </div>
          </div>
        </section>

        <div>
          <Button
            variant="secondary-ghost"
            size="lg"
            onClick={() => {
              logout();
              navigate(paths.login, { replace: true });
            }}
          >
            Abmelden
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
