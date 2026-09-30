import { useNavigate } from 'react-router-dom';
import { HeaderIconButton, Icon } from '@cb/ui';
import { paths } from '../lib/paths';
import { useDialogs } from '../state/dialogs';
import { usePortalState } from '../state/portal';

/** Roter 8px-Punkt am Merkliste-Button (Figma Top-Nav v2, `status/error/300`). */
function BookmarkDot() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-space-4 top-space-4 h-space-8 w-space-8 rounded-pill bg-status-error-300"
    />
  );
}

function BookmarkButton() {
  const navigate = useNavigate();
  const { bookmarks } = usePortalState();
  const count = bookmarks.length;
  return (
    <span className="relative inline-flex">
      <HeaderIconButton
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
      <HeaderIconButton label="Hilfe & FAQ" icon={<Icon name="questionmark" size="md" />} onClick={() => openDialog('faq')} />
      <HeaderIconButton label="Feedback geben" icon={<Icon name="feedback" size="md" />} onClick={() => openDialog('feedback')} />
      <HeaderIconButton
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
      <HeaderIconButton label="Mein Profil" icon={<Icon name="user" size="md" />} onClick={() => navigate(paths.profile)} />
    </>
  );
}
