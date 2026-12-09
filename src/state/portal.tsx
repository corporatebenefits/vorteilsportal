import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { readJson, writeJson } from '../lib/storage';
import { findOffer } from '../data/offers';
import { useToast } from './toast';
import { useAuth } from './auth';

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
  /** Rabattcode der laufenden Sitzung: Mit jedem Login gibt es einen neuen Code (gleiches Präfix, neue Endung). */
  codeFor: (key: string, base: string) => string;
  ratings: Record<string, number>;
  rate: (offerId: string, value: number) => void;
  premiumReminder: boolean;
  /** Dunkle Kopfnavigation (Jet Black) statt der weißen – persönliche Einstellung, Standard: hell. */
  headerDark: boolean;
  setHeaderDark: (on: boolean) => void;
  setPremiumReminder: (on: boolean) => void;
}

/**
 * Code einer Sitzung: Das Präfix des Angebots bleibt (z. B. `CB-FOSS-`), die Endung wird aus Option und Sitzung
 * abgeleitet – derselbe Code, solange die Sitzung läuft, ein neuer nach dem nächsten Login.
 */
export function sessionCode(base: string, key: string, session: number): string {
  if (session === 0) return base;
  const cut = base.lastIndexOf('-');
  if (cut < 0) return base;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 2166136261;
  for (const char of `${key}#${session}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  let suffix = '';
  for (let index = 0; index < base.length - cut - 1; index += 1) {
    suffix += alphabet[hash % alphabet.length];
    hash = Math.imul(hash ^ (hash >>> 13), 2654435761) >>> 0;
  }
  return `${base.slice(0, cut + 1)}${suffix}`;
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
  // Generierte Codes gelten nur für die laufende Sitzung: Mit jedem Login sind alle Optionen wieder offen.
  const { session } = useAuth();
  const [storedCodes, setStoredCodes] = usePersisted<{ session: number; keys: Record<string, true> }>('codes-v2', { session, keys: {} });
  const codes = useMemo(() => (storedCodes.session === session ? storedCodes.keys : {}), [storedCodes, session]);
  const setCodes = useCallback(
    (next: (current: Record<string, true>) => Record<string, true>) =>
      setStoredCodes((current) => ({ session, keys: next(current.session === session ? current.keys : {}) })),
    [session, setStoredCodes]
  );
  const codeFor = useCallback((key: string, base: string) => sessionCode(base, key, session), [session]);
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
      codeFor,
      ratings,
      rate,
      premiumReminder,
      setPremiumReminder,
      headerDark,
      setHeaderDark,
    }),
    [bookmarks, isBookmarked, toggleBookmark, codes, markCodeGenerated, codeFor, ratings, rate, premiumReminder, setPremiumReminder, headerDark, setHeaderDark]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortalState() {
  const value = useContext(PortalContext);
  if (!value) throw new Error('usePortalState braucht <PortalStateProvider>');
  return value;
}
