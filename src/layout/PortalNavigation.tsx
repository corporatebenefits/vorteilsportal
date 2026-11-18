import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from "react-router-dom";
import { usePortalState } from '../state/portal';
import { CompanyLogo, GroupNavigation, Icon, IconButton, type GroupProduct } from '@cb/ui';
import { categories, findCategory, subcategoryProposals, type CategoryId } from '../data/categories';
import { katNavTeasers, offers } from '../data/offers';
import { modeSections } from '../data/mode';
import { ExperienceCityPicker } from "./ExperienceCityPicker";
import { CategoryBar } from "./CategoryBar";
import { UserMenu } from "./UserMenu";
import { productWorlds, searchPlaceholder, unternehmen } from "../data/portal";
import { hashHref, paths } from "../lib/paths";
import { useMediaQuery } from "../lib/useMediaQuery";
import { SearchSuggestions } from "./SearchSuggestions";
import { useAuth } from "../state/auth";
import { useDialogs } from "../state/dialogs";

/** Produkte der Gruppe: das Vorteilsportal zuerst, dann die Produktwelten. */
const PRODUCTS: (GroupProduct & { path: string })[] = [
  {
    id: "vorteilsportal",
    company: "benefits",
    label: "Vorteilsportal",
    description: "Ihr Vorteilsportal für Mitarbeiterangebote von über 1.500 Marken.",
    path: paths.home,
  },
  ...productWorlds.map((world) => ({
    id: world.id,
    company: world.company,
    // In der Navigation steht das Appendix des Produkts (Signet + Name in Markenfarbe).
    label: world.appendix,
    description: world.claim,
    path: paths.world(world.id),
  })),
];

/**
 * Gruppen-Navigation (`group-navigation`, Regelwerk §4.11d) – seit @cb/ui 0.5.0 die eine Navigation für alle
 * Produkte, Desktop und Mobil. Das Portal gehört corporate benefits selbst, deshalb Fokus `cb`
 * (nur das cb-Logo, kein Unternehmens-Logo). Zeile 1: Logo, Suche, Merkliste, Hilfe & Kontakt,
 * Profil mit Namen. Zeile 2: die 13 Kategorien und dahinter die Produktwelten cb-experience,
 * cb-mystay+ und cb-cars. In einer Produktwelt stehen links ihr Lock-up und als Navigationspunkte
 * ihre Kategorien. Die Loginseite hat keine Navigation.
 */
export function PortalNavigation() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openDialog } = useDialogs();
  const { headerDark } = usePortalState();
  const categoryMatch = useMatch("/angebote/:kategorie");
  const worldMatch = useMatch("/welt/:id");
  const [params] = useSearchParams();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  // Schmale Fenster: Unternehmens-Logo in der kleineren festen Größe der Komponente (192×32).
  const compactLogo = useMediaQuery("(max-width: 759px)");

  // Das Logo der Navigation führt zur Startseite. `GroupNavigation` rendert es als Grafik ohne Link,
  // deshalb bekommt es hier Rolle, Fokus und Tastaturbedienung eines Links.
  // Klick und Enter laufen über den Header, weil die Bibliothek das Logo je nach Breite neu rendert
  // (ganzes Logo oder Signet).
  const headerRef = useRef<HTMLElement>(null);
  const LOGO_LABEL = "corporate benefits – zur Startseite";
  const appendixRef = useRef<{ name: string; color: string } | null>(null);
  // Ziel des Logos: im Vorteilsportal die Startseite, in einer Produktwelt die Startseite dieses Produkts.
  const logoTargetRef = useRef<{ path: string; label: string }>({ path: paths.home, label: LOGO_LABEL });
  useEffect(() => {
    // Alle Logos der Kopfzeile (Desktop- und Mobil-Ausführung), nicht die Signets in den Produktlinks.
    const logos =
      headerRef.current?.querySelectorAll<HTMLElement>(
        '[role="img"], [data-home-logo]',
      ) ?? [];
    logos.forEach((logo) => {
      if (logo.closest("a, button")) return;
      logo.dataset.homeLogo = "";
      logo.setAttribute("role", "link");
      logo.setAttribute("tabindex", "0");
      logo.setAttribute("aria-label", logoTargetRef.current.label);
      logo.style.cursor = "pointer";
      // Produktseiten ohne eigenes Logo-Artwork (Experiences, Cars): Zusatz in Produktfarbe unter dem cb-Logo;
      // steht nur das Signet (schmale Breite), rechts daneben.
      const mark = appendixRef.current;
      if (mark && logo.getBoundingClientRect().width > 0) {
        logo.dataset.appendix = mark.name;
        logo.dataset.appendixLayout = logo.getBoundingClientRect().width > 100 ? "below" : "beside";
        logo.style.setProperty("--cb-appendix-color", mark.color);
      } else {
        delete logo.dataset.appendix;
        delete logo.dataset.appendixLayout;
      }
    });
  });
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const go = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Enter") return;
      if ((event.target as Element).closest("[data-home-logo]")) {
        navigate(logoTargetRef.current.path);
        window.scrollTo({ top: 0 });
      }
    };
    header.addEventListener("click", go);
    header.addEventListener("keydown", go);
    return () => {
      header.removeEventListener("click", go);
      header.removeEventListener("keydown", go);
    };
  }, [navigate]);

  // Klappt die Bibliothek ihre Hauptnavigation in den Menü-Knopf (zu schmal oder mobil), übernimmt die
  // Kategorie-Zeile darunter. Gemessen wird, ob die Punktreihe der Bibliothek sichtbar ist.
  const [navCollapsed, setNavCollapsed] = useState(true);
  const [headerHeight, setHeaderHeight] = useState(0);
  // Mobil und Tablet (unter 1000 px): Höhe der ersten Kopfzeile (Logo, Merkliste, Kontakt, Profil). Sie dockt
  // dort nicht an – angedockt bleiben nur Suche und Kategorie-Zeile.
  const [headRow, setHeadRow] = useState(0);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const measure = () => {
      const nav = header.querySelector<HTMLElement>(
        'nav[aria-label="Hauptnavigation"]',
      );
      const visible = Boolean(
        nav &&
        nav.getClientRects().length > 0 &&
        getComputedStyle(nav).visibility === "visible",
      );
      setNavCollapsed(!visible);
      setHeaderHeight(header.getBoundingClientRect().height);
      const mobileRow = header.querySelector<HTMLElement>(":scope > div:nth-of-type(2)");
      const rowHeight = mobileRow?.getBoundingClientRect().height ?? 0;
      setHeadRow(rowHeight);
      document.documentElement.style.setProperty("--cb-head-row", `${rowHeight}px`);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(header);
    const mutation = new MutationObserver(measure);
    mutation.observe(header, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: true,
    });
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, []);

  // Mobil und Tablet: Suche und Kategorie-Zeile blenden beim Herunterscrollen nach oben aus und beim
  // Hochscrollen wieder ein. Am Seitenanfang sind sie immer da; ein offenes Menü bleibt stehen.
  useEffect(() => {
    const root = document.documentElement;
    const compact = window.matchMedia("(max-width: 999px)");
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < 6) return;
      last = y;
      const menuOpen = Boolean(document.querySelector('.cb-category-row [aria-expanded="true"]'));
      if (compact.matches && delta > 0 && y > 160 && !menuOpen) root.setAttribute("data-nav-hidden", "");
      else root.removeAttribute("data-nav-hidden");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      root.removeAttribute("data-nav-hidden");
    };
  }, []);

  // Unter 1000 px zeigt die Bibliothek nur den Burger und legt Merkliste, Kontakt und Profil ins Menü.
  // Ohne Menü stehen die drei als Icon-Buttons rechts in der mobilen Kopfzeile: Sie werden in einen
  // eigenen Knoten gerendert, der an die rechte Gruppe dieser Zeile angehängt ist.
  const [mobileMetaNode, setMobileMetaNode] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const group = headerRef.current?.querySelector<HTMLElement>(':scope > div.md\\:hidden .justify-end');
    if (!group) return;
    const node = document.createElement('span');
    node.className = 'flex items-center gap-space-8';
    group.appendChild(node);
    setMobileMetaNode(node);
    return () => {
      node.remove();
      setMobileMetaNode(null);
    };
  }, []);

  const userName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ")
    : undefined;

  // Nutzer-Dropdown: öffnet beim Überfahren des Profil-Knopfs (Desktop), per Klick oder Tastatur.
  // Die Bibliothek rendert den Knopf selbst – er wird am Namen bzw. an der Beschriftung erkannt.
  const [userAnchor, setUserAnchor] = useState<DOMRect | null>(null);
  const userCloseTimer = useRef<number | undefined>(undefined);
  const keepUserMenu = () => window.clearTimeout(userCloseTimer.current);
  const closeUserMenuSoon = () => {
    keepUserMenu();
    userCloseTimer.current = window.setTimeout(() => setUserAnchor(null), 250);
  };
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const profileButton = (target: EventTarget | null) => {
      const button = (target as Element | null)?.closest?.('button');
      if (!button) return null;
      const label = button.getAttribute('aria-label') ?? '';
      const isProfile = button.hasAttribute('data-user-button') || label.startsWith('Profil') || (userName !== undefined && button.textContent?.trim() === userName);
      return isProfile ? button : null;
    };
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const button = profileButton(event.target);
      if (!button) return;
      window.clearTimeout(userCloseTimer.current);
      setUserAnchor(button.getBoundingClientRect());
    };
    const onOut = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !profileButton(event.target)) return;
      window.clearTimeout(userCloseTimer.current);
      userCloseTimer.current = window.setTimeout(() => setUserAnchor(null), 250);
    };
    const onClick = (event: MouseEvent) => {
      const button = profileButton(event.target);
      if (!button) return;
      window.clearTimeout(userCloseTimer.current);
      // Klick (Touch, Tastatur) schaltet um; mit der Maus ist das Menü durch das Überfahren schon offen.
      setUserAnchor((current) => (current && event.detail === 0 ? null : button.getBoundingClientRect()));
    };
    const onOutside = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.('[data-user-menu]') || profileButton(target)) return;
      setUserAnchor(null);
    };
    header.addEventListener('pointerover', onOver);
    header.addEventListener('pointerout', onOut);
    header.addEventListener('click', onClick);
    document.addEventListener('pointerdown', onOutside);
    return () => {
      header.removeEventListener('pointerover', onOver);
      header.removeEventListener('pointerout', onOut);
      header.removeEventListener('click', onClick);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, [userName]);
  useEffect(() => setUserAnchor(null), [location.pathname, location.search]);

  // Das Vollbildmenü schließt bei jedem Seitenwechsel (Kategorie, Produktwelt, Merkliste, Profil).
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  const products = PRODUCTS.map(({ path, ...product }) => ({
    ...product,
    href: hashHref(path),
    onClick: (event: React.MouseEvent) => {
      event.preventDefault();
      navigate(path);
    },
  }));

  const world = productWorlds.find(
    (entry) => entry.id === worldMatch?.params.id,
  );
  // Experiences und Cars haben im Logo-Set der Bibliothek noch kein Artwork (dort: Tickets, Mitarbeiterautohaus):
  // Die Kopfzeile zeigt dann das cb-Logo, den Zusatz setzt der Logo-Effekt oben.
  const customMark =
    world?.id === "experience"
      ? { name: "Experiences", color: "var(--cb-produkt-tickets)" }
      : world?.id === "cars"
        ? { name: "Cars", color: "var(--cb-produkt-autohaus)" }
        : null;
  appendixRef.current = customMark;
  logoTargetRef.current = world
    ? { path: paths.world(world.id), label: `corporate benefits ${world.label} – zur Startseite von ${world.label}` }
    : { path: paths.home, label: LOGO_LABEL };
  // Experiences: Die Navigation liegt transparent auf dem Bühnenbild (Theme `stage` der Bibliothek), solange die
  // Seite oben steht; beim Scrollen wird sie wieder weiß, damit der Inhalt darunter nicht durchscheint.
  const stagePage = world?.id === "experience";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!stagePage) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [stagePage]);
  // Auf der Angebotsdetailseite und in der Listenansicht einer Themenwelt gibt es keine Bühne – dort bleibt die Navigation weiß.
  const stage = stagePage && !scrolled && !params.get("angebot") && !params.get("thema");
  useEffect(() => {
    if (!stagePage) return;
    document.documentElement.setAttribute("data-experience", "");
    return () => document.documentElement.removeAttribute("data-experience");
  }, [stagePage]);
  // Experiences: statt der Suche zeigt die Kopfzeile die gewählte Stadt (erst nach der Wahl) mit „Stadt ändern".
  const experienceCity = stagePage ? params.get("stadt") : null;
  const [cityTarget, setCityTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!stagePage) return;
    setCityTarget(headerRef.current);
    return () => setCityTarget(null);
  }, [stagePage]);
  const changeCity = (name: string) => navigate(`${paths.world("experience")}?stadt=${encodeURIComponent(name)}`);
  useEffect(() => {
    if (!stage) return;
    document.documentElement.setAttribute("data-stage", "");
    return () => document.documentElement.removeAttribute("data-stage");
  }, [stage]);
  // Persönliche Einstellung „Dunkle Navigation": Kopfzeile und Kategorie-Zeile in Jet Black (Theme `dark` der Bibliothek),
  // Buttons als Glas im dunklen Theme. Auf dem Bühnenbild von Experiences gilt weiter das transparente Theme.
  const navDark = headerDark && !stage;
  const dark = stage || headerDark;
  useEffect(() => {
    if (!navDark) return;
    document.documentElement.setAttribute("data-nav-dark", "");
    return () => document.documentElement.removeAttribute("data-nav-dark");
  }, [navDark]);
  const items = world
    ? world.categories.map((id) => ({
        id,
        label: findCategory(id)?.label ?? id,
        href: hashHref(`${paths.world(world.id)}?kategorie=${id}`),
      }))
    : categories.map((category) => ({
        id: category.id,
        label: category.label,
        href: hashHref(paths.category(category.id)),
      }));
  const activeItemId = world
    ? (params.get("kategorie") ?? undefined)
    : categoryMatch?.params.kategorie;

  const select = (id: string) =>
    navigate(
      world ? `${paths.world(world.id)}?kategorie=${id}` : paths.category(id),
    );
  const scopeOffers = world
    ? offers.filter((offer) =>
        (world.categories as readonly string[]).includes(offer.category),
      )
    : offers;

  return (
    <>
      <GroupNavigation
        ref={headerRef}
        // Kein Menü-Knopf: Kategorien und Produkte stehen in der Kategorie-Zeile darunter, Merkliste, Kontakt
        // und Profil bleiben in der Kopfzeile sichtbar (mobil eigene Icon-Buttons, siehe `mobileMeta`).
        // Zeile 2 der Bibliothek (Textnavigation) ist in jeder Breite ausgeblendet: Kategorien und Produkte
        // stehen immer in der Kategorie-Zeile darunter.
        // Ab 1100 px steht die Suche genau in der Mitte der Content-Breite (nicht nur zwischen Logo und Aktionen);
        // darunter reicht der Platz neben dem Logo dafür nicht.
        className="[&>div:nth-of-type(3)]:hidden [&_button[aria-haspopup=dialog]]:hidden lg:[&>div:first-child>div>div:nth-child(2)>div]:absolute lg:[&>div:first-child>div>div:nth-child(2)>div]:left-1/2 lg:[&>div:first-child>div>div:nth-child(2)>div]:-translate-x-1/2"
        theme={stage ? "stage" : headerDark ? "dark" : "light"}
        products={products}
        activeProductId={customMark ? "vorteilsportal" : (world?.id ?? "vorteilsportal")}
        // Basis-Zeile: cb-Signet und rechts daneben das Logo des Unternehmens (Fokus `company` der Bibliothek).
        focus={customMark ? "cb" : "company"}
        {...(customMark ? { cbLogo: "full" as const } : {})}
        companyLogo={
          // Unverändert so, wie die Komponente `company-logo` angelegt ist: Pille in fester Größe (240×40, schmal
          // 192×32), das Logo darin eingepasst. Als Link zur Startseite – wie das cb-Signet daneben.
          <Link
            to={paths.home}
            aria-label={`${unternehmen.name} – zur Startseite`}
            className="inline-flex rounded-36"
            onClick={() => window.scrollTo({ top: 0 })}
          >
            <CompanyLogo
              height={compactLogo ? 32 : 40}
              alt=""
              // Das Artwork füllt die Pille ganz aus – wie im Figma-Knoten (6:1, ohne Innenabstand). Ohne weiße Fläche
              // dahinter: Sie schimmerte an den runden Ecken als heller Rand durch.
              className="!bg-transparent !px-space-0 [&_img]:rounded-36 [&_img]:!py-space-0"
              {...(unternehmen.logo ? { src: unternehmen.logo } : {})}
            />
          </Link>
        }
        search="text"
        menuOpen={menuOpen}
        onMenuOpenChange={setMenuOpen}
        items={items}
        activeItemId={activeItemId}
        onItemChange={select}
        searchPlaceholder={searchPlaceholder}
        {...(stagePage
          ? {}
          : {
              onSearch: (query: string) => {
                if (query.trim()) navigate(paths.search(query.trim()));
              },
            })}
        actions={[
          {
            id: "hilfe",
            label: "Hilfe & Kontakt",
            icon: <Icon name="headset" size="md" />,
            onClick: () => {
              setMenuOpen(false);
              openDialog("faq");
            },
          },
        ]}
        onBookmarkClick={() => navigate(paths.bookmarks)}
        onProfileClick={() => undefined}
        userName={userName}
      />
      {/* cb Experiences: Die Zeile mit Kategorien und Produkten ist vorerst ausgeblendet. */}
      {navCollapsed && !stagePage ? (
        <CategoryBar
          items={items.map((item) => ({
            id: item.id,
            label: item.label,
            count: scopeOffers.filter((offer) => offer.category === item.id).length,
            // Beliebte Marken: die beliebtesten Angebote der Kategorie, als Namensliste.
            top: scopeOffers
              .filter((offer) => offer.category === item.id)
              .sort((a, b) => b.popularity - a.popularity)
              .slice(0, 8)
              .map((offer) => ({
                id: offer.id,
                label: offer.brand,
                onSelect: () => navigate(paths.offer(offer.id)),
              })),
            teasers: katNavTeasers(item.id).map((offer) => ({
              id: offer.id,
              image: offer.image!,
              alt: `${offer.brand}: ${offer.discountText}`,
              onSelect: () => navigate(paths.offer(offer.id)),
            })),
            // Mode ist wie im Portal gegliedert: Die Abschnitte der Listenansicht sind die Unterkategorien.
            sub:
              item.id === 'mode' && !world
                ? modeSections.map((section, index) => ({
                    label: section.title,
                    onSelect: () => navigate(paths.category('mode'), { state: { section: index } }),
                  }))
                : (subcategoryProposals[item.id as CategoryId] ?? []).map((label) => ({ label, onSelect: () => select(item.id) })),
          }))}
          activeId={activeItemId}
          allLabel={world ? `Alle Angebote in ${world.label}` : "Alle Angebote"}
          allCount={scopeOffers.length}
          onSelect={select}
          onSelectAll={() => navigate(world ? paths.world(world.id) : paths.offers)}
          stickyTop={headerHeight - headRow}
          products={PRODUCTS.filter((product) => product.id !== (world?.id ?? 'vorteilsportal')).map((product) => ({
            id: product.id,
            company: product.company,
            label: product.label ?? product.id,
            description: product.description ?? '',
            onSelect: () => navigate(product.path),
          }))}
        />
      ) : null}
      {/* Die Stadt-Anzeige steht nur, solange die Seite ganz oben ist; beim Scrollen (angedockte Kopfzeile) entfällt sie. */}
      {experienceCity && cityTarget && !scrolled
        ? createPortal(
            // `span` statt `div`: Die Kopfzeile blendet ihre Zeilen über die Position der `div`-Kinder aus.
            <>
              <span className="absolute left-1/2 top-[10px] hidden w-[240px] -translate-x-1/2 sm:block md:top-[16px] md:w-[320px]">
                <ExperienceCityPicker city={experienceCity} stage={dark} onChange={changeCity} />
              </span>
              {/* Ab Tablet (760) steht die Stadt-Anzeige mittig in der ersten Zeile der Kopfzeile. Nur auf dem Smartphone liegt sie direkt unter der Kopfzeile auf dem Bühnenbild (nicht in der Kopfzeile):
                  So ändert sich die Höhe der Kopfzeile beim Scrollen nicht und die Seite springt nicht. */}
              <span className="absolute inset-x-space-0 top-full block px-space-16 pt-space-4 sm:hidden">
                <ExperienceCityPicker city={experienceCity} stage={dark} onChange={changeCity} />
              </span>
            </>,
            cityTarget,
          )
        : null}
      {mobileMetaNode
        ? createPortal(
            <>
              <IconButton
                variant={dark ? "glass" : "secondary"}
                {...(dark ? { theme: "dark" as const } : {})}
                size="md"
                label="Merkliste"
                icon={<Icon name="bookmark/outline" size="md" />}
                onClick={() => navigate(paths.bookmarks)}
              />
              <IconButton
                variant={dark ? "glass" : "secondary"}
                {...(dark ? { theme: "dark" as const } : {})}
                size="md"
                label="Hilfe & Kontakt"
                icon={<Icon name="headset" size="md" />}
                onClick={() => openDialog('faq')}
              />
              <IconButton
                variant={dark ? "glass" : "secondary"}
                {...(dark ? { theme: "dark" as const } : {})}
                size="md"
                label={userName ? `Profil – ${userName}` : 'Profil'}
                icon={<Icon name="user" size="md" />}
                data-user-button=""
              />
            </>,
            mobileMetaNode
          )
        : null}
      <SearchSuggestions headerRef={headerRef} />
      <UserMenu anchor={userAnchor} onClose={() => setUserAnchor(null)} products={stagePage ? PRODUCTS.filter((product) => product.id !== "experience").map(({ id, path }) => ({ id, path })) : undefined} onPointerEnter={keepUserMenu} onPointerLeave={closeUserMenuSoon} />
    </>
  );
}
