import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type DialogKind = 'faq' | 'feedback';

interface DialogState {
  open: DialogKind | null;
  openDialog: (kind: DialogKind) => void;
  closeDialog: () => void;
}

const DialogContext = createContext<DialogState | null>(null);

/** Globale Dialoge aus dem Header (Hilfe & FAQ, Feedback). */
export function DialogProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<DialogKind | null>(null);
  const value = useMemo(() => ({ open, openDialog: setOpen, closeDialog: () => setOpen(null) }), [open]);
  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
}

export function useDialogs() {
  const value = useContext(DialogContext);
  if (!value) throw new Error('useDialogs braucht <DialogProvider>');
  return value;
}
