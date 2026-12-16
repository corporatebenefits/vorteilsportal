import type { ReactNode } from 'react';
import { HashRouter, MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './state/auth';
import { ToastHost } from './state/toast';
import { PortalStateProvider } from './state/portal';
import { DialogProvider } from './state/dialogs';
import { RouteEffects } from './layout/RouteEffects';
import { RequireAuth } from './layout/RequireAuth';
import { PortalLayout } from './layout/PortalLayout';
import { Login } from './pages/Login';
import { Portalsuche } from './pages/Portalsuche';
import { Startseite } from './pages/Startseite';
import { Angebote } from './pages/Angebote';
import { Angebotsdetail } from './pages/Angebotsdetail';
import { Experiences } from './pages/Experiences';
import { testumgebung } from './lib/variante';
import { Karte } from './pages/Karte';
import { Merkliste } from './pages/Merkliste';
import { InfoSeite } from './pages/InfoSeite';
import { NotFound } from './pages/NotFound';

/**
 * Routing: Hash-Routing für statisches Hosting (GitHub Pages, lokal). Die Live-Preview läuft in
 * einem abgeschotteten Frame, der nur einfache Anker in der URL zulässt — dort navigiert der
 * Router im Speicher (`VITE_ROUTER=memory`, siehe `.env.artifact`).
 */
function Router({ children }: { children: ReactNode }) {
  return import.meta.env.VITE_ROUTER === 'memory' ? (
    <MemoryRouter>{children}</MemoryRouter>
  ) : (
    <HashRouter>{children}</HashRouter>
  );
}

export function AppRoutes() {
  return (
    <>
      <RouteEffects />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/portal" element={<Portalsuche />} />
        <Route element={<RequireAuth />}>
          <Route element={<PortalLayout />}>
            <Route index element={<Startseite />} />
            <Route path="angebote" element={<Angebote />} />
            <Route path="angebote/:kategorie" element={<Angebote />} />
            {/* Testumgebung: keine Produktwelten – Aufrufe führen zur Startseite. */}
            {testumgebung ? (
              <Route path="welt/*" element={<Navigate to="/" replace />} />
            ) : (
              <>
                <Route path="welt/experience" element={<Experiences />} />
                <Route path="welt/:id" element={<Angebote scope="welt" />} />
              </>
            )}
            <Route path="special/:id" element={<Angebote scope="special" />} />
            <Route path="angebot/:id" element={<Angebotsdetail />} />
            <Route path="karte" element={<Karte />} />
            <Route path="merkliste" element={<Merkliste />} />
            <Route path="info/:slug" element={<InfoSeite />} />
            <Route path="startseite" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastHost>
      <AuthProvider>
        <PortalStateProvider>
          <DialogProvider>{children}</DialogProvider>
        </PortalStateProvider>
      </AuthProvider>
    </ToastHost>
  );
}

export function App() {
  return (
    <AppProviders>
      <Router>
        <AppRoutes />
      </Router>
    </AppProviders>
  );
}
