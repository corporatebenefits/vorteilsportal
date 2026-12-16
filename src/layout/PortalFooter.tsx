import { Footer } from "@cb/ui";
import { AppPromo } from "../components/AppPromo";
import { footerColumns, footerLegal } from "../data/portal";

/** Seitenabschluss: der `footer` (Figma 998:2167) — Desktop und Mobil aus einer Komponente. */
export function PortalFooter({ className }: { className?: string }) {
  return (
    <div className={className}>
      {/* Bewerbung der App direkt über dem Footer – ebenfalls in beiden Designs dunkel. */}
      <div className="cb-light">
        <AppPromo />
      </div>
      <Footer
        // Der Footer ist in beiden Designs dunkel: Er behält die hellen Token-Werte (helle Schrift über `text/inverse`).
        className="cb-light"
        columns={footerColumns}
        claim={footerLegal.claim}
        legalNote={footerLegal.copyright}
        legalLinks={footerLegal.links}
      />
    </div>
  );
}
