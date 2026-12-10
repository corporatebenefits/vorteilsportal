/**
 * @cb/ui 0.7.1 öffnet das Mega-Menü der Kategorie-Zeile per Hover erst ab 1280 px (fest eingebaute Abfrage
 * `(min-width: 1280px)` in der Kategorie-Navigation). Im Portal stehen alle Punkte schon ab 1000 px in einer Reihe;
 * das Mega-Menü soll dort genauso per Hover erscheinen. Bis die Bibliothek die Schwelle als Prop anbietet, wird genau
 * diese eine Abfrage auf 1000 px umgeschrieben. Alle anderen Abfragen bleiben unberührt.
 */
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const original = window.matchMedia.bind(window);
  window.matchMedia = (query: string) => original(query === '(min-width: 1280px)' ? '(min-width: 1000px)' : query);
}

export {};
