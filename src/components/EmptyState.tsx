import type { ReactNode } from 'react';
import { Icon, type IconName } from '@cb/ui';

/** Leerzustand: Icon in einer ruhigen Fläche, Titel `heading/h3`, Text `body/medium`, optionale Aktion. */
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: IconName;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="flex flex-col items-center gap-space-16 rounded-24 border border-border-subtle bg-bg-surface px-space-24 py-space-48 text-center">
      <span className="grid h-space-64 w-space-64 place-items-center rounded-pill bg-brand-light-sky-100 text-icon-primary">
        <Icon name={icon} size="xl" />
      </span>
      <h2 className="cdx-type-heading-h3 text-text-primary">{title}</h2>
      <p className="max-w-[440px] cdx-type-body-medium text-text-secondary">{children}</p>
      {action}
    </section>
  );
}
