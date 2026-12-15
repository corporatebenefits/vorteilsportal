import { Footer } from '@cb/ui';
import { footerColumns, footerLegal } from '../data/portal';

/** Seitenabschluss: der `footer` (Figma 998:2167) — Desktop und Mobil aus einer Komponente. */
export function PortalFooter({ className }: { className?: string }) {
  return (
    <Footer
      // Der Footer ist in beiden Designs dunkel: Er behält die hellen Token-Werte (helle Schrift über `text/inverse`).
      className={`cb-light ${className ?? ''}`}
      columns={footerColumns}
      claim={footerLegal.claim}
      legalNote={footerLegal.copyright}
      legalLinks={footerLegal.links}
    />
  );
}
