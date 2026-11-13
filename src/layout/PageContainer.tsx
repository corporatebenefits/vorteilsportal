import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/** Sprungziel „Zum Inhalt springen". */
export function MainLandmark({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main id="main" tabIndex={-1} className={cn('outline-none', className)}>
      {children}
    </main>
  );
}

/**
 * Seitenraster (Regelwerk §3.1/§4.17): Content 1100 zentriert (`max-w-container`, Rand 170 bei 1440),
 * darunter `space/32` bzw. mobil `space/16` Seitenrand. Mit `aside` ab `lg` zweispaltig:
 * Content fluid · Gap `space/24` · Sidebar 340. Die Content-Spalte ist das `main`-Landmark; die
 * Sidebar (`aside`) steht daneben, nicht darin. Ein `skyscraper` (250×650) steht rechts neben dem
 * Raster, sobald dort Platz ist (ab 1680 px Viewport) — im 1440er-Raster passt er nicht neben die
 * 340er-Sidebar.
 */
export function PageContainer({
  children,
  aside,
  skyscraper,
  className,
  asideClassName,
}: {
  children: ReactNode;
  aside?: ReactNode;
  skyscraper?: ReactNode;
  className?: string;
  asideClassName?: string;
}) {
  return (
    <div className={cn('px-space-16 md:px-space-32 xl:px-space-0', className)}>
      <div className="relative mx-auto w-full max-w-container">
        {aside ? (
          <div className="grid grid-cols-1 gap-space-32 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-space-24">
            <MainLandmark className="min-w-0">{children}</MainLandmark>
            <div className={cn('min-w-0', asideClassName)}>{aside}</div>
          </div>
        ) : (
          <MainLandmark>{children}</MainLandmark>
        )}
        {skyscraper ? (
          <div className="absolute left-full top-space-0 ml-space-24 hidden min-[1680px]:block">{skyscraper}</div>
        ) : null}
      </div>
    </div>
  );
}
