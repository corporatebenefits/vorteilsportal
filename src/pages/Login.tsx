import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Checkbox,
  Icon,
  IconButton,
  Input,
  CompanyLogo,
  LoginForm,
  SectionHeader,
  TrustBar,
  PasswordField,
  type LoginFormStatus,
} from '@cb/ui';
import { GlobalDialogs } from '../components/GlobalDialogs';
import stageImage from '../assets/hero/buehne-start.jpg';
import { ResponsiveDialog } from '../components/ResponsiveDialog';
import { findPortal, footerLegal, loginBenefits, partnerBrands, portals, unternehmen, welcome } from '../data/portal';
import { paths } from '../lib/paths';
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
          placeholder="z. B. name@firma.de"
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
          placeholder="z. B. name@firma.de"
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
 * Login | Vorteilsportal, zweigeteilt: links auf der Bühne Willkommen, Login-Karte
 * (`text-field/form/login`, Zustände leer/Fehler/Erfolg) und Registrierung; rechts auf heller Fläche
 * die Vorteilskommunikation (`TrustBar`) und die Markenwand. Unter 760 stehen die Hälften
 * untereinander, Login zuerst.
 */
export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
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
    ? 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@firma.de.'
    : 'Bitte geben Sie Ihr Passwort ein.';

  const enter = (address: string, firstName?: string, lastName?: string) => {
    const name = firstName ? { firstName, lastName: lastName ?? '' } : nameFromEmail(address);
    login({ email: address, portalId: portal.id, ...name });
    navigate(state.from && state.from !== paths.login ? state.from : paths.home, { replace: true });
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-bg-canvas sm:grid-cols-2">
      {/* Zweispaltig ab 760 px (Tablet quer und Desktop), darunter gestapelt. Am Desktop passt alles in einen Viewport. */}
      {/* Links – Bühne (Regelwerk §3.0d): Willkommen, Login und Registrierung. */}
      <main
        id="main"
        className="relative flex flex-col bg-gradient-hero bg-cover bg-center text-text-inverse"
        style={{ backgroundImage: `url(${stageImage}), var(--cdx-gradient-hero)` }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-stage-scrim" />
        <div className="relative mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-space-24 px-space-24 py-space-32 sm:justify-center sm:gap-space-12 sm:py-space-16">
          <div className="flex items-center justify-between gap-space-16">
            {/* Unternehmens-Logo (`company-logo`) des Portals. */}
            <CompanyLogo
              height={40}
              alt={unternehmen.name}
              // Das Artwork füllt die Pille ganz aus – wie im Figma-Knoten (6:1, ohne Innenabstand).
              className="!px-space-0 [&_img]:!py-space-0"
              {...(unternehmen.logo ? { src: unternehmen.logo } : {})}
            />
            <IconButton
              variant="glass"
              theme="dark"
              size="md"
              label="Hilfe & FAQ"
              icon={<Icon name="questionmark" size="md" />}
              onClick={() => openDialog('faq')}
            />
          </div>

          <div className="flex flex-col gap-space-4">
            <h1 className="cdx-type-heading-h2 text-text-inverse">{welcome.title}</h1>
            <p className="cdx-type-body-medium text-text-inverse">
              Ihr Vorteilsportal von {unternehmen.name}
              <br />
              {unternehmen.initiative}
            </p>
          </div>

          <section aria-labelledby="login-titel" className="flex flex-col gap-space-4">
            <h2 id="login-titel" className="sr-only">
              Login
            </h2>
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
              emailPlaceholder="z. B. name@firma.de"
              submitLabel="Anmelden"
              onSubmit={() => {
                setSubmitted(true);
                if (emailValid && password) enter(email);
              }}
              // Kompakter als der Standard (Abstand 16 → 8), damit die linke Hälfte weniger Höhe braucht.
              className="!gap-space-8 bg-bg-surface text-text-primary"
            />
            <Button variant="tertiary" theme="dark" size="sm" className="self-center underline underline-offset-4" onClick={() => setForgotOpen(true)}>
              Haben Sie Ihr Passwort vergessen?
            </Button>
          </section>

          {/* Registrierung: eine Frage, ein Knopf. */}
          <section aria-labelledby="registrierung-titel" className="flex flex-col gap-space-4 border-0 border-t border-solid border-glass-white-30 pt-space-16">
            <h2 id="registrierung-titel" className="cdx-type-heading-h3 text-text-inverse">
              Noch kein Account?
            </h2>
            <p className="cdx-type-body-small text-text-inverse">
              Beim ersten Besuch ist eine einmalige Registrierung erforderlich – sie dauert nur eine Minute.
            </p>
            <Button
              variant="primary"
              theme="dark"
              size="lg"
              className="mt-space-4 w-full"
              iconRight={<Icon name="arrow-right" size="md" />}
              onClick={() => setRegisterOpen(true)}
            >
              Hier registrieren
            </Button>
          </section>
        </div>
      </main>

      {/* Rechts – helle Fläche: Vorteilskommunikation und Marken. */}
      <aside aria-label="Ihre Vorteile" className="flex flex-col bg-bg-surface">
        <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-space-32 px-space-24 py-space-32 sm:justify-center sm:py-space-24 lg:px-space-48">
          <section aria-labelledby="vorteile-titel" className="flex flex-col">
            <SectionHeader as="h2" id="vorteile-titel" title={loginBenefits.title} lead={loginBenefits.lead} />
            <TrustBar
              light
              className="mx-0 sm:grid-cols-1"
              items={loginBenefits.items.map((item) => ({ ...item, icon: (
                  // Aufzählungszeichen „+" als Schriftzeichen (heading/h2); im Icon-Set von @cb/ui gibt es kein Plus.
                  <span className="cdx-type-heading-h2 text-text-primary">+</span>
                ),
              }))}
            />
          </section>

          <section aria-labelledby="marken-titel" className="flex flex-col">
            <SectionHeader as="h2" id="marken-titel" title={welcome.brandsTitle} />
            <ul className="grid grid-cols-2 gap-space-12 sm:grid-cols-3 xl:grid-cols-5">
              {partnerBrands.map((brand) => (
                <li
                  key={brand.name}
                  className="flex h-space-64 items-center justify-center p-space-8"
                >
                  <img src={brand.logo} alt={brand.name} className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-x-space-16 gap-y-space-8 border-0 border-t border-solid border-divider-default pt-space-16 cdx-type-body-small text-text-secondary">
            <span>{footerLegal.copyright}</span>
            <ul className="flex flex-wrap gap-x-space-16 gap-y-space-8">
              {footerLegal.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noreferrer" className="text-text-primary underline decoration-dashed underline-offset-4 hover:decoration-solid">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </footer>
        </div>
      </aside>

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
    </div>
  );
}
