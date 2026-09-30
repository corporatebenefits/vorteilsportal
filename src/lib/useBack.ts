import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths } from './paths';

/**
 * Zurück im Verlauf — außer die Seite wurde direkt aufgerufen (erster Eintrag, Schlüssel `default`):
 * dann zur Startseite statt aus dem Portal heraus.
 */
export function useBack() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(() => {
    if (location.key === 'default') navigate(paths.home, { replace: true });
    else navigate(-1);
  }, [location.key, navigate]);
}
