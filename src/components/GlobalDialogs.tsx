import { useState } from 'react';
import { Button, Checkbox, Rating, Textarea } from '@cb/ui';
import { useDialogs } from '../state/dialogs';
import { useToast } from '../state/toast';
import { ResponsiveDialog } from './ResponsiveDialog';
import { FaqContent } from './FaqContent';

function FeedbackDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState(false);

  const reset = () => {
    setRating(0);
    setMessage('');
    setReply(false);
  };

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          reset();
          onClose();
        }
      }}
      title="Feedback geben"
      description="Wie gefällt Ihnen das Vorteilsportal? Ihre Rückmeldung hilft uns, es weiter zu verbessern."
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              reset();
              onClose();
            }}
          >
            Abbrechen
          </Button>
          <Button
            disabled={rating === 0}
            onClick={() => {
              toast({ variant: 'success', description: 'Danke für Ihr Feedback! Im Prototyp wird nichts übertragen.' });
              reset();
              onClose();
            }}
          >
            Feedback senden
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-start gap-space-8">
        <span id="feedback-rating" className="cdx-type-label-strong text-text-primary">
          Ihre Bewertung
        </span>
        <Rating size="lg" value={rating} onValueChange={setRating} aria-labelledby="feedback-rating" />
      </div>
      <Textarea
        id="feedback-message"
        label="Ihre Nachricht (optional)"
        placeholder="Was können wir besser machen?"
        value={message}
        onValueChange={setMessage}
        maxLength={500}
        counter
      />
      <Checkbox id="feedback-reply" label="Ich freue mich über eine Antwort per E-Mail" checked={reply} onCheckedChange={(v) => setReply(v === true)} />
    </ResponsiveDialog>
  );
}

/** Dialoge, die der Header (Hilfe & FAQ, Feedback) und der Footer öffnen. */
export function GlobalDialogs() {
  const { open, closeDialog } = useDialogs();
  return (
    <>
      <ResponsiveDialog
        open={open === 'faq'}
        onOpenChange={(next) => {
          if (!next) closeDialog();
        }}
        title="Hilfe & FAQ"
        // Desktop: Panel von rechts statt eines Modals.
        side
      >
        <FaqContent />
      </ResponsiveDialog>
      <FeedbackDialog open={open === 'feedback'} onClose={closeDialog} />
    </>
  );
}
