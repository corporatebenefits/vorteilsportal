/**
 * Kopiert Text in die Zwischenablage. Zuerst über die Clipboard-API; ist sie nicht erlaubt (z. B. in einer eingebetteten
 * Vorschau), über ein unsichtbares Textfeld und `document.execCommand('copy')`. Liefert, ob das Kopieren gelang.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Fallback unten */
  }
  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    return ok;
  } catch {
    return false;
  }
}
