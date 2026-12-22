import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? listFiles(p) : [p];
  });
}

/**
 * Service Worker mit Precache-Liste aller Build-Dateien erzeugen (App funktioniert danach offline).
 * Vorlage: src/sw.js – Platzhalter __VERSION__ und __PRECACHE__ werden ersetzt.
 */
function serviceWorker(): Plugin {
  return {
    name: 'makropilot-service-worker',
    apply: 'build',
    // Nach Vites HTML-Plugin laufen, damit index.html schon im Bundle liegt (Liste + Versions-Hash)
    enforce: 'post',
    generateBundle(_options, bundle) {
      const built = ['index.html', ...Object.keys(bundle).filter((f) => !f.endsWith('.map'))];
      const pub = listFiles('public').map((f) => relative('public', f).split(sep).join('/'));
      const files = [...new Set([...built, ...pub])].filter((f) => f !== 'sw.js').sort();
      const hash = createHash('sha256');
      for (const item of Object.values(bundle)) hash.update(item.type === 'chunk' ? item.code : item.source);
      for (const f of pub) hash.update(readFileSync(join('public', f)));
      const source = readFileSync('src/sw.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__PRECACHE__', JSON.stringify(files));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

// Statisch hostbar (GitHub Pages, Unterordner, beliebiger Webspace): relative Pfade.
export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  oxc: {
    jsx: { runtime: 'automatic', importSource: 'preact' },
  },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
