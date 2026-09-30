import type { ReactNode } from 'react';
import { Icon } from '@cb/ui';
import { cn } from '../../lib/cn';

const ANCHOR_TRANSLATE = {
  start: 'translate(-16px, -50%)',
  center: 'translate(-50%, -50%)',
  end: 'translate(calc(-100% + 16px), -50%)',
} as const;

/** Positioniert ein Element in Prozent auf der Kartenfläche. */
export function MapMarker({
  x,
  y,
  anchor = 'center',
  children,
  raised = false,
}: {
  x: number;
  y: number;
  anchor?: keyof typeof ANCHOR_TRANSLATE;
  children: ReactNode;
  raised?: boolean;
}) {
  return (
    <div
      className={cn('absolute', raised ? 'z-10' : 'z-0')}
      style={{ left: `${x}%`, top: `${y}%`, transform: ANCHOR_TRANSLATE[anchor] }}
    >
      {children}
    </div>
  );
}

const chipBase =
  'inline-flex h-control-sm cursor-pointer items-center gap-space-8 whitespace-nowrap rounded-pill border shadow-elevation-control cdx-type-meta-strong transition-colors duration-standard ease-standard';

/** Angebots-Pin (Figma APP_Karte_Angebote): weiße Pill mit Rabatt-Signet, ausgewählt dunkel. */
export function OfferPin({
  label,
  description,
  selected,
  onSelect,
}: {
  label: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${label}, ${description}`}
      className={cn(
        chipBase,
        'pl-space-4 pr-space-12',
        selected
          ? 'border-neutral-800 bg-neutral-800 text-text-inverse ring-2 ring-neutral-0'
          : 'border-border-subtle bg-bg-surface text-text-primary hover:bg-neutral-100'
      )}
    >
      <span
        className={cn(
          'grid h-space-24 w-space-24 place-items-center rounded-pill',
          selected ? 'bg-neutral-0 text-icon-primary' : 'bg-neutral-800 text-icon-inverse'
        )}
      >
        <Icon name="percent-discount" size="sm" />
      </span>
      {label}
    </button>
  );
}

/** Cluster-Pin: Zähler (`status/error/300`) + „weitere Angebote". */
export function ClusterPin({ count, onSelect }: { count: number; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${count} Angebote an diesem Ort anzeigen`}
      className={cn(chipBase, 'border-border-subtle bg-bg-surface pl-space-8 pr-space-8 text-text-primary hover:bg-neutral-100')}
    >
      <span className="grid h-space-20 min-w-space-20 place-items-center rounded-pill bg-status-error-300 px-space-4 cdx-type-meta-strong text-text-primary tabular-nums">
        {count}
      </span>
      weitere Angebote
      <Icon name="chevron-right" size="sm" />
    </button>
  );
}

/** Eigener Standort. */
export function UserDot() {
  return (
    <span
      role="img"
      aria-label="Ihr Standort"
      className="block h-space-24 w-space-24 rounded-pill border-4 border-neutral-0 bg-accent-interactive shadow-elevation-control"
    />
  );
}

/** Filial-Markierung für die Standort-Karte der Detailseite. */
export function PlacePin({ label }: { label: string }) {
  return (
    <span role="img" aria-label={label} className="block text-text-primary">
      <Icon name="location-pin/filled" size={40} />
    </span>
  );
}
