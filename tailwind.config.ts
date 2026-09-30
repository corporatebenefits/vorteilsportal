import type { Config } from 'tailwindcss';
import cbPreset from '@cb/ui/tailwind-preset';

/**
 * Tailwind mit dem Preset des CDX-Designsystems: Farben, Radien, Abstände, Textstile und Effekte
 * heißen wie in Figma (`bg-bg-surface`, `rounded-16`, `gap-space-24`, `shadow-elevation-overlay`).
 * Die Bibliothek bringt Preflight, Tokens und Typografie in `@cb/ui/styles` mit — hier nur die
 * Utilities. Die Bibliotheks-Dateien stehen im `content`, damit alle Klassen in einer Reihenfolge
 * erzeugt werden (Basis vor responsiven Varianten).
 */
const config: Config = {
  presets: [cbPreset],
  content: ['./index.html', './src/**/*.{ts,tsx}', './node_modules/@cb/ui/dist/**/*.js'],
  corePlugins: { preflight: false },
};

export default config;
