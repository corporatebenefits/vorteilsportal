import { useEffect, useRef, useState } from 'react';
import { Icon, IconButton } from '@cb/ui';

/**
 * Sprungmarken (Detailseite, gegliederte Angebotsliste): sehen aus wie Tabs (Unterstrich am gewählten Punkt), blenden aber nichts aus –
 * alle Abschnitte stehen untereinander, ein Klick springt zum Abschnitt. Ohne eigene Fläche.
 */
export function Sprungmarken({
  items,
  label = 'Abschnitte',
  className = '',
}: {
  items: { id: string; label: string }[];
  label?: string;
  className?: string;
}) {
  const [active, setActive] = useState(items[0]?.id);
  const barRef = useRef<HTMLElement>(null);
  // Die Leiste dockt beim Scrollen direkt unter Kopf- und Kategorie-Zeile an; der gewählte Punkt folgt dem
  // Abschnitt, der gerade oben im Fenster steht.
  const [top, setTop] = useState(132);
  const ids = items.map((item) => item.id).join(',');
  useEffect(() => {
    const measure = () => {
      // Unterkante der angedockten Navigation: Unter 1000 px dockt die erste Kopfzeile nicht an (`--cdx-group-nav-head-row`).
      const header = document.querySelector<HTMLElement>('header.cdx-group-nav');
      const headRow = header ? parseFloat(getComputedStyle(header).getPropertyValue('--cdx-group-nav-head-row')) || 0 : 0;
      // Exakte (nicht gerundete) Höhe, abgerundet und um 1 px unter die Navigation geschoben: Bei Zoomstufen mit
      // halben Pixeln bliebe sonst ein Haarspalt zwischen Navigation und Leiste. Die Navigation liegt darüber.
      // Haftet die Navigation nicht (Desktop: sie scrollt mit dem Inhalt weg), dockt die Leiste ganz oben im Fenster an.
      const docks = header ? getComputedStyle(header).position === 'sticky' : false;
      const offset = header && docks ? Math.max(0, Math.floor(header.getBoundingClientRect().height - headRow) - 1) : 0;
      setTop(offset);
      const bar = barRef.current?.offsetHeight ?? 48;
      document.documentElement.style.setProperty('--cb-anchor-offset', `${offset + bar}px`);
      return offset + bar;
    };
    let line = measure();
    const onScroll = () => {
      // Am Seitenende gilt der letzte Abschnitt, auch wenn er die Linie nicht mehr erreicht.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = ids.split(',')[0];
      for (const id of ids.split(',')) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line + 32) current = id;
      }
      void atEnd;
      setActive(current);
      // Angedockt, sobald die Leiste ihre Haftposition erreicht hat – dann wirft sie einen leichten Schatten nach unten.
      const barEl = barRef.current;
      if (barEl) barEl.toggleAttribute('data-docked', window.scrollY > 0 && barEl.getBoundingClientRect().top <= (parseFloat(getComputedStyle(barEl).top) || 0) + 1);
    };
    const onResize = () => {
      line = measure();
      onScroll();
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    // Ändert die Navigation ihre Höhe (Logo oder Schrift geladen, Zeile umgebrochen), rückt die Leiste nach.
    const header = document.querySelector<HTMLElement>('header.cdx-group-nav');
    const observer = header && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    if (header) observer?.observe(header);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [ids]);
  // Kommt die ausgeblendete Kopfzeile (unter 1000) zurück, gleitet sie verzögert herein. Die Leiste folgt dabei ihrer
  // Unterkante Bild für Bild, statt sofort an ihre Endposition zu springen – sonst entstünde dazwischen ein Spalt, durch
  // den der Inhalt blitzt.
  const topRef = useRef(top);
  topRef.current = top;
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      const bar = barRef.current;
      const header = document.querySelector<HTMLElement>('header.cdx-group-nav');
      if (!bar || !header || root.hasAttribute('data-nav-hidden')) {
        if (bar) bar.style.top = `${topRef.current}px`;
        return;
      }
      const end = performance.now() + 1100;
      const step = () => {
        const bottom = Math.floor(header.getBoundingClientRect().bottom) - 1;
        bar.style.top = `${Math.max(0, Math.min(topRef.current, bottom))}px`;
        if (performance.now() < end) frame = requestAnimationFrame(step);
        else bar.style.top = `${topRef.current}px`;
      };
      step();
    });
    observer.observe(root, { attributes: true, attributeFilter: ['data-nav-hidden'] });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  // Bei vielen Punkten scrollt die Leiste horizontal: Der gewählte Punkt wird in den sichtbaren Bereich geholt.
  useEffect(() => {
    const list = barRef.current?.querySelector('ul');
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !link) return;
    const left = link.offsetLeft - list.offsetLeft;
    if (left < list.scrollLeft || left + link.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
    }
  }, [active]);
  // Passen nicht alle Punkte in die Leiste, zeigen Pfeile am Rand, dass es weitergeht (wie in der Kategorie-Zeile der
  // Kopfzeile); ein Klick blättert um etwa eine Leistenbreite.
  const [more, setMore] = useState({ left: false, right: false });
  useEffect(() => {
    const list = barRef.current?.querySelector('ul');
    if (!list) return;
    const update = () => {
      const left = list.scrollLeft > 4;
      const right = list.scrollLeft + list.clientWidth < list.scrollWidth - 4;
      setMore((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };
    update();
    list.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(list);
    return () => {
      list.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [ids]);
  const page = (direction: 1 | -1) => {
    const list = barRef.current?.querySelector('ul');
    if (!list) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: direction * Math.max(160, list.clientWidth - 120), behavior: reduce ? 'auto' : 'smooth' });
  };
  const arrow = (direction: 1 | -1) => (
    <span
      className={`absolute inset-y-0 flex items-center bg-bg-canvas ${
        direction === 1
          ? 'right-0 pl-space-4 shadow-[-16px_0_12px_-4px_var(--cdx-color-bg-canvas)]'
          : 'left-0 pr-space-4 shadow-[16px_0_12px_-4px_var(--cdx-color-bg-canvas)]'
      }`}
    >
      <IconButton
        variant="tertiary"
        size="sm"
        label={direction === 1 ? 'Weitere Abschnitte anzeigen' : 'Vorherige Abschnitte anzeigen'}
        icon={<Icon name={direction === 1 ? 'chevron-right' : 'chevron-left'} size="sm" />}
        onClick={() => page(direction)}
      />
    </span>
  );
  return (
    <nav
      ref={barRef}
      aria-label={label}
      className={`cb-anchor-bar sticky z-[calc(var(--cdx-z-sticky)-2)] border-0 border-b border-solid border-divider-default bg-bg-canvas data-[docked]:shadow-[0_10px_14px_-10px_rgba(15,15,20,0.22)] ${className}`}
      style={{ top }}
    >
      <ul className="m-0 flex list-none gap-space-24 overflow-x-auto overflow-y-hidden p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              onClick={(event) => {
                // HashRouter: die Sprungmarke darf die Route nicht ändern.
                event.preventDefault();
                const section = document.getElementById(item.id);
                if (!section) return;
                // Der Abschnitt beginnt 16 px unter der angedockten Leiste – nie darunter verdeckt. Mobil blenden
                // Suche und Kategorien beim Herunterscrollen aus; die Leiste steht dann ganz oben.
                const bar = barRef.current?.offsetHeight ?? 48;
                const sectionTop = section.getBoundingClientRect().top + window.scrollY;
                const compact = window.matchMedia('(max-width: 999px)').matches;
                const docked = (hidden: boolean) => (hidden ? bar : top + bar) + 16;
                let target = sectionTop - docked(false);
                if (compact && target > window.scrollY) target = sectionTop - docked(true);
                window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
              }}
              className={`block border-0 border-b-[3px] border-solid py-space-16 cdx-type-label-button-m no-underline ${
                active === item.id
                  ? 'border-text-primary !font-extrabold text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      {more.left ? arrow(-1) : null}
      {more.right ? arrow(1) : null}
    </nav>
  );
}
