import { Logo, OfferSpecial, PremiumBanner } from '@cb/ui';
import { premiumDeal } from '../data/portal';
import { usePortalState } from '../state/portal';

/**
 * Der Premium Deal des Monats (Figma `premium-banner`) mit Erinnerung und Merkliste. Er trennt in
 * allen Angebotslisten die Fullsize- von den Bigsize-Bannern — wie auf der Startseite.
 */
export function PremiumDealBanner({ className }: { className?: string }) {
  const { isBookmarked, toggleBookmark, premiumReminder, setPremiumReminder } = usePortalState();
  return (
    <PremiumBanner
      className={className}
      brandName={premiumDeal.brandName}
      brandLogo={<Logo design="light" height={32} />}
      offerSpecial={<OfferSpecial type="premium-deal">{premiumDeal.label}</OfferSpecial>}
      period={premiumDeal.period}
      category={premiumDeal.category}
      exclusivity={premiumDeal.exclusivity}
      description={premiumDeal.description}
      imageSrc={premiumDeal.image}
      cta={premiumReminder ? premiumDeal.ctaActive : premiumDeal.cta}
      onClick={() => setPremiumReminder(!premiumReminder)}
      isFavorited={isBookmarked(premiumDeal.id)}
      onFavoriteToggle={() => toggleBookmark(premiumDeal.id, 'Der Premium Deal')}
    />
  );
}
