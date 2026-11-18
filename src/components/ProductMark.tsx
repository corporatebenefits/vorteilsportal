import { Logo, type LogoCompany } from '@cb/ui';

/**
 * Appendix der Produkte wie im Logo-Set von @cb/ui (Experiences, mystay+, Cars; Farben von Tickets, mystay+ und Mitarbeiterautohaus) mit der
 * Markenfarbe des jeweiligen Produkt-Logos. Logo-Farben sind Artwork-Werte und von der Token-Regel
 * ausgenommen (Regelwerk §3.4) – sie stehen in `styles.css` als `--cb-produkt-*`.
 */
const MARKS: Record<string, { name: string; color: string }> = {
  // In den Produktwelten führt der Chip zurück ins Vorteilsportal: cb-Signet und „Vorteilsportal" in Jet Black.
  vorteilsportal: { name: 'Vorteilsportal', color: 'var(--cdx-color-brand-jet-black-300)' },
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
      {/* Signet für helle Flächen; auf der dunklen Navigation zeigt CSS stattdessen das Leitsignet für dunkle Flächen
          (`design="light"`, farbiges Artwork). */}
      <span aria-hidden="true" className="cb-mark-on-light inline-flex">
        <Logo signetOnly design="dark" height={height} />
      </span>
      <span aria-hidden="true" className="cb-mark-on-dark hidden">
        <Logo signetOnly design="light" height={height} />
      </span>
      <span className={`cb-produkt-appendix ${id === 'vorteilsportal' ? 'cb-produkt-appendix--neutral' : ''}`} style={{ color: mark.color }}>
        {mark.name}
      </span>
    </span>
  );
}

/**
 * Großes Logo-Lock-up eines Produkts: Signet und Schriftzug „corporate benefits", darunter rechtsbündig das
 * Appendix in der Produktfarbe. Für Experiences und Cars gibt es im Logo-Set von @cb/ui noch kein Artwork (dort
 * heißen die Produkte Tickets und Mitarbeiterautohaus) – das Lock-up setzt deshalb das neue Appendix in der
 * Schrift und Farbe des Originals unter das cb-Logo. Alle übrigen Produkte zeigen ihr Original-Logo.
 */
export function ProductLockup({ id, company, height = 40 }: { id: string; company: LogoCompany; height?: number }) {
  const mark = MARKS[id];
  // Beide Fassungen liegen im DOM: für helle Flächen `design="dark"`, im dunklen Menü zeigt CSS `design="light"`.
  if (!mark || id === 'mystay')
    return (
      <>
        <span className="cb-mark-on-light inline-flex">
          <Logo company={company} design="dark" height={height} />
        </span>
        <span className="cb-mark-on-dark hidden">
          <Logo company={company} design="light" height={height} />
        </span>
      </>
    );
  return (
    <span className="relative inline-block" role="img" aria-label={`corporate benefits ${mark.name}`}>
      <span aria-hidden="true" className="cb-mark-on-light block">
        <Logo company="benefits" design="dark" height={height} />
      </span>
      <span aria-hidden="true" className="cb-mark-on-dark hidden">
        <Logo company="benefits" design="light" height={height} />
      </span>
      <span
        aria-hidden="true"
        className="cb-lockup-appendix absolute right-space-0 whitespace-nowrap uppercase"
        style={{
          ['--cb-lockup' as string]: mark.color,
          color: mark.color,
          top: `${height * 0.7}px`,
          font: `800 ${height * 0.25}px/1 var(--cdx-font-family-headline)`,
          letterSpacing: '0.02em',
        }}
      >
        {mark.name}
      </span>
    </span>
  );
}
