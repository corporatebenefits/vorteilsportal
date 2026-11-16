import { Skyscraper } from '@cb/ui';
import { adSlots } from '../data/portal';
import { hashHref, paths } from '../lib/paths';

/** `skyscraper` (250×650): auf Desktop-Seiten außer Angebotsdetailseiten, rechts neben dem Raster. */
export function PortalSkyscraper({ variant = 'start' }: { variant?: 'start' | 'mode' }) {
  if (variant === 'mode') {
    const ad = adSlots.skyscraperMode;
    return <Skyscraper className="overflow-hidden rounded-16 [&_img]:rounded-16" imageSrc={ad.image} imageAlt={ad.alt} href={hashHref(paths.offer(ad.offerId))} />;
  }
  const ad = adSlots.skyscraperStart;
  return <Skyscraper className="overflow-hidden rounded-16 [&_img]:rounded-16" imageSrc={ad.image} imageAlt={ad.alt} href={hashHref(paths.search(ad.offerQuery))} />;
}
