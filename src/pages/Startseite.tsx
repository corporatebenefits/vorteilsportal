import { Icon, Logo, OfferSpecial, PremiumBanner } from "@cb/ui";
import { PageContainer } from "../layout/PageContainer";
import { OfferFullsizeGrid, OfferGrid } from "../components/OfferCards";
import { StartSidebar } from "../components/StartSidebar";
import { PortalSkyscraper } from "../components/PortalSkyscraper";
import { pickOffers, startBigsizeIds, startFullsizeIds } from "../data/offers";
import { useEffect, useRef, useState } from "react";
import { premiumDeal } from "../data/portal";
import { readJson, writeJson } from "../lib/storage";
import { useAuth } from "../state/auth";

/**
 * Vorteilsportal | Startseite nach der Seitenvorlage von @cb/ui (Figma 1026:2):
 * `PageLayout` (Content · Sidenav · Skyscraper) → `SectionHeader` (h1) → Fullsize-Raster
 * (`BannerGrid` 2 Spalten) → `PremiumBanner` mit dem Premium-Deal → Bigsize-Raster (3 Spalten).
 * Sektionsabstand `space/44`. Unter 1100 fällt die Sidenav unter den Content.
 */
export function Startseite() {
  const { user } = useAuth();
  // Erinnerung an den Premium-Deal: bleibt im Browser gespeichert.
  const [reminder, setReminder] = useState(() =>
    readJson("premium-deal-erinnerung", false),
  );
  const toggleReminder = () =>
    setReminder((value) => {
      writeJson("premium-deal-erinnerung", !value);
      return !value;
    });

  // Breite des Reiters „Premium-Deal": Daneben steht die Laufzeit.
  const dealRef = useRef<HTMLDivElement>(null);
  const [riderWidth, setRiderWidth] = useState(118);
  useEffect(() => {
    const measure = () => {
      const rider = dealRef.current?.querySelector<HTMLElement>("[data-level]");
      if (rider?.offsetWidth) setRiderWidth(rider.offsetWidth);
    };
    measure();
    void document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Seitennavigation und Skyscraper beginnen bündig mit der Oberkante der Bannerkarten – unter den Reitern („Neu"),
  // deren sichtbare Höhe 29 px ist. Unter 1100 steht die Seitennavigation unter dem Inhalt; dort entfällt der Abstand.
  const headOffset = 29;
  const lowered = (node: React.ReactNode) => (
    <div className="max-lg:!mt-space-0" style={{ marginTop: headOffset }}>
      {node}
    </div>
  );

  return (
    <PageContainer aside={lowered(<StartSidebar />)} skyscraper={lowered(<PortalSkyscraper />)}>
      <div className="flex flex-col gap-space-44">
        {/* Begrüßung und erstes Raster stehen enger zusammen als die übrigen Sektionen. */}
        <div className="flex flex-col gap-space-16">
          {/* Die sichtbare Begrüßung entfällt; die Seite behält ihre Hauptüberschrift für Screenreader. */}
          <h1 className="sr-only">{user ? `Willkommen, ${user.firstName}!` : "Willkommen!"}</h1>

          <OfferFullsizeGrid
            offers={pickOffers(startFullsizeIds)}
            label="Aktuelle Angebote"
          />
        </div>

        {/* Premium-Deal nach der Figma-Vorlage: Ankündigung mit Erinnerung statt eines Links zum Angebot. */}
        <div
          ref={dealRef}
          className="relative"
          style={{
            ["--cb-premium-bg" as string]: `url(${premiumDeal.background})`,
          }}
        >
          {/* Die Laufzeit steht rechts neben dem Reiter, auf der Höhe seines Textes – außerhalb des Reiter-Bereichs
              der Karte: Dessen Schatten läge sonst als grauer Streifen hinter dem Datum. */}
          <span
            className="absolute top-space-8 z-10 flex items-center gap-space-4 cdx-type-label-badge text-text-primary"
            style={{ left: riderWidth + 12 }}
          >
            <Icon name="alarm" size="sm" />
            {premiumDeal.period}
          </span>
          <PremiumBanner
            // CI-Hintergrundbild über die ganze Karte (mit Abdunklung für die Lesbarkeit); Panel und Bildbereich sind
            // dafür durchsichtig, rechts steht nur die Illustration.
            // Im Dark Design dunkel wie die übrigen Banner-Karten; das Logo wechselt dazu auf die helle Fassung.
            className={`cb-premium-deal ${reminder ? "cb-premium-deal--an" : ""}`}
            brandName="corporate benefits"
            brandLogo={
              <>
                <span className="cb-only-light">
                  <Logo design="dark" height={56} />
                </span>
                <span className="cb-only-dark">
                  <Logo design="light" height={56} />
                </span>
              </>
            }
            period={premiumDeal.period}
            category={premiumDeal.category}
            exclusivity={premiumDeal.exclusivity}
            // Der Text bleibt gleich, ob die Erinnerung ein- oder ausgeschaltet ist; nur der Button wechselt.
            description={premiumDeal.description}
            imageSrc={premiumDeal.image}
            // Die Laufzeit steht rechts neben dem Reiter (nicht darin), auf der Höhe seines Textes.
            offerSpecial={<OfferSpecial className="cb-light" level="high">Premium-Deal</OfferSpecial>}
            cta={reminder ? premiumDeal.ctaActive : premiumDeal.cta}
            onClick={toggleReminder}
            bookmark={false}
          />
        </div>

        <OfferGrid
          offers={pickOffers(startBigsizeIds)}
          label="Weitere Angebote"
        />
      </div>
    </PageContainer>
  );
}
