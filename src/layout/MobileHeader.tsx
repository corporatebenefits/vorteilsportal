import { useNavigate } from 'react-router-dom';
import { CompanyLogoPlaceholder, NavigationMobile } from '@cb/ui';
import { company, searchPlaceholder } from '../data/portal';
import { paths } from '../lib/paths';
import { MobileHeaderActions } from './HeaderActions';
import { useBack } from '../lib/useBack';

/**
 * `navigation/mobile` (Produkt=Vorteilsportal, Logo-Fokus=CB, Suche=Glass — „APP-Top-Nav v2 ist
 * Standard"): cb-Signet links, Unternehmens-Pill mittig, Merkliste + Profil rechts, Glass-Suchfeld
 * in der Unterkante. Level-2-Seiten zeigen den Zurück-Button.
 */
export function MobileHeader({ showBack }: { showBack: boolean }) {
  const navigate = useNavigate();
  const back = useBack();
  return (
    <NavigationMobile
      product="vorteilsportal"
      logoFocus="cb"
      search="glass"
      showBack={showBack}
      onBack={back}
      companyLogo={<CompanyLogoPlaceholder label={company.name} />}
      searchPlaceholder={searchPlaceholder.mobile}
      onSearch={(query) => {
        if (query.trim()) navigate(paths.search(query.trim()));
      }}
      actions={<MobileHeaderActions />}
    />
  );
}
