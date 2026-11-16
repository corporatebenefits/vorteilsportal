import { useEffect, useState } from 'react';

export type Language = 'de' | 'en';
const KEY = 'cb-vorteilsportal-sprache';
const EVENT = 'cb-sprache';

const read = (): Language => {
  try {
    return window.localStorage.getItem(KEY) === 'en' ? 'en' : 'de';
  } catch {
    return 'de';
  }
};

/**
 * Gewählte Sprache des Portals (Deutsch als Standard), im Browser gespeichert. Der Wechsel steht auf dem
 * Login-Screen; übersetzt ist bisher der Login-Screen selbst – die Seiten nach dem Login sind deutsch.
 */
export function useLanguage(): [Language, (language: Language) => void] {
  const [language, setLanguage] = useState<Language>(read);
  useEffect(() => {
    const sync = () => setLanguage(read());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const change = (next: Language) => {
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // Speicher nicht verfügbar (privates Fenster): Die Wahl gilt dann nur für diese Sitzung.
    }
    setLanguage(next);
    window.dispatchEvent(new Event(EVENT));
  };
  return [language, change];
}
