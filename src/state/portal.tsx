import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { readJson, writeJson } from '../lib/storage';
import { findOffer } from '../data/offers';
import { useToast } from './toast';

/**
 * Nutzerzustand des Portals: Merkliste, generierte Vorteilscodes (pro Option nur einmal —
 * Regelwerk §4.17 Kaufoption), Bewertungen und die Premium-Deal-Erinnerung. Alles bleibt im
 * Browser der Betrachtenden.
 */
interface PortalState {
  bookmarks: string[];
  isBookmarked: (offerId: string) => boolean;
  toggleBookmark: (offerId: string, name?: string) => void;
  codes: Record<string, true>;
  markCodeGenerated: (key: string) => void;
  ratings: Record<string, number>;
  rate: (offerId: string, value: number) => void;
  premiumReminder: boolean;
  /** Dunkle Kopfnavigation (Jet Black) statt der weißen – persönliche Einstellung, Standard: hell. */
  headerDark: boolean;
  setHeaderDark: (on: boolean) => void;
  setPremiumReminder: (on: boolean) => void;
}

const PortalContext = createContext<PortalState | null>(null);

function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readJson<T>(key, fallback));
  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      setValue((current) => {
        const resolved = typeof next === 'function' ? (next as (current: T) => T)(current) : next;
        writeJson(key, resolved);
        return resolved;
      });
    },
    [key]
  );
  return [value, update] as const;
}

export function PortalStateProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [bookmarks, setBookmarks] = usePersisted<string[]>('bookmarks', []);
  const [codes, setCodes] = usePersisted<Record<string, true>>('codes', {});
  const [ratings, setRatings] = usePersisted<Record<string, number>>('ratings', {});
  const [premiumReminder, setPremiumReminderState] = usePersisted<boolean>('premium-reminder', false);
  const [headerDark, setHeaderDark] = usePersisted<boolean>('header-dark', false);

  const isBookmarked = useCallback((offerId: string) => bookmarks.includes(offerId), [bookmarks]);

  const toggleBookmark = useCallback(
    (offerId: string, displayName?: string) => {
      const name = displayName ?? findOffer(offerId)?.brand ?? 'Das Angebot';
      const wasBookmarked = bookmarks.includes(offerId);
      setBookmarks((current) =>
        current.includes(offerId) ? current.filter((id) => id !== offerId) : [...current, offerId]
      );
      toast(
        wasBookmarked
          ? {
              variant: 'info',
              description: `${name} wurde von der Merkliste entfernt.`,
              action: {
                label: 'Rückgängig',
                onClick: () => setBookmarks((current) => (current.includes(offerId) ? current : [...current, offerId])),
              },
            }
          : { variant: 'success', description: `${name} ist jetzt auf Ihrer Merkliste.` }
      );
    },
    [bookmarks, setBookmarks, toast]
  );

  const markCodeGenerated = useCallback(
    (key: string) => setCodes((current) => ({ ...current, [key]: true })),
    [setCodes]
  );

  const rate = useCallback(
    (offerId: string, value: number) => {
      setRatings((current) => ({ ...current, [offerId]: value }));
      if (value > 0) {
        toast({ variant: 'success', description: `Danke für Ihre Bewertung: ${value} von 5 Sternen.` });
      }
    },
    [setRatings, toast]
  );

  const setPremiumReminder = useCallback(
    (on: boolean) => {
      setPremiumReminderState(on);
      toast(
        on
          ? {
              variant: 'success',
              description: 'Erinnerung eingeschaltet. Sie erfahren es als Erstes, wenn der nächste Premium Deal startet.',
            }
          : { variant: 'info', description: 'Erinnerung ausgeschaltet.' }
      );
    },
    [setPremiumReminderState, toast]
  );

  const value = useMemo<PortalState>(
    () => ({
      bookmarks,
      isBookmarked,
      toggleBookmark,
      codes,
      markCodeGenerated,
      ratings,
      rate,
      premiumReminder,
      setPremiumReminder,
      headerDark,
      setHeaderDark,
    }),
    [bookmarks, isBookmarked, toggleBookmark, codes, markCodeGenerated, ratings, rate, premiumReminder, setPremiumReminder, headerDark, setHeaderDark]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortalState() {
  const value = useContext(PortalContext);
  if (!value) throw new Error('usePortalState braucht <PortalStateProvider>');
  return value;
}
