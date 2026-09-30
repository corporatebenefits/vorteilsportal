import type { ReactNode } from 'react';
import { DragSheet, Modal, ModalFooter, type DragSheetHeight } from '@cb/ui';
import { useIsDesktop } from '../lib/useMediaQuery';

interface ResponsiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Aktionen: Desktop rechtsbündig (`ModalFooter`), mobil volle Breite unter dem Inhalt. */
  footer?: ReactNode;
  sheetHeight?: DragSheetHeight;
}

/**
 * Overlays nach Regelwerk §4.13: Desktop `modal` (zentriert, 480), mobil `drag-sheet` von unten.
 */
export function ResponsiveDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  sheetHeight = 'l',
}: ResponsiveDialogProps) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={description}
        className="max-h-[calc(100vh-var(--cdx-space-64))] overflow-y-auto"
      >
        {children}
        {footer ? <ModalFooter>{footer}</ModalFooter> : null}
      </Modal>
    );
  }

  return (
    <DragSheet open={open} onOpenChange={onOpenChange} title={title} description={description} height={sheetHeight}>
      <div className="flex min-h-full flex-col gap-space-24">
        <div className="flex flex-col gap-space-16">{children}</div>
        {footer ? <div className="mt-auto flex gap-space-8 [&>*]:flex-1">{footer}</div> : null}
      </div>
    </DragSheet>
  );
}
