import { useMatch, useNavigate } from 'react-router-dom';
import { CompanyLogo, GroupNavigation, type GroupProduct } from '@cb/ui';
import { categories } from '../data/categories';
import { company, searchPlaceholder } from '../data/portal';
import { hashHref, paths } from '../lib/paths';
import { HeaderMetaActions } from './HeaderActions';

const PRODUCTS: GroupProduct[] = [{ id: 'vorteilsportal', company: 'benefits', label: 'Vorteilsportal' }];
const CATEGORY_ITEMS = categories.map((category) => ({ id: category.id, label: category.label }));

/**
 * Kopf aller Portalseiten: `GroupNavigation` (Figma `group-navigation`) — eine Komponente für Desktop
 * und Mobil, sie wechselt selbst bei 1000 px. Unternehmens-Logo (Link zur Startseite), Suche,
 * Kategorie-Zeile (unter 1000 px als Wischreihe mit Menü) und die Meta-Buttons Merkliste,
 * Hilfe & FAQ, Feedback und Profil. Dunkel wie bisher; scrollt wie bisher mit der Seite weg.
 */
export function PortalHeader() {
  const navigate = useNavigate();
  const categoryMatch = useMatch('/angebote/:kategorie');

  return (
    <GroupNavigation
      products={PRODUCTS}
      activeProductId="vorteilsportal"
      focus="company"
      theme="dark"
      docked={false}
      logoHref={hashHref(paths.home)}
      companyLogo={<CompanyLogo height="responsive" alt={company.name} />}
      companyLogoLabel={`Startseite – Vorteilsportal ${company.name}`}
      searchPlaceholder={searchPlaceholder.desktop}
      onSearch={(query) => {
        if (query.trim()) navigate(paths.search(query.trim()));
      }}
      categories={CATEGORY_ITEMS}
      activeItemId={categoryMatch?.params.kategorie}
      onItemChange={(id) => navigate(paths.category(id))}
      categoryProps={{ onSelectAll: () => navigate(paths.offers) }}
      metaActions={<HeaderMetaActions />}
    />
  );
}
