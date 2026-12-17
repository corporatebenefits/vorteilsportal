import { Button, Icon } from '@cb/ui';
import { useEffect, useRef, useState } from 'react';

/**
 * „Nach oben“ der Startseite – ein einziger Knopf: Er steht am Ende der Bigsize-Banner und läuft vorher mit
 * `position: sticky` unten mit – waagerecht am rechten Viewport-Rand. Ab dem Ende der Seitennavigation (`[data-start-aside]`)
 * blendet er langsam ein; am Ende der Banner kommt er an seinem Platz an und bleibt dort stehen.
 *
 * - Ab 760 px: Secondary Button mit Text „Nach oben“ (Fläche in Canvas-Farbe, damit die Kontur über Bildern lesbar bleibt).
 * - Darunter dezenter: Beim Mitlaufen nur das Icon (40 px) und nur, solange nach oben gescrollt wird – beim Lesen nach
 *   unten verschwindet er. An seinem Platz am Ende der Banner zeigt er wieder den Text.
 */
export function NachObenKnopf() {
  const ref = useRef<HTMLDivElement>(null);
  const [sichtbar, setSichtbar] = useState(false);
  const [angekommen, setAngekommen] = useState(false);

  useEffect(() => {
    let frame = 0;
    let letztesY = window.scrollY;
    let hoch = false;
    const pruefen = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const y = window.scrollY;
      if (Math.abs(y - letztesY) > 4) {
        hoch = y < letztesY;
        letztesY = y;
      }
      // Angekommen: Der Platz am Ende der Banner liegt über der Mitlauf-Position (24 px über dem unteren Rand).
      const platz = el.parentElement?.getBoundingClientRect().bottom ?? Infinity;
      const da = platz <= window.innerHeight - 24.5;
      const aside = document.querySelector<HTMLElement>('[data-start-aside]');
      const desktop = window.matchMedia('(min-width: 1100px)').matches;
      const weit = desktop && aside ? aside.getBoundingClientRect().bottom <= 0 : y > window.innerHeight;
      const mobil = !window.matchMedia('(min-width: 760px)').matches;
      // Waagerecht: an den rechten Viewport-Rand (ohne Scrollleiste), 24 bzw. auf dem Smartphone 16 Abstand.
      const platzEl = el.parentElement;
      if (platzEl) {
        const rand = document.documentElement.clientWidth - (mobil ? 16 : 24);
        platzEl.style.setProperty('--cb-nach-oben-dx', `${Math.round(rand - platzEl.getBoundingClientRect().right)}px`);
      }
      setAngekommen(da);
      setSichtbar(da || (weit && (!mobil || hoch)));
    };
    const planen = () => {
      if (!frame) frame = requestAnimationFrame(pruefen);
    };
    pruefen();
    window.addEventListener('scroll', planen, { passive: true });
    window.addEventListener('resize', planen);
    return () => {
      window.removeEventListener('scroll', planen);
      window.removeEventListener('resize', planen);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const nachOben = () => {
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: ruhig ? 'auto' : 'smooth' });
  };

  return (
    // Der Platz am Ende der Banner; der Knopf darin klebt beim Scrollen unten (24 px Abstand).
    <div className="cb-nach-oben-platz pointer-events-none sticky bottom-space-24 z-sticky flex justify-end">
      <div ref={ref} className="cb-nach-oben pointer-events-auto" data-sichtbar={sichtbar || undefined} data-angekommen={angekommen || undefined}>
        <Button
          variant="secondary"
          size="md"
          aria-label="Nach oben"
          tabIndex={sichtbar ? 0 : -1}
          iconLeft={<Icon name="arrow-up" size="sm" />}
          onClick={nachOben}
        >
          <span className="cb-nach-oben-text">Nach oben</span>
        </Button>
      </div>
    </div>
  );
}
