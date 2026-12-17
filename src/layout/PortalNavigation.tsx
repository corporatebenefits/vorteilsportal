import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useMatch, useNavigate, useSearchParams } from "react-router-dom";
import { usePortalState } from '../state/portal';
import { Button, CompanyLogo, GroupNavigation, Icon, Logo, type GroupProduct } from '@cb/ui';
import { categories, findCategory, popularBrands, subcategoryProposals, type CategoryId } from '../data/categories';
import { katNavTeasers, offers } from '../data/offers';
import { katnavBanner } from '@katnav-banner';
import { modeSections } from '../data/mode';
import { ExperienceCityPicker } from "./ExperienceCityPicker";
import { UserMenu } from "./UserMenu";
import { KategorieMenue, PRODUCT_LOGOS, ProductLogo } from "./KategorieMenue";
import { productWorlds, searchPlaceholder, unternehmen } from "../data/portal";
import { hashHref, paths } from "../lib/paths";
import type { CategoryHit } from "../lib/searchSuggest";
import { SearchPanel } from "./SearchPanel";
import { useAuth } from "../state/auth";
import { useDialogs } from "../state/dialogs";
import { useIsDesktop } from "../lib/useMediaQuery";

/** Produktfarben der Produkt-Chips in der Kategorie-Zeile (Artwork-Werte der Produkt-Logos). */
const PRODUCT_COLORS: Record<string, string | undefined> = {
  experience: "var(--cb-produkt-tickets)",
  mystay: "var(--cb-produkt-mystay)",
};

/**
 * Anordnungsregel des Mega-Menüs: alle Unterkategorien des Portals (bis 17, bei Bedarf in zwei Spalten) und höchstens 8 beliebte Marken je Kategorie – so bleibt
 * es bei drei Spalten nebeneinander (Unterkategorien · Beliebte Marken · Angebote des Monats). Mindestens 5 Marken
 * sollen es sein; Kategorien mit weniger Angeboten zeigen die vorhandenen.
 */
const MAX_SUBCATEGORIES = 17;
const MAX_BRANDS = 8;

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
    color: PRODUCT_COLORS[world.id],
    path: paths.world(world.id),
  })),
];

/**
 * Gruppen-Navigation (`group-navigation`) aus @cb/ui 0.7: Kopfzeile (Logos, Suche mittig, Merkliste, Hilfe & Kontakt,
 * Profil) und darunter die Kategorie-Navigation der Bibliothek (Chips, Produkt-Chips, Flyout, Mega-Menü, mobil das
 * Vollbild-Menü). Alles läuft über Props der Bibliothek; das Portal liefert Daten, Ziele und das Konto-Menü.
 * cb Experiences zeigt die Kopfzeile ohne Kategorie-Zeile, auf dem Bühnenbild im Theme `stage`.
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
  const headerRef = useRef<HTMLElement>(null);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  // Tablet und Mobile (unter 1100): Das Konto-Menü (Drag-Sheet) öffnet nur per Tippen, Klick oder Tastatur – nicht beim
  // Überfahren. Dafür zählt eine Öffnung nur kurz nach einer Eingabe (pointerdown/keydown).
  const isDesktop = useIsDesktop();
  const lastInput = useRef(0);
  useEffect(() => {
    // Nur ein Tippen, das auf dem Konto-Knopf selbst beginnt, zählt: Das × der Kategorieansicht liegt mobil genau über dem
    // Knopf – nach dem Schließen darf der nachlaufende Hover-/Klick-Impuls das Konto-Menü nicht öffnen.
    const markPointer = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      lastInput.current = target?.closest('[data-profile-trigger]') ? Date.now() : 0;
    };
    const markKey = () => (lastInput.current = Date.now());
    document.addEventListener('pointerdown', markPointer, true);
    document.addEventListener('keydown', markKey, true);
    return () => {
      document.removeEventListener('pointerdown', markPointer, true);
      document.removeEventListener('keydown', markKey, true);
    };
  }, []);
  // Das Drag-Sheet steuert das Portal selbst (nicht über den Menü-Zustand der Bibliothek, die beim Fokuswechsel ins
  // Sheet schließen würde). Nach dem Schließen kehrt der Fokus auf den Knopf zurück – das öffnet nicht erneut.
  const [profileSheet, setProfileSheet] = useState(false);
  const sheetClosedAt = useRef(0);
  const onProfileOpenChange = (next: boolean) => {
    if (isDesktop) {
      setProfileOpen(next);
      return;
    }
    setProfileOpen(false);
    if (next && Date.now() - lastInput.current < 600 && Date.now() - sheetClosedAt.current > 400) setProfileSheet(true);
  };
  const closeProfileSheet = () => {
    sheetClosedAt.current = Date.now();
    setProfileSheet(false);
  };
  const [query, setQuery] = useState("");

  const userName = user ? [user.firstName, user.lastName].filter(Boolean).join(" ") : undefined;

  // Konto-Menü und Suchbegriff schließen bzw. leeren sich bei jedem Seitenwechsel.
  useEffect(() => {
    setProfileOpen(false);
    setQuery("");
  }, [location.pathname, location.search]);

  const world = productWorlds.find((entry) => entry.id === worldMatch?.params.id);
  // Experiences zeigt – wie mystay+ – das Logo seines Produkts (cb tickets) in der Kopfzeile. Die frühere Variante
  // (cb-Logo mit Zusatz „Experiences“ in Produktfarbe) ist abgeschaltet.
  const customMark = null as { label: string; color: string } | null;
  const logoTarget = world
    ? { path: paths.world(world.id), label: `corporate benefits ${world.label} – zur Startseite von ${world.label}` }
    : { path: paths.home, label: "corporate benefits – zur Startseite" };

  const products = PRODUCTS.map(({ path, ...product }) => ({
    ...product,
    // Das aktive Produkt ohne eigenes Artwork steht als cb-Logo mit Zusatz in der Kopfzeile.
    ...(customMark && product.id === world?.id ? { company: "benefits" as const } : {}),
    // mystay+ steht in der Navigation, ist aber (noch) ohne Funktion.
    ...(product.id === "mystay" ? {} : { href: hashHref(path) }),
    onClick: (event: React.MouseEvent) => {
      event.preventDefault();
      if (product.id === "mystay") return;
      navigate(path);
    },
  }));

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
  const dark = stage || headerDark;
  // Dark Design: schaltet das ganze Portal um – der dunkle Modus der Bibliothek (`data-cdx-mode="dark"`) am
  // Wurzelelement (nicht `data-theme`: Das setzt in der Live-Vorschau der Host selbst). Die Navigation steht auf jeder
  // Seite nach der Anmeldung; der Login bleibt in seiner eigenen Gestaltung. cb Experiences hat ein eigenes Design mit
  // dunkler Bühne und kein Konto-Menü mit Schalter – dort bleibt es beim Stand der Produktwelt.
  const darkDesign = headerDark && world?.id !== "experience";
  useEffect(() => {
    const root = document.documentElement;
    if (!darkDesign) return;
    root.setAttribute("data-cdx-mode", "dark");
    return () => root.removeAttribute("data-cdx-mode");
  }, [darkDesign]);

  const select = (id: string) => navigate(world ? `${paths.world(world.id)}?kategorie=${id}` : paths.category(id));
  const activeItemId = world ? (params.get("kategorie") ?? undefined) : categoryMatch?.params.kategorie;
  const scopeOffers = world
    ? offers.filter((offer) => (world.categories as readonly string[]).includes(offer.category))
    : offers;
  const categoryIds: readonly string[] = world ? world.categories : categories.map((category) => category.id);
  const categoryItems = categoryIds.map((id) => ({
    id,
    label: findCategory(id)?.label ?? id,
    // Mode ist wie im Portal gegliedert: Die Abschnitte der Listenansicht sind die Unterkategorien.
    subcategories:
      id === "mode" && !world
        ? modeSections
            .map((section, index) => ({
              label: section.title,
              onSelect: () => navigate(paths.category("mode"), { state: { section: index } }),
            }))
            // „Angebot des Monats" und „Aktionen der Woche" sind Aktionsflächen der Listenansicht, keine Unterkategorien.
            .filter((entry) => !["Angebot des Monats", "Aktionen der Woche"].includes(entry.label))
            .slice(0, MAX_SUBCATEGORIES)
        : (subcategoryProposals[id as CategoryId] ?? [])
            .slice(0, MAX_SUBCATEGORIES)
            .map((label) => ({ label, onSelect: () => select(id) })),
    // Beliebte Marken: wie im Portal (`popularBrands`); Einträge mit Angebot führen dorthin, die übrigen auf die Kategorie.
    // Ohne Vorgabe (Auto, Finanzen, Produktwelten) die beliebtesten Angebote der Kategorie.
    brands: !world && popularBrands[id as CategoryId]
      ? popularBrands[id as CategoryId]!.slice(0, MAX_BRANDS).map((brand) => ({
          id: brand.offerId ?? `${id}-${brand.label}`,
          label: brand.label,
          onSelect: () => (brand.offerId ? navigate(paths.offer(brand.offerId)) : select(id)),
        }))
      : scopeOffers
      .filter((offer) => offer.category === id)
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, MAX_BRANDS)
      .map((offer) => ({ id: offer.id, label: offer.brand, onSelect: () => navigate(paths.offer(offer.id)) })),
    // Testumgebung: Banner des Auftraggebers ersetzen die Banner der Angebote (nur in der Produktwelt „Vorteilsportal“).
    teasers: !world && katnavBanner[id]
      ? katnavBanner[id]!.map((banner) => ({
          id: banner.id,
          imageSrc: banner.image,
          imageAlt: banner.alt,
          onSelect: () => (banner.offerId ? navigate(paths.offer(banner.offerId)) : select(id)),
        }))
      : katNavTeasers(id).map((offer) => ({
      id: offer.id,
      imageSrc: offer.image!,
      imageAlt: `${offer.brand}: ${offer.discountText}`,
      onSelect: () => navigate(paths.offer(offer.id)),
    })),
  }));

  // Suchvorschläge: eigene, größere Box (`SearchPanel`) – Top-Treffer, ähnliche Angebote und Begriffe, Kategorien.
  const [headerEl, setHeaderEl] = useState<HTMLElement | null>(null);
  useEffect(() => setHeaderEl(headerRef.current), [stagePage]);
  const [searchOpen, setSearchOpen] = useState(false);
  const goCategory = (hit: CategoryHit) => {
    if (hit.section !== undefined && !world) navigate(paths.category("mode"), { state: { section: hit.section } });
    else select(hit.categoryId);
  };

  // Maße der angedockten Kopfzeile für die Seiten (Sprungmarken, Seitenleiste) und der Zustand „ausgeblendet".
  const setHidden = (hidden: boolean) => {
    if (hidden) document.documentElement.setAttribute("data-nav-hidden", "");
    else document.documentElement.removeAttribute("data-nav-hidden");
  };
  useEffect(() => () => setHidden(false), []);

  // Tablet und kleiner (unter 1000): Die Kategorie-Zeile entfällt (per Stylesheet ausgeblendet); dafür steht links neben
  // der Suche der Knopf „Alle Kategorien" (Secondary, Burger-Icon). Er öffnet das Kategorie-Menü des Portals (`KategorieMenue`).
  // Der Knopf hängt in der Suchzeile der Kopfzeile.
  const [searchRow, setSearchRow] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (stagePage) {
      setSearchRow(null);
      return;
    }
    const find = () =>
      setSearchRow(headerRef.current?.querySelector<HTMLElement>(':scope > div.md\\:hidden.rounded-b-\\[40px\\] > div') ?? null);
    find();
    // Die Bibliothek baut die Kopfzeile beim Themenwechsel ggf. neu auf.
    const observer = new MutationObserver(find);
    if (headerRef.current) observer.observe(headerRef.current, { childList: true });
    return () => observer.disconnect();
  }, [stagePage]);
  useEffect(() => {
    if (!searchRow) return;
    searchRow.classList.add('cb-search-row');
    return () => searchRow.classList.remove('cb-search-row');
  }, [searchRow]);
  // Ist beim Scrollen nur noch die Suchzeile zu sehen (die Logo-Zeile ist herausgeschoben), bekommt sie oben so viel
  // Abstand wie unten (16 statt 4). Der Abstand wächst über die letzten 12 px der Logo-Zeile mit, ohne Sprung.
  useEffect(() => {
    if (!searchRow) return;
    const update = () => {
      const headRow = (searchRow.parentElement?.previousElementSibling as HTMLElement | null)?.offsetHeight ?? 60;
      const extra = Math.min(12, Math.max(0, window.scrollY - (headRow - 12)));
      searchRow.style.setProperty('--cb-search-pt', `${4 + extra}px`);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      searchRow.style.removeProperty('--cb-search-pt');
    };
  }, [searchRow]);
  // Desktop (Kategorie-Zeile mit Chips): Ein Klick auf eine Hauptkategorie führt immer zu ihrer Listenansicht. Die
  // Bibliothek öffnet unter 1440 beim ersten Klick stattdessen nur das Menü; der Klick wird deshalb vorher abgefangen.
  const chipTargets = useRef<{ label: string; go: () => void }[]>([]);
  chipTargets.current = categoryItems.map((item) => ({ label: item.label, go: () => select(item.id) }));
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const onClick = (event: MouseEvent) => {
      const button = (event.target as HTMLElement | null)?.closest<HTMLElement>('.cdx-category-nav > nav > ul button');
      // Produkt-Chips (z. B. „Tickets“) heißen teils wie eine Kategorie – sie führen zur Produktseite, nicht zur Liste.
      if (!button || button.closest('[data-product-chip]')) return;
      const target = chipTargets.current.find((entry) => entry.label === button.textContent?.trim());
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      button.blur();
      target.go();
    };
    header.addEventListener('click', onClick, true);
    return () => header.removeEventListener('click', onClick, true);
  }, []);
  // „Alle Kategorien" am Desktop (zweistufiges Menü der Bibliothek): Die Produkte stehen nicht als eigene Zeile unter
  // dem Menü, sondern in der linken Spalte unter den Hauptkategorien (Kurzlogos) und scrollen mit der Liste.
  const [megaList, setMegaList] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const find = () =>
      setMegaList(header.querySelector<HTMLElement>(".cdx-category-mega > [role='region']:has(> .cdx-category-content) > div:first-child"));
    find();
    const observer = new MutationObserver(find);
    observer.observe(header, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [stagePage]);
  // Dark Design: Die Kopfzeile der Bibliothek zeigt in der hellen Variante das cb-Logo für helle Flächen. Auf der
  // dunklen Fläche wird es gegen die Fassung für dunkle Flächen getauscht (dasselbe Artwork aus `Logo`, hier unsichtbar
  // mitgerendert) – die Bibliothek hat dafür keine Eigenschaft.
  const logoPairRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const header = headerRef.current;
    const pair = logoPairRef.current;
    if (!header || !pair || !darkDesign) return;
    const map = new Map<string, string>();
    pair.querySelectorAll<HTMLElement>('[data-pair]').forEach((slot) => {
      const [from, to] = Array.from(slot.querySelectorAll('img')).map((img) => img.getAttribute('src'));
      if (from && to) map.set(from, to);
    });
    const swapped: [HTMLImageElement, string][] = [];
    const swap = () => {
      header.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
        const src = img.getAttribute('src');
        const to = src ? map.get(src) : undefined;
        if (src && to) {
          swapped.push([img, src]);
          img.setAttribute('src', to);
        }
      });
    };
    swap();
    const observer = new MutationObserver(swap);
    observer.observe(header, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      swapped.forEach(([img, src]) => img.isConnected && img.setAttribute('src', src));
    };
  }, [darkDesign]);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [location.pathname, location.search, location.key]);

  const experienceProducts = stagePage
    ? PRODUCTS.filter((product) => product.id !== "experience").map(({ id, path }) => ({ id, path }))
    : undefined;

  return (
    <>
      {darkDesign ? (
        <span ref={logoPairRef} hidden>
          <span data-pair>
            <Logo design="dark" signetOnly height={40} />
            <Logo design="light" signetOnly height={40} />
          </span>
          {(['benefits', ...productWorlds.map((entry) => entry.company)] as const).map((company) => (
            <span data-pair key={company}>
              <Logo company={company} design="dark" height={40} />
              <Logo company={company} design="light" height={40} />
            </span>
          ))}
        </span>
      ) : null}
      <GroupNavigation
        ref={headerRef}
        // Dark Design: Die Tokens sind am Wurzelelement dunkel – die „helle“ Navigation wird damit von selbst dunkel und
        // bleibt mit Menüs, Suche und Chips im selben System (die Variante `dark` der Bibliothek rechnet mit hellen Tokens).
        theme={stage ? "stage" : "light"}
        products={products}
        activeProductId={world?.id ?? "vorteilsportal"}
        // Basis-Zeile: cb-Signet und rechts daneben das Logo des Unternehmens (Fokus `company` der Bibliothek).
        focus={customMark ? "cb" : "company"}
        {...(customMark ? { cbLogo: "full" as const, logoAppendix: customMark } : {})}
        logoHref={hashHref(logoTarget.path)}
        logoLabel={logoTarget.label}
        companyLogoLabel={`${unternehmen.name} – zur Startseite`}
        onLogoClick={(event) => {
          event.preventDefault();
          navigate(logoTarget.path);
          window.scrollTo({ top: 0 });
        }}
        companyLogo={<CompanyLogo height="responsive" fit="fill" alt="" {...(unternehmen.logo ? { src: unternehmen.logo } : {})} />}
        search="text"
        searchAlign="center"
        searchPlaceholder={searchPlaceholder}
        // Ohne Menü-Knopf: Merkliste, Hilfe & Kontakt und Profil bleiben in jeder Breite in der Kopfzeile.
        menu={false}
        shadow
        dockedRows="search"
        hideOnScroll
        keepVisible={categoryMenuOpen || searchOpen}
        onHiddenChange={setHidden}
        onDockedHeightChange={({ headRow }) => document.documentElement.style.setProperty("--cb-head-row", `${headRow}px`)}
        {...(stagePage
          ? {}
          : {
              onSearch: (value: string) => {
                if (value.trim()) navigate(paths.search(value.trim()));
              },
              searchValue: query,
              onSearchChange: setQuery,
              // cb Experiences: Die Zeile mit Kategorien und Produkten ist vorerst ausgeblendet.
              categories: categoryItems,
              categoryProps: {
                closeKey: `${location.pathname}${location.search}`,
                allLabel: world ? `Alle Angebote in ${world.label}` : "Alle Angebote",
                allCount: scopeOffers.length,
                onSelectAll: () => navigate(world ? paths.world(world.id) : paths.offers),
                onOpenChange: setCategoryMenuOpen,
                labels: { offersOfMonth: () => "Marken im Spotlight" },
              },
              activeItemId,
              onItemChange: select,
            })}
        actions={[
          {
            id: "hilfe",
            label: "Hilfe & Kontakt",
            icon: <Icon name="headset" size="md" />,
            onClick: () => openDialog("faq"),
          },
        ]}
        onBookmarkClick={() => navigate(paths.bookmarks)}
        userName={userName}
        profileMenuOpen={profileOpen}
        onProfileMenuOpenChange={onProfileOpenChange}
        profileMenu={({ open, anchor, close, menuProps }) => (
          <UserMenu
            anchor={open && anchor ? anchor.getBoundingClientRect() : null}
            onClose={close}
            sheet={profileSheet}
            onSheetClose={closeProfileSheet}
            products={experienceProducts}
            onPointerEnter={menuProps.onPointerEnter}
            onPointerLeave={menuProps.onPointerLeave}
          />
        )}
      />
      {stagePage ? null : (
        <SearchPanel
          header={headerEl}
          query={query}
          scope={scopeOffers}
          onOffer={(offer) => navigate(paths.offer(offer.id))}
          onCategory={goCategory}
          onShowAll={(value) => navigate(paths.search(value))}
          onOpenChange={setSearchOpen}
        />
      )}
      {searchRow
        ? createPortal(
            <Button
              variant="secondary"
              size="md"
              className="cb-all-categories shrink-0"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-label="Alle Kategorien"
              iconLeft={<Icon name="menu" size="md" />}
              onClick={() => setMenuOpen(true)}
            >
              <span className="max-sm:hidden">Alle Kategorien</span>
            </Button>,
            searchRow,
          )
        : null}
      {megaList
        ? createPortal(
            <div className="mt-space-4 flex flex-col gap-space-0 border-0 border-t border-solid border-divider-default pt-space-12">
              <h3 className="m-0 px-space-12 pb-space-4 cdx-type-heading-h4 text-text-primary">Weitere Produkte</h3>
              {PRODUCTS.filter((product) => product.id !== (world?.id ?? "vorteilsportal") && PRODUCT_LOGOS[product.company ?? ""]).map((product) => (
                <a
                  key={product.id}
                  href={hashHref(product.path)}
                  className="flex min-h-[38px] items-center justify-between gap-space-12 rounded-12 px-space-12 text-text-primary no-underline hover:bg-neutral-50"
                  onClick={(event) => {
                    event.preventDefault();
                    if (product.id === "mystay") return;
                    headerRef.current?.querySelector<HTMLElement>(".cdx-category-nav > nav > .cdx-button")?.click();
                    navigate(product.path);
                  }}
                >
                  <ProductLogo company={product.company ?? ""} />
                  <Icon name="arrow-right" size="sm" className="shrink-0 text-text-secondary" />
                </a>
              ))}
            </div>,
            megaList,
          )
        : null}
      {stagePage ? null : (
        <KategorieMenue
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={categoryItems.map((item) => ({
            id: item.id,
            label: item.label,
            subcategories: item.subcategories,
            brands: item.brands,
            teasers: item.teasers,
          }))}
          activeId={activeItemId}
          onSelectCategory={select}
          allLabel={world ? `Alle Angebote in ${world.label}` : "Alle Angebote"}
          onSelectAll={() => navigate(world ? paths.world(world.id) : paths.offers)}
          onHome={() => {
            setMenuOpen(false);
            navigate(paths.home);
            window.scrollTo({ top: 0 });
          }}
          products={PRODUCTS.filter((product) => product.id !== (world?.id ?? "vorteilsportal")).map((product) => ({
            id: product.id,
            label: product.label ?? product.id,
            company: product.company,
            color: product.color,
            onSelect: () => (product.id === "mystay" ? undefined : navigate(product.path)),
          }))}
        />
      )}
      {/* Die Stadt-Anzeige steht nur, solange die Seite ganz oben ist; beim Scrollen (angedockte Kopfzeile) entfällt sie. */}
      {experienceCity && cityTarget && !scrolled
        ? createPortal(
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
    </>
  );
}
