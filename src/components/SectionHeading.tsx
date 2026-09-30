import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/** Sektionstitel `heading/h2` mit optionaler Aktion rechts. */
export function SectionHeading({
  id,
  children,
  action,
  level = 2,
  className,
}: {
  id?: string;
  children: ReactNode;
  action?: ReactNode;
  level?: 2 | 3;
  className?: string;
}) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-space-12', className)}>
      <Heading id={id} className={level === 2 ? 'cdx-type-heading-h2 text-text-primary' : 'cdx-type-heading-h3 text-text-primary'}>
        {children}
      </Heading>
      {action}
    </div>
  );
}
