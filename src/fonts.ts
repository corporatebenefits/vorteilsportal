/**
 * Schriften selbst gehostet (@fontsource, nur Latin-Subset) statt über das Google-CDN:
 * kein Drittanbieter-Aufruf beim Seitenaufruf (DSGVO) und die Live-Preview bleibt eigenständig.
 * Schnitte nach den Textstilen des Regelwerks (§2): Montserrat 400–800, Open Sans 400/600/700.
 * Der Google-Fonts-Import aus @cb/ui/styles wird beim Build entfernt (vite.config.ts).
 */
import '@fontsource/montserrat/latin-400.css';
import '@fontsource/montserrat/latin-500.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/open-sans/latin-400.css';
import '@fontsource/open-sans/latin-600.css';
import '@fontsource/open-sans/latin-700.css';
