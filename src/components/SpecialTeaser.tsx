import { Button, Icon } from '@cb/ui';
import { adventSpecial } from '../data/portal';
import { hashHref, paths } from '../lib/paths';

/**
 * Special der Startseite zwischen Fullsize- und Bigsize-Bannern: Motiv im Fullsize-Bildformat
 * (318:151, `radius/16`) links, rechts Titel `heading/h3`, Text `body/medium` und Primary-CTA.
 * Mobil gestapelt.
 */
export function SpecialTeaser() {
  const href = hashHref(paths.special('adventskalender'));
  return (
    <section
      aria-labelledby="special-titel"
      className="grid grid-cols-1 items-center gap-space-16 rounded-32 border border-border-subtle bg-bg-surface p-space-16 md:grid-cols-2 md:gap-space-32"
    >
      <a href={href} tabIndex={-1} aria-hidden="true" className="block">
        <img
          src={adventSpecial.image}
          alt=""
          className="block aspect-[318/151] w-full rounded-16 object-cover"
        />
      </a>
      <div className="flex flex-col items-start gap-space-12">
        <h2 id="special-titel" className="cdx-type-heading-h3 text-text-primary">
          {adventSpecial.title}
        </h2>
        <p className="cdx-type-body-medium text-text-secondary">{adventSpecial.description}</p>
        <Button asChild iconRight={<Icon name="arrow-right" size="md" />}>
          <a href={href}>{adventSpecial.cta}</a>
        </Button>
      </div>
    </section>
  );
}
