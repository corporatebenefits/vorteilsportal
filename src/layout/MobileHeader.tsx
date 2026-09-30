import { useLayoutEffect, useRef } from 'react';
import { useMatch, useNavigate } from 'react-router-dom';
import { Chip, CompanyLogoPlaceholder, NavigationMobile } from '@cb/ui';
import { categories } from '../data/categories';
import { company, searchPlaceholder } from '../data/portal';
import { paths } from '../lib/paths';
import { useBack } from '../lib/useBack';
import { MobileHeaderActions } from './HeaderActions';

/**
 * Kategorie-Zeile unter der mobilen Navigation (Figma `navigation/mobile`, Live-Stand 29.09.2026 —
 * in @cb/ui 0.4.0 noch nicht enthalten): „Alle Angebote" + alle 13 Kategorien als `chip`, Gap
 * `space/8`, Padding oben `space/44` (unter der überstehenden Suchpille), seitlich/unten `space/16`.
 * Die Zeile ist breiter als der Viewport und scrollt horizontal; die aktive Kategorie rückt ins Bild.
 */
function CategoryChips() {
  const navigate = useNavigate();
  const categoryMatch = useMatch('/angebote/:kategorie');
  const allMatch = useMatch({ path: paths.offers, end: true });
  const active = categoryMatch?.params.kategorie ?? (allMatch ? 'alle' : undefined);
  const scroller = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = scroller.current;
    if (!container) return;
    const chip = container.querySelector<HTMLElement>('[data-active-chip]');
    // Ohne aktive Kategorie beginnt die Zeile wieder vorn.
    container.scrollLeft = chip ? chip.offsetLeft - (container.clientWidth - chip.offsetWidth) / 2 : 0;
  }, [active]);

  const items = [{ id: 'alle', label: 'Alle Angebote' }, ...categories];

  return (
    <nav aria-label="Kategorien" className="bg-bg-surface">
      <div
        ref={scroller}
        className="overflow-x-auto px-space-16 pb-space-16 pt-space-44 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex w-max gap-space-8">
          {items.map((item) => {
            const selected = item.id === active;
            return (
              <li key={item.id} {...(selected ? { 'data-active-chip': '' } : {})}>
                <Chip
                  selected={selected}
                  aria-current={selected ? 'page' : undefined}
                  onClick={() => navigate(item.id === 'alle' ? paths.offers : paths.category(item.id))}
                >
                  {item.label}
                </Chip>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

/**
 * `navigation/mobile` für die mobile Website (Produkt=Vorteilsportal, Logo-Fokus=CB, Suche=Pill):
 * cb-Signet links, Unternehmens-Pill mittig, Merkliste + Profil rechts, weiße Suchpille über der
 * Unterkante, darunter die Kategorie-Zeile. Level-2-Seiten zeigen den Zurück-Button.
 */
export function MobileHeader({ showBack }: { showBack: boolean }) {
  const navigate = useNavigate();
  const back = useBack();
  return (
    <div>
      <NavigationMobile
        product="vorteilsportal"
        logoFocus="cb"
        search="pill"
        showBack={showBack}
        onBack={back}
        companyLogo={<CompanyLogoPlaceholder label={company.name} />}
        searchPlaceholder={searchPlaceholder.mobile}
        onSearch={(query) => {
          if (query.trim()) navigate(paths.search(query.trim()));
        }}
        actions={<MobileHeaderActions />}
      />
      <CategoryChips />
    </div>
  );
}
