import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { readJson, removeKey, writeJson } from '../lib/storage';

export interface PortalUser {
  email: string;
  firstName: string;
  lastName: string;
  portalId: string;
}

interface AuthValue {
  user: PortalUser | null;
  /** Zähler der Anmeldungen in diesem Browser: Mit jedem Login beginnt eine neue Sitzung (neue Gutscheincodes). */
  session: number;
  login: (user: PortalUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);
const STORAGE_KEY = 'user';

/** „max.mustermann@firma.de" → Max Mustermann (Prototyp: kein echtes Nutzerkonto). */
export function nameFromEmail(email: string): { firstName: string; lastName: string } {
  const local = email.split('@')[0] ?? '';
  const [first = '', ...rest] = local.split(/[._-]+/).filter(Boolean);
  const cap = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
  return { firstName: cap(first) || 'Gast', lastName: rest.map(cap).join(' ') };
}

/**
 * Anmeldung im Prototyp: Es wird nichts übertragen. Die Sitzung liegt nur im Browser der
 * Betrachtenden (localStorage), damit ein Neuladen nicht zum Login zurückführt.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PortalUser | null>(() => readJson<PortalUser | null>(STORAGE_KEY, null));

  const [session, setSession] = useState<number>(() => readJson<number>('login-session', 0));
  const login = useCallback((next: PortalUser) => {
    setUser(next);
    writeJson(STORAGE_KEY, next);
    setSession((current) => {
      writeJson('login-session', current + 1);
      return current + 1;
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    removeKey(STORAGE_KEY);
  }, []);

  const value = useMemo(() => ({ user, session, login, logout }), [user, session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth braucht <AuthProvider>');
  return value;
}
