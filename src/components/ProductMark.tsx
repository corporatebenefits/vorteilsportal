import { Logo } from '@cb/ui';

/**
 * Appendix der Produkte wie im Logo-Set von @cb/ui (Experiences, mystay+, Cars; Farben von Tickets, mystay+ und Mitarbeiterautohaus) mit der
 * Markenfarbe des jeweiligen Produkt-Logos. Logo-Farben sind Artwork-Werte und von der Token-Regel
 * ausgenommen (Regelwerk §3.4) – sie stehen in `styles.css` als `--cb-produkt-*`.
 */
const MARKS: Record<string, { name: string; color: string }> = {
  experience: { name: 'Experiences', color: 'var(--cb-produkt-tickets)' },
  mystay: { name: 'mystay+', color: 'var(--cb-produkt-mystay)' },
  cars: { name: 'Cars', color: 'var(--cb-produkt-autohaus)' },
};

export const hasProductMark = (id: string) => id in MARKS;

/**
 * Produkt-Kennzeichnung: cb-Signet, rechts daneben das Appendix des Produkts in Versalien und in
 * seiner Farbe – ohne den Schriftzug „corporate benefits".
 */
export function ProductMark({ id, height = 16 }: { id: string; height?: number }) {
  const mark = MARKS[id];
  if (!mark) return null;
  return (
    <span className="inline-flex items-center gap-space-8">
      <span aria-hidden="true" className="inline-flex">
        <Logo signetOnly design="dark" height={height} />
      </span>
      <span className="cb-produkt-appendix" style={{ color: mark.color }}>
        {mark.name}
      </span>
    </span>
  );
}

/**
 * Großes Produkt-Logo: volles cb-Logo (Signet + „corporate benefits"), darunter rechtsbündig das
 * Appendix des Produkts in Versalien und Markenfarbe – der Aufbau der Produkt-Lock-ups im Logo-Set.
 */
export function ProductLockup({ id, height = 32 }: { id: string; height?: number }) {
  const mark = MARKS[id];
  if (!mark) return null;
  return (
    <span className="inline-flex flex-col items-end">
      <Logo design="dark" height={height} alt={`corporate benefits ${mark.name}`} />
      <span aria-hidden="true" className="cb-produkt-appendix -mt-space-4" style={{ color: mark.color }}>
        {mark.name}
      </span>
    </span>
  );
}
