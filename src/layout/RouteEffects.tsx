import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDialogs } from '../state/dialogs';

/**
 * Router-Nebenwirkungen:
 * - Bibliotheks-Komponenten rendern echte Anker (`href="#/…"`, z. B. Footer, Sidebar-Bausteine).
 *   Klicks darauf laufen hier über den Router — so funktioniert dasselbe Markup mit Hash-Routing
 *   (GitHub Pages, lokal) und mit Memory-Routing (Live-Preview).
 * - `#/aktion/<name>` öffnet Dialoge statt zu navigieren (Footer „Feedback geben").
 * - Beim Seitenwechsel springt die Ansicht nach oben.
 */
export function RouteEffects() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { openDialog } = useDialogs();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.('a[href]');
      const href = anchor?.getAttribute('href') ?? '';
      if (!href.startsWith('#/')) return;
      event.preventDefault();
      const path = href.slice(1);
      if (path === '/aktion/feedback') openDialog('feedback');
      else if (path === '/aktion/hilfe') openDialog('faq');
      else navigate(path);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate, openDialog]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname]);

  return null;
}
