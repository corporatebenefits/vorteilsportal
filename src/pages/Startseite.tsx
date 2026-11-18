import { Icon, Logo, OfferSpecial, PremiumBanner, SectionHeader } from "@cb/ui";
import { PageContainer } from "../layout/PageContainer";
import { OfferFullsizeGrid, OfferGrid } from "../components/OfferCards";
import { StartSidebar } from "../components/StartSidebar";
import { PortalSkyscraper } from "../components/PortalSkyscraper";
import { pickOffers, startBigsizeIds, startFullsizeIds } from "../data/offers";
import { useLayoutEffect, useRef, useState } from "react";
import { premiumDeal, unternehmen } from "../data/portal";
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

  // Seitennavigation und Skyscraper beginnen erst unter der Begrüßung – auf Höhe des ersten Banner-Rasters. Dafür wird
  // die Höhe der Begrüßung gemessen (samt Abstand 16 zum Raster) und beiden Spalten als oberer Abstand gegeben. Unter
  // 1100 steht die Seitennavigation unter dem Inhalt; dort entfällt der Abstand.
  const headRef = useRef<HTMLDivElement>(null);
  const [headOffset, setHeadOffset] = useState(0);
  useLayoutEffect(() => {
    const node = headRef.current;
    if (!node) return;
    // + 16 Abstand zum Raster + 29 sichtbare Höhe der Reiter („Neu"): bündig mit der Oberkante der Bannerkarten.
    const measure = () => setHeadOffset(node.offsetHeight + 16 + 29);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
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
          <div ref={headRef}>
          <SectionHeader
            as="h1"
            title={user ? `Willkommen, ${user.firstName}!` : "Willkommen!"}
            lead={`Deine Mitarbeiterangebote bei ${unternehmen.name} – hier sind die aktuellen Vorteile.`}
            className="mb-0"
          />
          </div>

          <OfferFullsizeGrid
            offers={pickOffers(startFullsizeIds)}
            label="Aktuelle Angebote"
          />
        </div>

        {/* Premium-Deal nach der Figma-Vorlage: Ankündigung mit Erinnerung statt eines Links zum Angebot. */}
        <div
          style={{
            ["--cb-premium-bg" as string]: `url(${premiumDeal.background})`,
          }}
        >
          <PremiumBanner
            // CI-Hintergrundbild über die ganze Karte (mit Abdunklung für die Lesbarkeit); Panel und Bildbereich sind
            // dafür durchsichtig, rechts steht nur die Illustration.
            className={`cb-premium-deal ${reminder ? "cb-premium-deal--an" : ""}`}
            brandName="corporate benefits"
            brandLogo={<Logo design="dark" height={56} />}
            period={premiumDeal.period}
            category={premiumDeal.category}
            exclusivity={premiumDeal.exclusivity}
            // Der Text bleibt gleich, ob die Erinnerung ein- oder ausgeschaltet ist; nur der Button wechselt.
            description={premiumDeal.description}
            imageSrc={premiumDeal.image}
            // Die Laufzeit steht rechts neben dem Reiter (nicht darin), auf der Höhe seines Textes.
            offerSpecial={
              <span className="flex items-start gap-space-12">
                <OfferSpecial level="high">Premium-Deal</OfferSpecial>
                <span className="flex items-center gap-space-4 pt-space-8 cdx-type-label-badge text-text-primary">
                  <Icon name="alarm" size="sm" />
                  {premiumDeal.period}
                </span>
              </span>
            }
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
