import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Checkbox,
  Icon,
  Input,
  Logo,
  CompanyLogo,
  LoginForm,
  TrustBar,
  PasswordField,
  type LoginFormStatus,
} from '@cb/ui';
import { GlobalDialogs } from '../components/GlobalDialogs';
import stageImage from '../assets/hero/buehne-start.jpg';
import { ResponsiveDialog } from '../components/ResponsiveDialog';
import { findPortal, footerLegal, loginBenefits, partnerBrands, portals, unternehmen } from '../data/portal';
import { useLanguage } from '../lib/language';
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

/** Texte des Login-Screens je Sprache. Die Dialoge (Passwort vergessen, Registrierung) und das Portal sind deutsch. */
const LANGUAGE_NAMES = { de: 'Deutsch', en: 'English' } as const;

const TEXTS = {
  de: {
    portalPrefix: 'Ihr Vorteilsportal für',
    initiative: 'Eine Initiative Ihres Konzernbetriebsrates',
    email: 'E-Mail-Adresse',
    emailPlaceholder: 'z. B. name@firma.de',
    password: 'Passwort',
    submit: 'Anmelden',
    forgot: 'Haben Sie Ihr Passwort vergessen?',
    help: 'Hilfe & FAQ',
    noAccount: 'Noch kein Account?',
    registerHint: 'Beim ersten Besuch ist eine einmalige Registrierung erforderlich – sie dauert nur eine Minute.',
    register: 'Hier registrieren',
    benefitsTitle: 'Ihre Vorteile mit corporate benefits',
    benefits: [
      { title: 'Exklusive Rabatte bei über 1.500 Marken', text: 'Mode, Technik, Reisen, Tickets – zu Konditionen, die es im Handel nicht gibt.' },
      { title: 'Für Sie kostenlos', text: 'Keine Gebühren, keine Verpflichtungen – eine Zusatzleistung Ihres Arbeitgebers.' },
      { title: 'Laufend neue Angebote', text: 'Jede Woche neue Angebote, Specials und Aktionen.' },
    ],
    brandsTitle: 'Diese und viele weitere Marken',
    legal: ['Kontakt', 'Impressum', 'Datenschutz', 'Barrierefreiheit'],
    language: 'Sprache',
  },
  en: {
    portalPrefix: 'Your benefits portal for',
    initiative: 'An initiative of your Group Works Council',
    email: 'Email address',
    emailPlaceholder: 'e.g. name@company.com',
    password: 'Password',
    submit: 'Sign in',
    forgot: 'Forgot your password?',
    help: 'Help & FAQ',
    noAccount: 'No account yet?',
    registerHint: 'Your first visit requires a one-time registration – it only takes a minute.',
    register: 'Register here',
    benefitsTitle: 'Your benefits with corporate benefits',
    benefits: [
      { title: 'Exclusive discounts from 1,500+ brands', text: 'Fashion, tech, travel, tickets – at conditions not available in retail.' },
      { title: 'Free for you', text: 'No fees, no obligations – an additional benefit from your employer.' },
      { title: 'New offers all the time', text: 'New offers, specials and campaigns every week.' },
    ],
    brandsTitle: 'These and many more brands',
    legal: ['Contact', 'Legal notice', 'Privacy', 'Accessibility'],
    language: 'Language',
  },
} as const;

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

  const [language, setLanguage] = useLanguage();
  const t = TEXTS[language];
  // Mobile Sprachauswahl: Dropdown, schließt bei Klick daneben und mit Escape.
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!languageMenuOpen) return undefined;
    const onPointer = (event: PointerEvent) => {
      if (!languageMenuRef.current?.contains(event.target as Node)) setLanguageMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLanguageMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [languageMenuOpen]);
  // Hilfe & FAQ: Secondary-Button mit Icon und Text, oben rechts links neben der Sprachwahl.
  const helpButton = (theme: 'light' | 'dark') => (
    <Button
      variant="secondary"
      // Größe M (40 hoch) – so hoch wie der Sprachwechsel daneben.
      size="md"
      theme={theme}
      aria-label={t.help}
      title={t.help}
      className="!w-[40px] shrink-0 !px-space-0"
      onClick={() => openDialog('faq')}
    >
      {/* Nur das Fragezeichen – ohne zweiten Kreis im runden Knopf. */}
      <span aria-hidden="true" className="cdx-type-heading-h3">?</span>
    </Button>
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [entering, setEntering] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  const emailValid = EMAIL_PATTERN.test(email);
  const status: LoginFormStatus = submitted && (!emailValid || !password) ? 'error' : emailValid ? 'success' : 'idle';
  const errorMessage = !emailValid
    ? 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@firma.de.'
    : 'Bitte geben Sie Ihr Passwort ein.';

  const enter = (address: string, firstName?: string, lastName?: string) => {
    const name = firstName ? { firstName, lastName: lastName ?? '' } : nameFromEmail(address);
    const finish = () => {
      login({ email: address, portalId: portal.id, ...name });
      navigate(state.from && state.from !== paths.login ? state.from : paths.home, { replace: true });
    };
    // Nach dem Absenden läuft kurz die Ladeanimation (cb-Logo × Unternehmenslogo), dann öffnet das Portal.
    // In Tests ohne Wartezeit; bei reduzierter Bewegung steht das Lockup ruhig und nur kurz.
    if (import.meta.env.MODE === 'test') {
      finish();
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setEntering(true);
    window.setTimeout(finish, reduced ? 700 : 1900);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-bg-canvas sm:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
      {entering && (
        <div
          role="status"
          aria-live="polite"
          aria-label={language === 'de' ? 'Sie werden angemeldet …' : 'Signing you in …'}
          className="cb-login-loader fixed inset-0 z-[1000] flex items-center justify-center bg-gradient-hero bg-cover bg-center px-space-24 text-text-inverse"
          // Gleiches CI-Hintergrundbild wie die Bühne des Login-Screens, mit demselben Scrim darüber.
          style={{ backgroundImage: `url(${stageImage}), var(--cdx-gradient-hero)` }}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-stage-scrim" />
          <div className="relative flex max-w-full flex-col items-center justify-center gap-space-16 sm:flex-row sm:gap-space-20">
            <span className="cb-login-loader-item" style={{ animationDelay: '150ms' }}>
              <Logo design="light" height={40} />
            </span>
            <span aria-hidden="true" className="cb-login-loader-item cb-login-loader-x" style={{ animationDelay: '550ms' }}>
              ×
            </span>
            <span className="cb-login-loader-item" style={{ animationDelay: '850ms' }}>
              <CompanyLogo
                height={40}
                alt={unternehmen.name}
                className="!bg-transparent !px-space-0 [&_img]:rounded-36 [&_img]:!py-space-0"
                {...(unternehmen.logo ? { src: unternehmen.logo } : {})}
              />
            </span>
          </div>
        </div>
      )}
      {/* Zweispaltig ab 760 px (Tablet quer und Desktop), darunter gestapelt. Am Desktop passt alles in einen Viewport;
          mobil ist Platz – dort stehen die Elemente der Bühne mit größeren Abständen. */}
      {/* Rechts (ab 760 px) – Bühne (Regelwerk §3.0d): Willkommen, Login und Registrierung. Mobil steht sie oben. */}
      <main
        id="main"
        className="relative flex flex-col bg-gradient-hero bg-cover bg-center text-text-inverse sm:order-2"
        style={{ backgroundImage: `url(${stageImage}), var(--cdx-gradient-hero)` }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-stage-scrim" />
        {/* In allen Ansichten sitzen Hilfe & FAQ (nur Fragezeichen) und die Sprachauswahl (Kürzel mit Dropdown) rechts oben
            auf der Bühne; mobil mit gleichem Abstand nach oben wie nach rechts. */}
        <div className="absolute right-space-16 top-space-16 z-20 flex items-center gap-space-8 sm:right-space-24 lg:right-space-48">
          {helpButton('dark')}
          <div ref={languageMenuRef} className="relative">
            <Button
              variant="secondary"
              size="md"
              theme="dark"
              className="shrink-0 !gap-space-4 !pl-space-16 !pr-space-12"
              aria-haspopup="menu"
              aria-expanded={languageMenuOpen}
              aria-label={`${t.language}: ${LANGUAGE_NAMES[language]}`}
              onClick={() => setLanguageMenuOpen((open) => !open)}
            >
              {language.toUpperCase()}
              <Icon name={languageMenuOpen ? 'chevron-up' : 'chevron-down'} size="sm" />
            </Button>
            {languageMenuOpen && (
              <div
                role="menu"
                aria-label={t.language}
                className="cb-light absolute right-space-0 top-[48px] min-w-[168px] rounded-16 bg-bg-surface p-space-8 text-text-primary shadow-[0_16px_40px_-8px_rgba(0,0,0,0.45)]"
              >
                {(['de', 'en'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={language === code}
                    className={`flex w-full cursor-pointer items-center justify-between gap-space-12 rounded-8 border-0 px-space-12 py-space-12 text-left cdx-type-label-button-m text-text-primary ${language === code ? 'bg-neutral-100' : 'bg-transparent'}`}
                    onClick={() => {
                      setLanguage(code);
                      setLanguageMenuOpen(false);
                    }}
                  >
                    <span>{LANGUAGE_NAMES[code]}</span>
                    <span className="text-text-secondary">{code.toUpperCase()}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="relative mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-space-40 px-space-24 pb-space-64 pt-[88px] sm:justify-start sm:gap-space-12 sm:pb-space-16 sm:pt-[104px]">
          <div className="flex items-center justify-between gap-space-16">
            {/* Unternehmens-Logo (`company-logo`) des Portals. */}
            <CompanyLogo
              height={40}
              alt={unternehmen.name}
              // Das Artwork füllt die Pille ganz aus – wie im Figma-Knoten (6:1, ohne Innenabstand). Ohne weiße Fläche
              // dahinter: Sie schimmerte an den runden Ecken als heller Rand durch.
              className="!bg-transparent !px-space-0 [&_img]:rounded-36 [&_img]:!py-space-0"
              {...(unternehmen.logo ? { src: unternehmen.logo } : {})}
            />
          </div>

          <div className="flex flex-col gap-space-4">
            {/* Headline mit unterstrichenem Unternehmensnamen, darunter die Initiative als Subline. */}
            <h1 className="cdx-type-heading-h2 text-text-inverse">
              {t.portalPrefix} <span className="underline decoration-2 underline-offset-4">{unternehmen.name}</span>
            </h1>
            <p className="cdx-type-body-medium text-text-inverse">{t.initiative}</p>
          </div>

          <section aria-labelledby="login-titel" className="flex flex-col gap-space-16 sm:gap-space-12 [&>form]:shadow-[0_20px_44px_-12px_rgba(0,0,0,0.55)]">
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
              emailLabel={t.email}
              passwordLabel={t.password}
              emailPlaceholder={t.emailPlaceholder}
              submitLabel={t.submit}
              onSubmit={() => {
                setSubmitted(true);
                if (emailValid && password) enter(email);
              }}
              // Kompakter als der Standard (Abstand 16 → 8), damit die linke Hälfte weniger Höhe braucht.
              className="bg-bg-surface text-text-primary sm:!gap-space-8"
            />
            <Button variant="tertiary" theme="dark" size="sm" className="mt-space-12 self-center underline underline-offset-4" onClick={() => setForgotOpen(true)}>
              {t.forgot}
            </Button>
          </section>

          {/* Registrierung: eine Frage, ein Knopf. */}
          <section
            aria-labelledby="registrierung-titel"
            className="mt-space-8 flex flex-col gap-space-12 border-0 border-t border-solid border-glass-white-30 pt-space-32 sm:mt-space-16 sm:gap-space-4 sm:pt-space-24"
          >
            <h2 id="registrierung-titel" className="cdx-type-heading-h3 text-text-inverse">
              {t.noAccount}
            </h2>
            <p className="cdx-type-body-small text-text-inverse">
              {t.registerHint}
            </p>
            <Button
              variant="primary"
              theme="dark"
              size="lg"
              className="mt-space-12 w-full sm:mt-space-4"
              iconRight={<Icon name="arrow-right" size="md" />}
              onClick={() => setRegisterOpen(true)}
            >
              {t.register}
            </Button>
          </section>
        </div>
      </main>

      {/* Links (ab 760 px) – helle Fläche: Vorteilskommunikation und Marken. */}
      <aside aria-label={t.benefitsTitle} className="relative flex flex-col overflow-x-clip bg-bg-surface sm:order-1">
        {/* corporate-benefits-Logo links oben in der Ecke (ab 760 px). */}
        <div className="absolute left-space-0 top-space-0 hidden px-space-24 pt-space-16 sm:block lg:px-space-48">
          <Logo design="dark" height={40} />
        </div>
        <div
          className="cb-login-benefits mx-auto flex w-full max-w-[640px] sm:max-w-[548px] flex-1 flex-col gap-space-48 px-space-24 pb-space-32 pt-space-64 sm:justify-center sm:gap-space-48 sm:py-[88px] lg:justify-start lg:gap-[62px] lg:pb-space-32 lg:pt-[156px]"
        >
          <section aria-labelledby="vorteile-titel" className="flex flex-col">
            {/* Überschrift auf Tablet und Mobil in heading/h2, am Desktop in heading/h3; ohne Einleitungstext: höchstens drei Punkte darunter. */}
            <h2 id="vorteile-titel" className="m-0 mb-space-20 cdx-type-heading-h2 text-text-primary lg:[font:var(--cdx-type-heading-h3)]">
              {t.benefitsTitle}
            </h2>
            {/* Nur Tablet und Mobil (unter 1100 px): Marken direkt unter der Überschrift, ohne eigene Headline, als laufende Banderole in einer Reihe: Sie reicht über die ganze Breite der Fläche, läuft links und
                rechts aus dem Bild und bewegt sich endlos. Die zweite Kopie dient nur dem nahtlosen Umlauf. */}
            <div className="cb-brand-marquee relative left-1/2 mb-space-24 w-screen -translate-x-1/2 overflow-hidden lg:hidden">
              <div className="cb-brand-marquee-track flex w-max">
                {[0, 1].map((copy) => (
                  <ul
                    key={copy}
                    aria-hidden={copy === 1 ? true : undefined}
                    aria-label={copy === 0 ? t.brandsTitle : undefined}
                    className="m-0 flex shrink-0 list-none items-center gap-space-40 p-space-0 pr-space-40 lg:gap-space-64 lg:pr-space-64"
                  >
                    {partnerBrands.map((brand) => (
                      <li key={brand.name} className="flex h-[72px] w-[128px] shrink-0 items-center justify-center">
                        <img src={brand.logo} alt={copy === 0 ? brand.name : ''} className="max-h-full max-w-full object-contain" />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
            <TrustBar
              light
              className="mx-0 sm:grid-cols-1"
              items={t.benefits.map((item, index) => ({ id: loginBenefits.items[index]?.id ?? `vorteil-${index}`, ...item, icon: (
                  // Aufzählungszeichen „+" als Schriftzeichen (heading/h2); im Icon-Set von @cb/ui gibt es kein Plus.
                  <span className="cdx-type-heading-h2 text-text-primary">+</span>
                ),
              }))}
            />
          </section>

          {/* Nur Desktop (ab 1100 px): Marken als eigener Bereich mit Überschrift, ruhig in zwei Reihen – ohne Banderole und ohne Animation. */}
          <section aria-labelledby="marken-titel" className="hidden flex-col lg:flex">
            <h2 id="marken-titel" className="m-0 mb-space-20 cdx-type-heading-h3 text-text-primary">
              {t.brandsTitle}
            </h2>
            <ul className="m-0 grid list-none grid-cols-5 gap-x-space-24 gap-y-space-12 p-space-0">
              {partnerBrands.map((brand) => (
                <li key={brand.name} className="flex h-[72px] items-center justify-center">
                  <img src={brand.logo} alt={brand.name} className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          </section>

        </div>
        {/* Rechtliches links unten: zuerst das Copyright, direkt danach die Meta-Links – dezent in Sekundärfarbe und ohne
            Unterstreichung (nur beim Überfahren). In der Vorschau führen die Links bewusst nirgendwohin. */}
        <footer className="flex flex-wrap items-center gap-x-space-16 gap-y-space-8 px-space-24 py-space-16 cdx-type-body-small text-text-secondary lg:px-space-48">
          <span>{footerLegal.copyright}</span>
          <ul className="m-0 flex list-none flex-wrap gap-x-space-16 gap-y-space-8 p-0">
            {footerLegal.links.map((link, index) => (
              <li key={link.label}>
                <button type="button" className="cursor-pointer border-0 bg-transparent p-space-0 text-text-secondary [font:inherit] hover:text-text-primary hover:underline hover:underline-offset-4">
                  {t.legal[index] ?? link.label}
                </button>
              </li>
            ))}
          </ul>
        </footer>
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
