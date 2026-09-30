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

  const login = useCallback((next: PortalUser) => {
    setUser(next);
    writeJson(STORAGE_KEY, next);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    removeKey(STORAGE_KEY);
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth braucht <AuthProvider>');
  return value;
}
