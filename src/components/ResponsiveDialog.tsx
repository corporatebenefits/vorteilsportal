import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { DragSheet, Icon, IconButton, Modal, ModalFooter, type DragSheetHeight } from '@cb/ui';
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
  /** Desktop: statt des zentrierten Modals ein Panel, das von rechts einfährt und über der Seite liegt. */
  side?: boolean;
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
  side = false,
}: ResponsiveDialogProps) {
  const isDesktop = useIsDesktop();

  if (isDesktop && side) {
    // Seitenpanel: volle Höhe am rechten Rand (480 breit), fährt von rechts ein; die Seite dahinter ist abgedunkelt.
    // Escape, Klick auf die Abdunklung und das X schließen. Kopf bleibt stehen, der Inhalt scrollt.
    return (
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="cb-side-scrim fixed inset-0 z-overlay bg-[rgba(15,15,20,0.45)]" />
          <Dialog.Content
            {...(description ? {} : { 'aria-describedby': undefined })}
            className="cb-side-panel fixed inset-y-0 right-0 z-overlay flex w-[480px] max-w-full flex-col bg-bg-surface text-text-primary shadow-[-16px_0_40px_-16px_rgba(15,15,20,0.35)] focus:outline-none"
          >
            <div className="flex shrink-0 items-start justify-between gap-space-16 border-0 border-b border-solid border-divider-default px-space-32 py-space-24">
              <div className="flex min-w-0 flex-col gap-space-4">
                <Dialog.Title className="m-0 cdx-type-heading-h2">{title}</Dialog.Title>
                {description ? <Dialog.Description className="m-0 cdx-type-body-medium text-text-secondary">{description}</Dialog.Description> : null}
              </div>
              <Dialog.Close asChild>
                <IconButton className="shrink-0" variant="secondary" size="md" label="Schließen" icon={<Icon name="close" size="md" />} />
              </Dialog.Close>
            </div>
            <div className="cb-thin-scroll flex min-h-0 flex-1 flex-col gap-space-16 overflow-y-auto px-space-32 py-space-24">{children}</div>
            {footer ? <div className="flex shrink-0 justify-end gap-space-8 border-0 border-t border-solid border-divider-default px-space-32 py-space-16">{footer}</div> : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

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
