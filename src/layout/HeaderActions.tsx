import type { ComponentPropsWithoutRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, IconButton } from '@cb/ui';
import { paths } from '../lib/paths';
import { useDialogs } from '../state/dialogs';
import { usePortalState } from '../state/portal';

/**
 * Meta-Button im Kopf: `IconButton` Glass im Theme Dark, 40 hoch wie die übrigen Elemente der
 * `GroupNavigation` (dort für die eingebauten Meta-Buttons genauso gesetzt).
 */
function MetaButton(props: Omit<ComponentPropsWithoutRef<typeof IconButton>, 'variant' | 'theme' | 'size'>) {
  return <IconButton variant="glass" theme="dark" size="md" {...props} />;
}

/** Roter 8px-Punkt am Merkliste-Button (`status/error/300`). */
function BookmarkDot() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-space-0 top-space-0 h-space-8 w-space-8 rounded-pill bg-status-error-300"
    />
  );
}

function BookmarkButton() {
  const navigate = useNavigate();
  const { bookmarks } = usePortalState();
  const count = bookmarks.length;
  return (
    <span className="relative inline-flex">
      <MetaButton
        label={count > 0 ? `Merkliste, ${count} gespeichert` : 'Merkliste'}
        icon={<Icon name={count > 0 ? 'bookmark/filled' : 'bookmark/outline'} size="md" />}
        onClick={() => navigate(paths.bookmarks)}
      />
      {count > 0 ? <BookmarkDot /> : null}
    </span>
  );
}

/**
 * Meta-Buttons der `GroupNavigation` (Slot `metaActions`, steht in der Desktop- und in der mobilen
 * Kopfzeile): Merkliste · Hilfe & FAQ · Feedback · Profil. Mobil (unter 1000 px) wie bisher nur
 * Merkliste und Profil — Hilfe & FAQ und Feedback stehen dort im Footer.
 */
export function HeaderMetaActions() {
  const navigate = useNavigate();
  const { openDialog } = useDialogs();
  return (
    <>
      <BookmarkButton />
      <MetaButton
        label="Hilfe & FAQ"
        icon={<Icon name="questionmark" size="md" />}
        onClick={() => openDialog('faq')}
        className="hidden md:inline-grid"
      />
      <MetaButton
        label="Feedback geben"
        icon={<Icon name="feedback" size="md" />}
        onClick={() => openDialog('feedback')}
        className="hidden md:inline-grid"
      />
      <MetaButton label="Mein Profil" icon={<Icon name="user" size="md" />} onClick={() => navigate(paths.profile)} />
    </>
  );
}
