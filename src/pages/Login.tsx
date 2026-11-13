import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Checkbox,
  Icon,
  IconButton,
  Input,
  LoginForm,
  Logo,
  PasswordField,
  type LoginFormStatus,
} from '@cb/ui';
import { GlobalDialogs } from '../components/GlobalDialogs';
import stageImage from '../assets/hero/buehne-start.jpg';
import { ResponsiveDialog } from '../components/ResponsiveDialog';
import { company, findPortal, footerLegal, portals } from '../data/portal';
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
 * Login | Vorteilsportal nach der Figma-Vorlage „Login1.00–1.02": eine Spalte auf der Bühne – Hilfe
 * oben rechts, Logo, „Ihr Vorteilsportal für …", Login-Karte (`text-field/form/login`, Zustände
 * leer/Fehler/Erfolg), „Passwort vergessen?" und unten „Kein Account? Jetzt registrieren!". Mobil
 * füllt die Spalte die Höhe, ab 760 steht sie mittig.
 */
export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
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
    toast({ variant: 'success', description: `Willkommen im Vorteilsportal, ${name.firstName}!` });
    navigate(state.from && state.from !== paths.login ? state.from : paths.home, { replace: true });
  };

  return (
    // Bühne (Regelwerk §3.0d): CI-Bühnenbild `cover` über `gradient/hero`, darüber `gradient/stage-scrim`.
    <div
      className="relative flex min-h-screen flex-col bg-gradient-hero bg-cover bg-center text-text-inverse"
      style={{ backgroundImage: `url(${stageImage}), var(--cdx-gradient-hero)` }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-stage-scrim" />

      <main id="main" className="relative mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-space-32 px-space-24 pb-space-32 pt-space-24 sm:justify-center">
        <div className="flex justify-end">
          <IconButton
            variant="glass"
            theme="dark"
            size="md"
            label="Hilfe & FAQ"
            icon={<Icon name="questionmark" size="md" />}
            onClick={() => openDialog('faq')}
          />
        </div>

        <div className="flex flex-col items-start gap-space-12">
          <Logo design="light" height={40} />
          <h1 className="font-headline text-type-heading-h1 text-text-inverse [overflow-wrap:anywhere]">
            Ihr Vorteilsportal für <span className="underline underline-offset-4">{company.name}</span>
          </h1>
          <p className="cdx-type-body-large text-text-inverse">{company.portalTitle} – Mitarbeiterangebote von corporate benefits</p>
        </div>

        <div className="flex flex-col gap-space-24">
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
            className="bg-bg-surface text-text-primary"
          />
          <Button variant="tertiary" theme="dark" size="sm" className="self-center underline underline-offset-4" onClick={() => setForgotOpen(true)}>
            Haben Sie Ihr Passwort vergessen?
          </Button>
        </div>

        <div className="mt-auto flex flex-col gap-space-16 sm:mt-space-16">
          <Button variant="secondary" theme="dark" size="xl" className="w-full" onClick={() => setRegisterOpen(true)}>
            Kein Account? Jetzt registrieren!
          </Button>
          <p className="text-center cdx-type-body-small text-text-inverse">
            Vorschau: Die Anmeldung akzeptiert jede E-Mail-Adresse und jedes Passwort. Es werden keine Daten übertragen.
          </p>
          <ul className="flex flex-wrap justify-center gap-x-space-16 gap-y-space-8 cdx-type-body-small">
            {footerLegal.links.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noreferrer" className="text-text-inverse underline decoration-dashed underline-offset-4 hover:decoration-solid">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </main>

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
