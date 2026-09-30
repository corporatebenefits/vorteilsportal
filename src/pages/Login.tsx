import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Checkbox,
  CompanyLogoPlaceholder,
  Icon,
  IconButton,
  Input,
  Link,
  Logo,
  LoginForm,
  PasswordField,
  type LoginFormStatus,
} from '@cb/ui';
import { GlobalDialogs } from '../components/GlobalDialogs';
import { ResponsiveDialog } from '../components/ResponsiveDialog';
import { company, findPortal, partnerBrands, portals, welcome } from '../data/portal';
import { paths } from '../lib/paths';
import { useIsDesktop } from '../lib/useMediaQuery';
import { nameFromEmail, useAuth } from '../state/auth';
import { useDialogs } from '../state/dialogs';
import { useToast } from '../state/toast';

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

interface LocationState {
  from?: string;
  portalId?: string;
}

function ForgotPasswordDialog({ open, onClose, initialEmail }: { open: boolean; onClose: () => void; initialEmail: string }) {
  const toast = useToast();
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string | undefined>();

  const submit = () => {
    if (!EMAIL_PATTERN.test(email)) {
      setError('Bitte geben Sie die E-Mail-Adresse ein, mit der Sie registriert sind.');
      return;
    }
    toast({
      variant: 'info',
      title: 'Prototyp',
      description: 'Im fertigen Portal erhalten Sie jetzt eine E-Mail mit einem Link zum Zurücksetzen Ihres Passworts.',
    });
    onClose();
  };

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Passwort vergessen?"
      description="Geben Sie Ihre E-Mail-Adresse ein. Wir schicken Ihnen einen Link, mit dem Sie ein neues Passwort festlegen."
      sheetHeight="m"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Abbrechen
          </Button>
          <Button onClick={submit}>Link anfordern</Button>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Input
          id="forgot-email"
          type="email"
          label="E-Mail-Adresse"
          icon="mail"
          autoComplete="email"
          placeholder="z. B. name@yourcompany.de"
          value={email}
          error={error}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(undefined);
          }}
        />
      </form>
    </ResponsiveDialog>
  );
}

function RegisterDialog({ open, onClose, onRegistered }: { open: boolean; onClose: () => void; onRegistered: (email: string, firstName: string, lastName: string) => void }) {
  const [values, setValues] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [accepted, setAccepted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const errors = {
    firstName: values.firstName.trim() ? undefined : 'Bitte geben Sie Ihren Vornamen ein.',
    lastName: values.lastName.trim() ? undefined : 'Bitte geben Sie Ihren Nachnamen ein.',
    email: EMAIL_PATTERN.test(values.email) ? undefined : 'Bitte geben Sie Ihre dienstliche E-Mail-Adresse ein.',
    password: values.password.length >= 8 ? undefined : 'Das Passwort braucht mindestens 8 Zeichen.',
  };
  const valid = Object.values(errors).every((error) => !error) && accepted;

  const set = (key: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const submit = () => {
    setSubmitted(true);
    if (valid) onRegistered(values.email, values.firstName.trim(), values.lastName.trim());
  };

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Jetzt registrieren"
      description="Beim ersten Besuch ist eine Registrierung erforderlich. Ihre Daten werden nur für die Darstellung des Portals verwendet."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Abbrechen
          </Button>
          <Button onClick={submit}>Registrieren</Button>
        </>
      }
    >
      <form
        noValidate
        className="flex flex-col gap-space-12"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="grid grid-cols-1 gap-space-12 sm:grid-cols-2">
          <Input id="register-first" label="Vorname" autoComplete="given-name" value={values.firstName} onChange={set('firstName')} error={submitted ? errors.firstName : undefined} />
          <Input id="register-last" label="Nachname" autoComplete="family-name" value={values.lastName} onChange={set('lastName')} error={submitted ? errors.lastName : undefined} />
        </div>
        <Input
          id="register-email"
          type="email"
          label="Dienstliche E-Mail-Adresse"
          icon="mail"
          autoComplete="email"
          placeholder="z. B. name@yourcompany.de"
          value={values.email}
          onChange={set('email')}
          error={submitted ? errors.email : undefined}
        />
        <PasswordField
          id="register-password"
          autoComplete="new-password"
          value={values.password}
          onChange={set('password')}
          error={submitted ? errors.password : undefined}
        />
        <Checkbox
          id="register-terms"
          label="Ich akzeptiere die Nutzungsbedingungen und habe die Datenschutzhinweise gelesen."
          checked={accepted}
          onCheckedChange={(checked) => setAccepted(checked === true)}
        />
        {submitted && !accepted ? (
          <p role="alert" className="cdx-type-body-small text-status-error-400">
            Bitte bestätigen Sie die Nutzungsbedingungen.
          </p>
        ) : null}
      </form>
    </ResponsiveDialog>
  );
}

/**
 * Login | Vorteilsportal. Grundlage: Figma „Login | Vorteilsportal" (Desktop, Altstand mit
 * Begrüßung und Markenwand) und „Login1.00–1.02" der App (Marken-Verlauf, Login-Karte
 * `text-field/form/login`, Zustände leer/Fehler/Erfolg) — zusammengeführt im CDX-Look.
 */
export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const isDesktop = useIsDesktop();
  const { login } = useAuth();
  const { openDialog } = useDialogs();
  const state = (location.state as LocationState | null) ?? {};
  const portal = findPortal(state.portalId) ?? portals[0]!;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  const emailValid = EMAIL_PATTERN.test(email);
  const status: LoginFormStatus = submitted && (!emailValid || !password) ? 'error' : emailValid ? 'success' : 'idle';
  const errorMessage = !emailValid
    ? 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@yourcompany.de.'
    : 'Bitte geben Sie Ihr Passwort ein.';

  const enter = (address: string, firstName?: string, lastName?: string) => {
    const name = firstName ? { firstName, lastName: lastName ?? '' } : nameFromEmail(address);
    login({ email: address, portalId: portal.id, ...name });
    toast({ variant: 'success', description: `Willkommen im Vorteilsportal, ${name.firstName}!` });
    navigate(state.from && state.from !== paths.login ? state.from : paths.home, { replace: true });
  };

  const brandHeading = (
    <div className="flex flex-col gap-space-16">
      <CompanyLogoPlaceholder height={40} label={company.name} className="self-start" />
      <h1 className="font-headline text-type-heading-h2 text-text-inverse sm:text-type-heading-h1">
        Ihr Vorteilsportal für <span className="underline">{portal.name}</span>
      </h1>
      <p className="cdx-type-body-medium text-text-inverse">{company.initiative}</p>
    </div>
  );

  const form = (
    <div className="flex flex-col gap-space-16">
      <LoginForm
        email={email}
        password={password}
        onEmailChange={(value) => {
          setEmail(value);
          setSubmitted(false);
        }}
        onPasswordChange={(value) => {
          setPassword(value);
          setSubmitted(false);
        }}
        status={status}
        errorMessage={errorMessage}
        emailPlaceholder="z. B. name@yourcompany.de"
        submitLabel="Anmelden"
        onSubmit={() => {
          setSubmitted(true);
          if (emailValid && password) enter(email);
        }}
        className="bg-bg-surface"
      />
      <div className="flex justify-center">
        <Link asChild variant="inverted" size="sm">
          <button type="button" onClick={() => setForgotOpen(true)} className="cursor-pointer border-0 bg-transparent p-space-0">
            Haben Sie Ihr Passwort vergessen?
          </button>
        </Link>
      </div>
      <Button variant="glassDark" className="w-full" onClick={() => setRegisterOpen(true)}>
        Kein Account? Jetzt registrieren!
      </Button>
      <p className="rounded-16 bg-surface-glass-dark px-space-16 py-space-12 cdx-type-body-small text-text-inverse">
        <strong>Prototyp:</strong> Melden Sie sich mit einer beliebigen E-Mail-Adresse und einem
        beliebigen Passwort an. Es werden keine Daten übertragen.
      </p>
    </div>
  );

  const welcomeSection = (
    <div className="flex flex-col gap-space-32">
      <section aria-labelledby="willkommen" className="flex flex-col gap-space-12">
        <h2 id="willkommen" className="cdx-type-heading-h2 text-text-primary">
          {welcome.title}
        </h2>
        <p className="cdx-type-body-large-strong text-text-primary">{welcome.lead}</p>
        {welcome.paragraphs.map((paragraph) => (
          <p key={paragraph} className="cdx-type-body-medium text-text-secondary">
            {paragraph}
          </p>
        ))}
        <div className="pt-space-8">
          <Button variant="secondary" iconRight={<Icon name="arrow-right" size="md" />} onClick={() => setRegisterOpen(true)}>
            Jetzt neu registrieren
          </Button>
        </div>
      </section>
      <section aria-labelledby="marken" className="flex flex-col gap-space-16">
        <h2 id="marken" className="cdx-type-heading-h4 text-text-primary">
          {welcome.brandsTitle}
        </h2>
        <ul className="grid grid-cols-2 gap-space-12 sm:grid-cols-5">
          {partnerBrands.map((brand) => (
            <li
              key={brand.name}
              className="flex h-space-72 items-center justify-center rounded-16 border border-border-subtle bg-bg-surface p-space-8"
            >
              <img src={brand.logo} alt={brand.name} className="max-h-full max-w-full object-contain" />
            </li>
          ))}
        </ul>
      </section>
      <footer className="flex flex-col gap-space-12 border-t border-divider-default pt-space-24 cdx-type-body-small text-text-secondary sm:flex-row sm:items-center sm:justify-between">
        <span>© 2026 corporate benefits GmbH</span>
        <span className="flex flex-wrap gap-x-space-16 gap-y-space-8">
          {['Impressum', 'Datenschutz', 'Nutzungsbedingungen', 'Barrierefreiheit'].map((label) => (
            <button
              key={label}
              type="button"
              className="cursor-pointer border-0 bg-transparent p-space-0 text-text-secondary hover:text-text-primary hover:underline"
              onClick={() => toast({ variant: 'info', description: `„${label}“ ist im Prototyp nicht enthalten.` })}
            >
              {label}
            </button>
          ))}
        </span>
      </footer>
    </div>
  );

  const cornerTab = (
    <div className="absolute right-space-0 top-space-0 z-10 flex h-[56px] items-center gap-space-8 rounded-bl-32 bg-neutral-900 px-space-16">
      <IconButton
        variant="glassDark"
        label="Hilfe & FAQ"
        icon={<Icon name="questionmark" size="md" />}
        onClick={() => openDialog('faq')}
      />
      <Logo design="light" height={32} />
    </div>
  );

  return (
    <main className="min-h-screen bg-bg-canvas">
      {isDesktop ? (
        <div className="relative grid min-h-screen grid-cols-2">
          <section aria-label="Anmeldung" className="flex items-center justify-center bg-gradient-brand px-space-64 py-space-96">
            <div className="flex w-full max-w-[420px] flex-col gap-space-32">
              {brandHeading}
              {form}
            </div>
          </section>
          <div className="relative flex items-center justify-center px-space-64 py-space-96">
            {cornerTab}
            <div className="w-full max-w-[560px]">{welcomeSection}</div>
          </div>
        </div>
      ) : (
        <>
          <section aria-label="Anmeldung" className="flex flex-col gap-space-32 bg-gradient-brand px-space-16 pb-space-40 pt-[calc(env(safe-area-inset-top,0px)+var(--cdx-space-16))]">
            <div className="flex items-center justify-between">
              <IconButton
                variant="glassDark"
                label="Anderes Vorteilsportal wählen"
                icon={<Icon name="arrow-left" size="md" />}
                onClick={() => navigate(paths.portal)}
              />
              <IconButton
                variant="glassDark"
                label="Hilfe & FAQ"
                icon={<Icon name="questionmark" size="md" />}
                onClick={() => openDialog('faq')}
              />
            </div>
            {brandHeading}
            {form}
          </section>
          <div className="px-space-16 py-space-40">{welcomeSection}</div>
        </>
      )}

      <ForgotPasswordDialog key={`forgot-${forgotOpen}`} open={forgotOpen} onClose={() => setForgotOpen(false)} initialEmail={email} />
      <RegisterDialog
        key={`register-${registerOpen}`}
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onRegistered={(address, firstName, lastName) => {
          setRegisterOpen(false);
          enter(address, firstName, lastName);
        }}
      />
      <GlobalDialogs />
    </main>
  );
}
