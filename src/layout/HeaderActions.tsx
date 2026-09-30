import type { ComponentPropsWithoutRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, IconButton } from '@cb/ui';
import { paths } from '../lib/paths';
import { useDialogs } from '../state/dialogs';
import { usePortalState } from '../state/portal';

/**
 * Meta-Button im Header. Figma (Live-Stand 29.09.2026, `navigation/desktop` und `navigation/mobile`):
 * `icon-button-glass` Theme=Dark — 32 pill, `surface/glass-dark` + `glass/blur`, 1px Kontur,
 * Glyphe 20 in `icon/inverse`. In @cb/ui 0.4.0 heißt das `IconButton variant="glassDark"`; der
 * dort eingebaute `HeaderIconButton` ist noch der ältere hellgraue Stand.
 */
function MetaButton(props: Omit<ComponentPropsWithoutRef<typeof IconButton>, 'variant' | 'size'>) {
  return <IconButton variant="glassDark" size="sm" {...props} />;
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
 * Meta-Buttons im Eck-Tab der Desktop-Navigation wie in Figma: Merkliste · Hilfe & FAQ · Feedback.
 * Profil kommt ab 1280 dazu — darunter würde der breitere Eck-Tab das mittige Suchfeld berühren.
 */
export function DesktopHeaderActions() {
  const navigate = useNavigate();
  const { openDialog } = useDialogs();
  return (
    <>
      <BookmarkButton />
      <MetaButton label="Hilfe & FAQ" icon={<Icon name="questionmark" size="md" />} onClick={() => openDialog('faq')} />
      <MetaButton label="Feedback geben" icon={<Icon name="feedback" size="md" />} onClick={() => openDialog('feedback')} />
      <MetaButton
        label="Mein Profil"
        icon={<Icon name="user" size="md" />}
        onClick={() => navigate(paths.profile)}
        className="hidden xl:inline-grid"
      />
    </>
  );
}

/** Mobile Navigation (Figma `navigation/mobile`, Vorteilsportal): Merkliste + Profil. */
export function MobileHeaderActions() {
  const navigate = useNavigate();
  return (
    <>
      <BookmarkButton />
      <MetaButton label="Mein Profil" icon={<Icon name="user" size="md" />} onClick={() => navigate(paths.profile)} />
    </>
  );
}
