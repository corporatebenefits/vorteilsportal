import type { ReactNode } from 'react';

/** Macht Webadressen (https://…) in gelieferten Angebotstexten zu Links; der übrige Text bleibt unverändert. */
export function linkify(text: string): ReactNode {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  if (parts.length === 1) return text;
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <a key={index} href={part} target="_blank" rel="noreferrer noopener" className="break-words text-inherit underline">
        {part}
      </a>
    ) : (
      part
    ),
  );
}
