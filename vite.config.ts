import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin as VitePlugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import type { PluginCreator } from 'postcss';
import tailwindConfig from './tailwind.config';

/**
 * Der Dark Mode von @cb/ui ist laut Regelwerk ein Platzhalter und hängt an `[data-theme="dark"]`.
 * Genau dieses Attribut setzen aber Host-Umgebungen wie der Claude-Artifact-Viewer selbst, sobald
 * sie im Dark Mode laufen — das Portal würde ungefragt in die nicht abgenommene Dark-Palette kippen.
 * Deshalb wird der Selektor beim Build auf `[data-cdx-theme="dark"]` umbenannt. Werte bleiben unverändert.
 * Außerdem entfällt der Google-Fonts-Import der Bibliothek (Schriften: src/fonts.ts).
 */
const renameDarkSelector: PluginCreator<void> = () => ({
  postcssPlugin: 'cdx-dark-selector',
  AtRule: {
    // Schriften kommen selbst gehostet aus src/fonts.ts — kein Aufruf des Google-CDN.
    import(atRule) {
      if (atRule.params.includes('fonts.googleapis.com')) atRule.remove();
    },
  },
  Rule(rule) {
    if (rule.selector.includes('[data-theme="dark"]')) {
      rule.selector = rule.selector.replaceAll('[data-theme="dark"]', '[data-cdx-theme="dark"]');
    }
  },
});
renameDarkSelector.postcss = true;

/** Live-Preview (`--mode artifact`): eine Datei, klassisches Script, alle Bilder als data:-URIs. */
const artifactBuild = (): VitePlugin => ({
  name: 'artifact-build',
  config: () => ({
    build: {
      outDir: 'dist-preview',
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      cssCodeSplit: false,
      modulePreload: false,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'assets/app.js',
          assetFileNames: 'assets/[name][extname]',
        },
      },
    },
  }),
});

/**
 * Sprachregel des Portals: „exklusiv“ steht nirgends. Die Bibliothek bringt einen Standardtext mit dem Wort mit
 * (`SidebarNewsletter`, im Portal nicht verwendet); er wird beim Build durch die Portal-Formulierung ersetzt.
 */
const noExclusive = (): VitePlugin => ({
  name: 'kein-exklusiv',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('@cb/ui') || !code.includes('Exklusive Mitarbeiterangebote')) return null;
    return { code: code.replaceAll('Exklusive Mitarbeiterangebote', 'Attraktive Rabatte'), map: null };
  },
});

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), noExclusive(), ...(mode === 'artifact' ? [artifactBuild()] : [])],
  // Kat-Nav-Banner des Auftraggebers nur in der Testumgebung (`build:testumgebung` setzt VITE_UNTERNEHMEN=yourcompany):
  // So landen die Motive nicht im Bundle von main und der Live-Vorschau.
  resolve: {
    alias: {
      '@katnav-banner': fileURLToPath(
        new URL(process.env.VITE_UNTERNEHMEN === 'yourcompany' ? './src/data/katnavBanner.ts' : './src/data/katnavBanner.leer.ts', import.meta.url),
      ),
    },
  },
  css: {
    postcss: {
      plugins: [tailwindcss(tailwindConfig), autoprefixer(), renameDarkSelector()],
    },
  },
  server: { port: 5173, host: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}));
