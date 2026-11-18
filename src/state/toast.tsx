import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  type ToastProps,
} from '@cb/ui';
import { useIsDesktop } from '../lib/useMediaQuery';

/** @cb/ui exportiert `ToastVariant` nicht über den Index — daher aus den Props abgeleitet. */
type ToastVariant = NonNullable<ToastProps['variant']>;

export interface ToastInput {
  variant?: ToastVariant;
  title?: string;
  description: string;
  /** Eine einzige Gegenaktion, z. B. „Rückgängig" (Regelwerk §4.16). */
  action?: { label: string; onClick: () => void };
}

interface ToastItem extends ToastInput {
  id: number;
}

const ToastContext = createContext<((toast: ToastInput) => void) | null>(null);

/**
 * Toasts (Figma `toast`, §4.16): Rückmeldung auf eine gerade ausgeführte Aktion — gemerkt, kopiert,
 * gesendet. Desktop unten rechts (400), mobil unten mittig (358).
 */
export function ToastHost({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const isDesktop = useIsDesktop();

  const show = useCallback((toast: ToastInput) => {
    const id = nextId.current++;
    // Höchstens drei Toasts gleichzeitig — ältere weichen.
    setToasts((current) => [...current.slice(-2), { ...toast, id }]);
  }, []);

  const remove = (id: number) => setToasts((current) => current.filter((toast) => toast.id !== id));

  return (
    <ToastContext.Provider value={show}>
      <ToastProvider duration={5000} swipeDirection={isDesktop ? 'right' : 'down'} label="Benachrichtigung">
        {children}
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            variant={toast.variant ?? 'success'}
            viewport={isDesktop ? 'desktop' : 'mobile'}
            defaultOpen
            // Die Meldung verschwindet nach einigen Sekunden von selbst (Fehler bleiben etwas länger stehen); das X
            // schließt sofort. Erfolgs- und Fehlermeldungen haben keinen Rand; das Icon steht oben auf Höhe der ersten Zeile.
            duration={toast.variant === 'error' ? 8000 : 5000}
            className={`cb-toast ${(toast.variant ?? 'success') === 'success' || toast.variant === 'error' ? 'cb-toast--plain' : ''}`}
            onOpenChange={(open) => {
              if (!open) remove(toast.id);
            }}
          >
            {toast.title ? <ToastTitle>{toast.title}</ToastTitle> : null}
            <ToastDescription>{toast.description}</ToastDescription>
            {toast.action ? (
              <ToastAction altText={toast.action.label} onClick={toast.action.onClick}>
                {toast.action.label}
              </ToastAction>
            ) : null}
            <ToastClose />
          </Toast>
        ))}
        <ToastViewport
          // Desktop: unter der Kopfzeile, damit Merkliste, Kontakt und Profil bedienbar bleiben.
          className={isDesktop ? '!top-[72px]' : 'inset-x-0 pb-[calc(env(safe-area-inset-bottom,0px)+var(--cdx-space-16))] items-center'}
        />
      </ToastProvider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast braucht <ToastHost>');
  return useMemo(() => show, [show]);
}
