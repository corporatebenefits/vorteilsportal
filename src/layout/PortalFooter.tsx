import { Footer, FooterBanner } from '@cb/ui';
import { adSlots, footerColumns, footerLegal } from '../data/portal';
import { useToast } from '../state/toast';
import { cn } from '../lib/cn';

/**
 * Seitenabschluss: die zwei `footer-banner` (App, Teilen — nur im Footer, max. 2 nebeneinander),
 * darunter der `footer` (Figma 998:2167) — Desktop und Mobil aus einer Komponente.
 */
export function PortalFooter({ className }: { className?: string }) {
  const toast = useToast();
  const share = async () => {
    const text = 'Vorteile & Angebote von corporate benefits: https://ihre.mitarbeiterangebote.de';
    try {
      await navigator.clipboard.writeText(text);
      toast({ variant: 'success', description: 'Link zum Vorteilsportal kopiert – jetzt per E-Mail teilen.' });
    } catch {
      toast({ variant: 'info', description: 'Teilen Sie die Adresse ihre.mitarbeiterangebote.de mit Ihrem Team.' });
    }
  };
  return (
    <div className={cn('flex flex-col gap-space-32', className)}>
      <div className="px-space-16 md:px-space-32 xl:px-space-0">
        <ul className="mx-auto grid w-full max-w-container grid-cols-1 gap-space-16 sm:grid-cols-2 lg:flex lg:justify-end">
          {adSlots.footer.map((banner) => (
            <li key={banner.type} className="lg:w-[340px]">
              <FooterBanner
                fluid
                type={banner.type}
                viewport="desktop"
                imageSrc={banner.image}
                imageAlt={banner.alt}
                onClick={
                  banner.type === 'share'
                    ? share
                    : () => toast({ variant: 'info', description: 'Die App „corporate benefits“ finden Sie bei Google Play und im App Store.' })
                }
              />
            </li>
          ))}
        </ul>
      </div>
      <Footer columns={footerColumns} claim={footerLegal.claim} legalNote={footerLegal.copyright} legalLinks={footerLegal.links} />
    </div>
  );
}
