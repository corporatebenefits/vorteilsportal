import { useState } from 'react';
import { Button, Checkbox, Input, Rating, Select, Textarea } from '@cb/ui';
import { useAuth } from '../state/auth';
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

/** Themen der Kontaktaufnahme; die Auswahl ordnet die Meldung bei corporate benefits zu. */
const CONTACT_TOPICS = [
  { value: 'fehler', label: 'Technischer Fehler im Portal' },
  { value: 'angebot', label: 'Angebot oder Gutscheincode' },
  { value: 'konto', label: 'Konto und Anmeldung' },
  { value: 'newsletter', label: 'Newsletter und Benachrichtigungen' },
  { value: 'sonstiges', label: 'Sonstiges' },
];

/**
 * Nach dem Login öffnet das Headset-Symbol der Kopfzeile kein FAQ mehr, sondern die Kontaktaufnahme mit corporate
 * benefits: ein Problem oder einen Fehler melden – mit Thema, Betreff und Beschreibung. Gesendet wird im Prototyp nichts.
 */
function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const { user } = useAuth();
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const errors = {
    topic: topic ? undefined : 'Bitte wählen Sie ein Thema.',
    subject: subject.trim() ? undefined : 'Bitte geben Sie einen Betreff an.',
    message: message.trim().length >= 10 ? undefined : 'Bitte beschreiben Sie Ihr Anliegen in mindestens 10 Zeichen.',
  };
  const close = () => {
    setTopic('');
    setSubject('');
    setMessage('');
    setSubmitted(false);
    onClose();
  };
  const send = () => {
    setSubmitted(true);
    if (errors.topic || errors.subject || errors.message) return;
    toast({ variant: 'success', title: 'Nachricht gesendet', description: 'Vielen Dank! Im Prototyp wird nichts übertragen.' });
    close();
  };
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
      title="Problem melden"
      description="Etwas funktioniert nicht oder Sie haben ein Anliegen? Schreiben Sie uns – das Team von corporate benefits meldet sich bei Ihnen."
      side
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Abbrechen
          </Button>
          <Button onClick={send}>Nachricht senden</Button>
        </>
      }
    >
      <div className="flex flex-col gap-space-4">
        <Select id="kontakt-thema" label="Thema" placeholder="Thema auswählen" options={CONTACT_TOPICS} value={topic} onValueChange={setTopic} error={submitted && Boolean(errors.topic)} />
        {submitted && errors.topic ? (
          <p role="alert" className="m-0 px-space-12 cdx-type-body-small text-status-error-400">
            {errors.topic}
          </p>
        ) : null}
      </div>
      <Input
        id="kontakt-betreff"
        label="Betreff"
        placeholder="Worum geht es?"
        maxLength={100}
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        error={submitted ? errors.subject : undefined}
      />
      <Textarea
        id="kontakt-beschreibung"
        label="Beschreibung"
        placeholder="Was ist passiert? Auf welcher Seite, bei welchem Angebot?"
        value={message}
        onValueChange={setMessage}
        maxLength={1000}
        counter
        error={submitted ? errors.message : undefined}
      />
      {user?.email ? (
        <p className="m-0 cdx-type-body-small text-text-secondary">Die Antwort geht an {user.email}.</p>
      ) : null}
    </ResponsiveDialog>
  );
}

/** Dialoge, die der Header (vor dem Login Hilfe & FAQ, danach „Problem melden"; Feedback) und der Footer öffnen. */
export function GlobalDialogs() {
  const { open, closeDialog } = useDialogs();
  const { user } = useAuth();
  return (
    <>
      <ContactDialog open={open === 'faq' && Boolean(user)} onClose={closeDialog} />
      <ResponsiveDialog
        open={open === 'faq' && !user}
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
