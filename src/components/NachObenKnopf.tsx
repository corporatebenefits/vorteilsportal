import { Icon, IconButton } from '@cb/ui';
import { useEffect, useState } from 'react';

/**
 * Schwebender „Nach oben“-Knopf unten rechts. Er blendet sich langsam ein, sobald die Seitennavigation (`[data-start-aside]`)
 * nach oben aus dem Bild gescrollt ist; unter 1100 px, wo die Seitennavigation unter dem Inhalt steht, nach einer
 * Bildschirmhöhe. Danach bleibt er bis zum Seitenende stehen und hält dabei Abstand zur App-Bewerbung und zum Footer.
 */
export function NachObenKnopf() {
  const [sichtbar, setSichtbar] = useState(false);
  const [unten, setUnten] = useState(24);

  useEffect(() => {
    let frame = 0;
    const pruefen = () => {
      frame = 0;
      const aside = document.querySelector<HTMLElement>('[data-start-aside]');
      const daneben = window.matchMedia('(min-width: 1100px)').matches;
      const schwelle = daneben && aside ? aside.getBoundingClientRect().bottom <= 0 : window.scrollY > window.innerHeight;
      setSichtbar(schwelle);
      const ende = document.querySelector<HTMLElement>('.cb-app-promo');
      const oben = ende ? ende.getBoundingClientRect().top : Infinity;
      setUnten(Math.max(24, window.innerHeight - oben + 24));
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

  return (
    <div
      className="cb-nach-oben fixed right-space-16 z-sticky sm:right-space-24"
      style={{ bottom: unten }}
      data-sichtbar={sichtbar || undefined}
      aria-hidden={!sichtbar}
    >
      <IconButton
        variant="secondary"
        size="lg"
        label="Nach oben"
        tabIndex={sichtbar ? 0 : -1}
        icon={<Icon name="arrow-up" size="md" />}
        onClick={() => {
          const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: 0, behavior: ruhig ? 'auto' : 'smooth' });
        }}
      />
    </div>
  );
}
