/**
 * Nachgebildete iOS-Tastatur (deutsches Layout) für die Vorschau: zeigt im schmalen Viewport, wie viel Platz die
 * Bildschirmtastatur eines iPhones unter der Vollbild-Suche einnimmt. Sie erscheint nur auf Geräten mit Maus – auf
 * einem echten Telefon kommt die Tastatur des Systems. Die Tasten tippen tatsächlich in das Suchfeld.
 * Farben und Maße sind dem iOS-Vorbild nachempfunden und bewusst keine CDX-Tokens (reines Vorschau-Hilfsmittel).
 */
const ROWS = ['qwertzuiopü', 'asdfghjklöä', 'yxcvbnm'];
const KEY = 'flex h-[42px] cursor-pointer items-center justify-center rounded-[5px] border-0 bg-white p-0 text-[22px] font-normal leading-none text-black shadow-[0_1px_0_rgba(0,0,0,0.35)] active:bg-[#B3B8C1]';
const FN = 'flex h-[42px] cursor-pointer items-center justify-center rounded-[5px] border-0 bg-[#ABB0BA] p-0 text-[16px] leading-none text-black shadow-[0_1px_0_rgba(0,0,0,0.35)] active:bg-white';

export function MockKeyboard({ onKey, onBackspace, onEnter, enterLabel = 'Suchen' }: { onKey: (char: string) => void; onBackspace: () => void; onEnter: () => void; enterLabel?: string }) {
  // `mousedown` + `preventDefault`: Das Suchfeld behält den Fokus, während getippt wird.
  const press = (action: () => void) => (event: React.MouseEvent) => {
    event.preventDefault();
    action();
  };
  return (
    <div
      aria-hidden="true"
      className="hidden shrink-0 select-none flex-col gap-[11px] bg-[#D1D4DB] px-[3px] pb-space-8 pt-[8px] font-[system-ui,-apple-system,'SF_Pro_Text',sans-serif] [@media(hover:hover)_and_(pointer:fine)]:max-sm:flex"
    >
      {ROWS.map((row, index) => (
        <div key={row} className="flex justify-center gap-[5px]">
          {index === 2 ? (
            <button type="button" tabIndex={-1} className={`${FN} mr-[8px] w-[42px]`} onMouseDown={press(() => undefined)}>
              ⇧
            </button>
          ) : null}
          {[...row].map((char) => (
            <button key={char} type="button" tabIndex={-1} className={`${KEY} min-w-0 flex-1 basis-0`} style={{ maxWidth: 34 }} onMouseDown={press(() => onKey(char))}>
              {char}
            </button>
          ))}
          {index === 2 ? (
            <button type="button" tabIndex={-1} className={`${FN} ml-[8px] w-[42px]`} onMouseDown={press(onBackspace)}>
              ⌫
            </button>
          ) : null}
        </div>
      ))}
      <div className="flex gap-[5px] px-[1px]">
        <button type="button" tabIndex={-1} className={`${FN} w-[44px]`} onMouseDown={press(() => undefined)}>
          123
        </button>
        <button type="button" tabIndex={-1} className={`${FN} w-[44px] text-[20px]`} onMouseDown={press(() => undefined)}>
          ☺
        </button>
        <button type="button" tabIndex={-1} className={`${KEY} flex-1 !text-[16px]`} onMouseDown={press(() => onKey(' '))}>
          Leerzeichen
        </button>
        <button type="button" tabIndex={-1} className="flex h-[42px] w-[92px] cursor-pointer items-center justify-center rounded-[5px] border-0 bg-[#007AFF] p-0 text-[16px] leading-none text-white shadow-[0_1px_0_rgba(0,0,0,0.35)]" onMouseDown={press(onEnter)}>
          {enterLabel}
        </button>
      </div>
      {/* Home-Indikator */}
      <div className="mx-auto mt-[14px] h-[5px] w-[134px] rounded-full bg-black" />
    </div>
  );
}
