import { useMatch, useNavigate } from 'react-router-dom';
import { CompanyLogoPlaceholder, NavigationDesktop } from '@cb/ui';
import { categories } from '../data/categories';
import { company, searchPlaceholder } from '../data/portal';
import { paths } from '../lib/paths';
import { DesktopHeaderActions } from './HeaderActions';

/**
 * `navigation/desktop` (Produkt=Vorteilsportal, Logo-Fokus=Unternehmen) wie im Startseiten-Frame:
 * Unternehmens-Logo links, dunkles Suchfeld mittig, Kategorie-Zeile, cb-Logo im Eck-Tab.
 */
export function DesktopHeader() {
  const navigate = useNavigate();
  const categoryMatch = useMatch('/angebote/:kategorie');

  return (
    <NavigationDesktop
      product="vorteilsportal"
      logoFocus="company"
      className="px-space-32 xl:px-space-0"
      companyLogo={
        <button
          type="button"
          onClick={() => navigate(paths.home)}
          aria-label={`Startseite – Vorteilsportal ${company.name}`}
          className="cursor-pointer rounded-pill border-0 bg-transparent p-space-0"
        >
          <CompanyLogoPlaceholder height={40} label={company.name} />
        </button>
      }
      categories={categories.map((category) => ({ id: category.id, label: category.label }))}
      activeCategoryId={categoryMatch?.params.kategorie}
      onCategorySelect={(id) => navigate(paths.category(id))}
      searchPlaceholder={searchPlaceholder.desktop}
      onSearch={(query) => {
        if (query.trim()) navigate(paths.search(query.trim()));
      }}
      actions={<DesktopHeaderActions />}
    />
  );
}
