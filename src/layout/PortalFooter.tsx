import { Footer } from '@cb/ui';
import { footerColumns, footerLegal } from '../data/portal';

/** `footer` (Figma 998:2167) — Desktop und Mobil aus einer Komponente. */
export function PortalFooter({ className }: { className?: string }) {
  return (
    <Footer
      className={className}
      columns={footerColumns}
      claim={footerLegal.claim}
      legalNote={footerLegal.copyright}
      legalLinks={footerLegal.links}
      bottomNote={<span className="text-neutral-300">Prototyp · Demo-Inhalte</span>}
    />
  );
}
