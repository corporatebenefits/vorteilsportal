import { useMatch, useNavigate } from 'react-router-dom';
import { Button, Icon, NavigationDesktop } from '@cb/ui';
import { categories } from '../data/categories';
import { searchPlaceholder } from '../data/portal';
import { paths } from '../lib/paths';
import { useAuth } from '../state/auth';
import { DesktopHeaderActions } from './HeaderActions';

/** Angemeldete Person im Eck-Tab: Glass-Button (Theme=Dark) mit Namen, führt zum Profil. */
function UserButton() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const name = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : 'Mein Profil';
  return (
    <Button
      variant="glassDark"
      iconLeft={<Icon name="user" size="md" />}
      onClick={() => navigate(paths.profile)}
      aria-label={`Mein Profil: ${name}`}
      className="max-w-[200px]"
    >
      <span className="truncate">{name}</span>
    </Button>
  );
}

/**
 * `navigation/desktop` (Produkt=Vorteilsportal, Logo-Fokus=CB): Das Portal ist die
 * Firmenkundenplattform von corporate benefits selbst — cb-Logo links, dunkles Suchfeld mittig,
 * Kategorie-Zeile. Im Slot des zweiten Logos im Eck-Tab steht statt eines Unternehmens-Logos die
 * angemeldete Person.
 */
export function DesktopHeader() {
  const navigate = useNavigate();
  const categoryMatch = useMatch('/angebote/:kategorie');

  return (
    <NavigationDesktop
      product="vorteilsportal"
      logoFocus="cb"
      // Unter 1280 rücken die 13 Kategorien enger zusammen, damit die Zeile in 1024 px passt.
      className="px-space-32 xl:px-space-0 [&_[role=img]]:cursor-pointer max-xl:[&_nav_ul]:gap-space-0 max-xl:[&_nav_li>*]:px-space-4"
      companyLogo={<UserButton />}
      categories={categories.map((category) => ({ id: category.id, label: category.label }))}
      activeCategoryId={categoryMatch?.params.kategorie}
      onCategorySelect={(id) => navigate(paths.category(id))}
      searchPlaceholder={searchPlaceholder.desktop}
      onSearch={(query) => {
        if (query.trim()) navigate(paths.search(query.trim()));
      }}
      actions={<DesktopHeaderActions />}
      onClick={(event) => {
        // Das cb-Logo der Navigation führt zur Startseite.
        if ((event.target as Element).closest('[role="img"]')) navigate(paths.home);
      }}
    />
  );
}
