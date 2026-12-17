import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import qrcode from "qrcode-generator";
import { Button, Divider, DragSheet, Icon, Switch } from "@cb/ui";
import { ResponsiveDialog } from "../components/ResponsiveDialog";
import { company, findPortal } from "../data/portal";
import { paths } from "../lib/paths";
import { useIsDesktop } from "../lib/useMediaQuery";
import { Logo } from "@cb/ui";
import { ProductLogo } from "./KategorieMenue";
import { readJson, writeJson } from "../lib/storage";
import { useAuth } from "../state/auth";
import { usePortalState } from "../state/portal";

/** QR-Code als SVG (Fehlerkorrektur M). Die Module sind ein Pfad in `currentColor`. */
function QrCode({
  value,
  size,
  label,
}: {
  value: string;
  size: number;
  label: string;
}) {
  const { count, path } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const modules = qr.getModuleCount();
    let d = "";
    for (let row = 0; row < modules; row += 1) {
      for (let col = 0; col < modules; col += 1) {
        if (qr.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
      }
    }
    return { count: modules, path: d };
  }, [value]);
  // Ruhezone von vier Modulen rundum (QR-Standard), weiße Fläche für den Kontrast.
  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`-4 -4 ${count + 8} ${count + 8}`}
      shapeRendering="crispEdges"
      className="shrink-0 rounded-8 bg-neutral-0 text-neutral-900"
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}

const rowClass =
  "flex min-h-space-48 w-full cursor-pointer items-center gap-space-12 rounded-8 border-0 bg-transparent px-space-8 py-space-8 text-left cdx-type-body-medium text-text-primary hover:bg-bg-hover";

/**
 * Nutzer-Dropdown am Profil-Knopf der Kopfzeile (statt einer eigenen Profilseite): Name, „Persönliche
 * Daten", „Benachrichtigungen", der QR-Code des Portals für die App und „Abmelden". Es erscheint beim
 * Überfahren, per Klick oder Tastatur; die beiden Punkte öffnen je einen Dialog (`modal` bzw. mobil
 * `drag-sheet`). Position: unter dem Knopf, rechtsbündig mit ihm.
 */
/** Logo eines weiteren cb-Produkts im Konto-Menü – dasselbe Kurzlogo in derselben Größe (20 hoch) wie die
 * Produkt-Chips in der Navigation des Vorteilsportals. */
function ProduktLogo({ id }: { id: string }) {
  if (id === "vorteilsportal") return <Logo company="benefits" design="dark" height={20} />;
  return <ProductLogo company={id === "mystay" ? "mystay+" : "tickets"} height={20} />;
}

export function UserMenu({
  anchor,
  onClose,
  products,
  onPointerEnter,
  onPointerLeave,
  sheet = false,
  onSheetClose,
}: {
  /** Tablet und Mobile: Konto-Menü als Drag-Sheet offen (vom Portal gesteuert). */
  sheet?: boolean;
  onSheetClose?: () => void;
  /** Rechteck des Profil-Knopfs; `null` = geschlossen. */
  anchor: DOMRect | null;
  onClose: () => void;
  /** Weitere cb-Produkte, die das Menü zusätzlich zeigt (in cb Experiences). */
  products?: { id: string; path: string }[] | undefined;
  onPointerEnter: React.PointerEventHandler<HTMLElement>;
  onPointerLeave: React.PointerEventHandler<HTMLElement>;
}) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { headerDark, setHeaderDark } =
    usePortalState();
  const [newsletter, setNewsletter] = useState(() =>
    readJson("newsletter", true),
  );
  const [personalisiert, setPersonalisiert] = useState(() =>
    readJson("personalisiert", false),
  );
  const [dialog, setDialog] = useState<"daten" | "benachrichtigungen" | null>(
    null,
  );
  const portal = findPortal(user?.portalId);
  const host = portal?.host ?? "ihre.mitarbeiterangebote.de";
  const name = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ")
    : "";

  useEffect(() => {
    if (!anchor) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [anchor, onClose]);

  const isDesktop = useIsDesktop();
  const closeAll = () => {
    onClose();
    onSheetClose?.();
  };
  const logoutNow = () => {
    closeAll();
    logout();
    navigate(paths.login, { replace: true });
  };

  const openDialog = (next: "daten" | "benachrichtigungen") => {
    closeAll();
    setDialog(next);
  };

  return (
    <>
      {!isDesktop ? (
        // Tablet und Mobile: Das Konto-Menü erscheint als Drag-Sheet von unten über die ganze Breite.
        <DragSheet
          open={sheet}
          onOpenChange={(next) => (next ? undefined : onSheetClose?.())}
          title={name}
          description={user?.email}
          height="m"
        >
          <div
            data-user-menu
            className="flex flex-col gap-space-12 [&>div:first-child]:hidden"
          >
            <div className="flex flex-col gap-space-4 px-space-8">
              <p className="cdx-type-heading-h3 text-text-primary">{name}</p>
              <p className="truncate cdx-type-body-small text-text-secondary">
                {user?.email}
              </p>
            </div>
                        {(
              <ul className="m-0 flex list-none flex-col p-0">
                <li>
                  <button
                    type="button"
                    className={rowClass}
                    onClick={() => openDialog("daten")}
                  >
                    <Icon name="user" size="md" />
                    Persönliche Daten
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={rowClass}
                    onClick={() => openDialog("benachrichtigungen")}
                  >
                    <Icon name="notification" size="md" />
                    Benachrichtigungen
                  </button>
                </li>
                {/* Dritter Punkt in derselben Zeilenform (Icon, Text, gleiche Höhe und Hover): Die ganze Zeile schaltet das
                Dark Design für das ganze Portal; rechts zeigt der Schalter den Stand. */}
                <li>
                  <label
                    htmlFor="konto-navigation-dunkel"
                    className={`${rowClass} justify-between`}
                  >
                    <span className="flex items-center gap-space-12">
                      <Icon name="nights" size="md" />
                      Dark Design
                    </span>
                    {/* Eingeschaltet ist die Bahn in @cb/ui beige (`bg/surface-v2` = gold-beige/100); hier hellblau wie ihr Hover (`styles.css`). */}
                    <Switch
                      id="konto-navigation-dunkel"
                      aria-label="Dark Design"
                      checked={headerDark}
                      onCheckedChange={setHeaderDark}
                    />
                  </label>
                </li>
              </ul>
            )}
            {products && products.length > 0 ? (
              // cb Experiences: zusätzlich die weiteren cb-Produkte mit ihren Logos wie im Vorteilsportal – ein Klick wechselt das Produkt.
              // Ohne Kasten: durch eine Linie von Kante zu Kante abgesetzt, die Zeilen wie die Menüpunkte darüber – so ist
              // der Hover (graue Fläche über die ganze Zeile) auf weißem Grund klar zu sehen.
              <nav
                aria-label="cb-Produkte"
                className="flex flex-col gap-space-4"
              >
                <div
                  role="separator"
                  className="-mx-space-16 mb-space-8 h-px bg-divider-default"
                />
                <p className="m-0 px-space-8 cdx-type-meta-strong text-text-secondary">
                  Weitere Produkte
                </p>
                <ul className="m-0 flex list-none flex-col p-0">
                  {products.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => {
                          // mystay+ ist (noch) ohne Funktion.
                          if (product.id === 'mystay') return;
                          closeAll();
                          navigate(product.path);
                        }}
                        className={`${rowClass} group h-space-44 justify-between`}
                      >
                        <ProduktLogo id={product.id} />
                        <Icon
                          name="arrow-right"
                          size="sm"
                          className="shrink-0 text-text-secondary group-hover:text-text-primary"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
              {(
              <div className="flex items-center gap-space-12 rounded-16 bg-bg-canvas p-space-12">
                <QrCode
                  value={`https://${host}`}
                  size={96}
                  label={`QR-Code für ${host}`}
                />
                <div className="flex min-w-0 flex-col gap-space-4">
                  <p className="cdx-type-heading-h4 text-text-primary">
                    Ihr Portal in der App
                  </p>
                  <p className="cdx-type-body-small text-text-secondary">
                    Scannen Sie den Code mit Ihrer corporate benefits App und
                    gelangen Sie direkt zu Ihrem Vorteilsportal.
                  </p>
                </div>
              </div>
            )}
            <div role="separator" className="h-px bg-divider-default" />
            <button
              type="button"
              className="flex h-space-48 w-full cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent cdx-type-label-button-m text-action-tertiary-text hover:bg-bg-hover active:bg-bg-hover"
              onClick={logoutNow}
            >
              Abmelden
            </button>
          </div>
        </DragSheet>
      ) : null}
      {anchor && isDesktop ? (
        <div
          role="dialog"
          aria-label="Mein Konto"
          data-user-menu
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          className="fixed z-overlay flex w-[320px] max-w-[calc(100vw-32px)] flex-col gap-space-12 rounded-24 border border-border-subtle bg-bg-surface p-space-16 shadow-elevation-overlay"
          style={{
            top: anchor.bottom + 8,
            right: Math.max(16, window.innerWidth - anchor.right),
          }}
        >
          <div className="flex flex-col gap-space-4 px-space-8">
            <p className="cdx-type-heading-h3 text-text-primary">{name}</p>
            <p className="truncate cdx-type-body-small text-text-secondary">
              {user?.email}
            </p>
          </div>
                    {(
            <ul className="m-0 flex list-none flex-col p-0">
              <li>
                <button
                  type="button"
                  className={rowClass}
                  onClick={() => openDialog("daten")}
                >
                  <Icon name="user" size="md" />
                  Persönliche Daten
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={rowClass}
                  onClick={() => openDialog("benachrichtigungen")}
                >
                  <Icon name="notification" size="md" />
                  Benachrichtigungen
                </button>
              </li>
              {/* Dritter Punkt in derselben Zeilenform (Icon, Text, gleiche Höhe und Hover): Die ganze Zeile schaltet das
                Dark Design für das ganze Portal; rechts zeigt der Schalter den Stand. */}
              <li>
                <label
                  htmlFor="konto-navigation-dunkel"
                  className={`${rowClass} justify-between`}
                >
                  <span className="flex items-center gap-space-12">
                    <Icon name="nights" size="md" />
                    Dark Design
                  </span>
                  {/* Eingeschaltet ist die Bahn in @cb/ui beige (`bg/surface-v2` = gold-beige/100); hier hellblau wie ihr Hover (`styles.css`). */}
                  <Switch
                    id="konto-navigation-dunkel"
                    aria-label="Dark Design"
                    checked={headerDark}
                    onCheckedChange={setHeaderDark}
                  />
                </label>
              </li>
            </ul>
          )}
          {products && products.length > 0 ? (
            // cb Experiences: zusätzlich die weiteren cb-Produkte mit ihren Logos wie im Vorteilsportal – ein Klick wechselt das Produkt.
            // Ohne Kasten: durch eine Linie von Kante zu Kante abgesetzt, die Zeilen wie die Menüpunkte darüber – so ist
            // der Hover (graue Fläche über die ganze Zeile) auf weißem Grund klar zu sehen.
            <nav aria-label="cb-Produkte" className="flex flex-col gap-space-4">
              <div
                role="separator"
                className="-mx-space-16 mb-space-8 h-px bg-divider-default"
              />
              <p className="m-0 px-space-8 cdx-type-meta-strong text-text-secondary">
                Weitere Produkte
              </p>
              <ul className="m-0 flex list-none flex-col p-0">
                {products.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => {
                        // mystay+ ist (noch) ohne Funktion.
                        if (product.id === 'mystay') return;
                        closeAll();
                        navigate(product.path);
                      }}
                      className={`${rowClass} group h-space-44 justify-between`}
                    >
                      <ProduktLogo id={product.id} />
                      <Icon
                        name="arrow-right"
                        size="sm"
                        className="shrink-0 text-text-secondary group-hover:text-text-primary"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
            {(
            <div className="flex items-center gap-space-12 rounded-16 bg-bg-canvas p-space-12">
              <QrCode
                value={`https://${host}`}
                size={96}
                label={`QR-Code für ${host}`}
              />
              <div className="flex min-w-0 flex-col gap-space-4">
                <p className="cdx-type-heading-h4 text-text-primary">
                  Ihr Portal in der App
                </p>
                <p className="cdx-type-body-small text-text-secondary">
                  Scannen Sie den Code mit Ihrer corporate benefits App und
                  gelangen Sie direkt zu Ihrem Vorteilsportal.
                </p>
              </div>
            </div>
          )}
          {/* Die Trennlinie läuft ohne Innenabstand von Kante zu Kante des Menüs. */}
          <div
            role="separator"
            className="-mx-space-16 h-px bg-divider-default"
          />
          {/* „Abmelden" füllt die ganze Fläche unter der Trennlinie – ohne Innenabstand bis zur Linie und zu den Rändern
              des Menüs; beim Überfahren färbt sich diese Fläche wie beim Tertiary-Button. */}
          <button
            type="button"
            className="-mx-space-16 -mb-space-16 -mt-space-12 flex h-space-48 w-[calc(100%+32px)] cursor-pointer items-center justify-center rounded-b-[23px] border-0 bg-transparent cdx-type-label-button-m text-action-tertiary-text hover:bg-bg-hover active:bg-bg-hover"
            onClick={logoutNow}
          >
            Abmelden
          </button>
        </div>
      ) : null}

      <ResponsiveDialog
        open={dialog === "daten"}
        onOpenChange={(next) => !next && setDialog(null)}
        title="Persönliche Daten"
        sheetHeight="m"
        footer={<Button onClick={() => setDialog(null)}>Schließen</Button>}
      >
        <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-space-16 gap-y-space-8 cdx-type-body-medium">
          <dt className="text-text-secondary">Name</dt>
          <dd className="m-0 text-text-primary">{name}</dd>
          <dt className="text-text-secondary">E-Mail-Adresse</dt>
          <dd className="m-0 truncate text-text-primary">{user?.email}</dd>
          <dt className="text-text-secondary">Vorteilsportal</dt>
          <dd className="m-0 text-text-primary">
            {portal?.name ?? company.name}
          </dd>
          <dt className="text-text-secondary">Adresse</dt>
          <dd className="m-0 text-text-primary">{host}</dd>
        </dl>
      </ResponsiveDialog>

      <ResponsiveDialog
        open={dialog === "benachrichtigungen"}
        onOpenChange={(next) => !next && setDialog(null)}
        title="Benachrichtigungen"
        sheetHeight="m"
        footer={<Button onClick={() => setDialog(null)}>Fertig</Button>}
      >
        {/* Zwei Einwilligungen untereinander: links Titel und Erklärung, rechts der Schalter (wie „Dark Design“ im Menü). */}
        <div className="flex flex-col">
          {[
            {
              id: "konto-newsletter",
              titel: "Monatlicher Newsletter",
              text: "Einmal im Monat die besten Angebote und Neuigkeiten aus Ihrem Vorteilsportal per E-Mail.",
              an: newsletter,
              setzen: (checked: boolean) => {
                setNewsletter(checked);
                writeJson("newsletter", checked);
              },
            },
            {
              id: "konto-personalisiert",
              titel: "Personalisierte Nachrichten",
              text: "Angebote und Hinweise, die zu Ihrem Nutzerverhalten im Portal passen.",
              an: personalisiert,
              setzen: (checked: boolean) => {
                setPersonalisiert(checked);
                writeJson("personalisiert", checked);
              },
            },
          ].map((eintrag, index) => (
            <div key={eintrag.id}>
              {index > 0 ? <Divider spacing={16} /> : null}
              <label htmlFor={eintrag.id} className="flex cursor-pointer items-start justify-between gap-space-16">
                <span className="flex min-w-0 flex-col gap-space-4">
                  <span className="cdx-type-heading-h4 text-text-primary">{eintrag.titel}</span>
                  <span className="cdx-type-body-small text-text-secondary">{eintrag.text}</span>
                </span>
                <Switch id={eintrag.id} aria-label={eintrag.titel} checked={eintrag.an} onCheckedChange={eintrag.setzen} className="shrink-0" />
              </label>
            </div>
          ))}
        </div>
      </ResponsiveDialog>
    </>
  );
}
