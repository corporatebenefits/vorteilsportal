import { linkify } from '../lib/linkify';
import type { OfferFaq } from '../data/offers';

/**
 * Antwort einer Angebots-FAQ: Fließtext in einem oder mehreren Absätzen und/oder eine Aufzählung. Lange Bedingungen
 * (mehrere Absätze) bleiben so lesbar gegliedert.
 */
export function FaqAnswer({ faq, className }: { faq: OfferFaq; className?: string }) {
  const paragraphs = faq.answer === undefined ? [] : Array.isArray(faq.answer) ? faq.answer : [faq.answer];
  return (
    <div className={`flex flex-col gap-space-12 ${className ?? ''}`}>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="m-0">
          {linkify(paragraph)}
        </p>
      ))}
      {faq.list && faq.list.length > 0 ? (
        <ul className="m-0 flex list-disc flex-col gap-space-4 pl-space-20">
          {faq.list.map((entry) => (
            <li key={entry}>{linkify(entry)}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
