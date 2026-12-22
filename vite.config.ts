import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/** Files under public/ that are not part of the offline app shell. */
const NOT_SHELL = [
  /^_headers$/, // Cloudflare config, never served
  /^robots\.txt$/,
  /^sitemap\.xml$/,
  /\.txt$/, // font licences
  /-latin-ext-/, // extra glyphs: fetched (and then cached) only when a name needs them
  /^og\//, // social preview image
];

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)],
  );
}

/**
 * Emits /sw.js from the hand-written src/sw.js, filling in the precache list (every
 * built JS/CSS chunk plus the shell files in public/) and a version hash of that list,
 * so a new deploy installs a fresh cache and the old one is cleaned up.
 */
function swPlugin(): Plugin {
  let cfg: ResolvedConfig;
  return {
    name: 'dc-service-worker',
    apply: 'build',
    configResolved(c) {
      cfg = c;
    },
    generateBundle(_opts, bundle) {
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.map') && f !== 'index.html');
      const pub = cfg.publicDir
        ? walk(cfg.publicDir)
            .map((f) => relative(cfg.publicDir, f).split(sep).join('/'))
            .filter((f) => !NOT_SHELL.some((re) => re.test(f)))
        : [];
      const files = ['/', ...[...built, ...pub].sort().map((f) => '/' + f)];
      const tpl = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8');
      const version = createHash('sha256')
        .update(tpl + files.join('\n'))
        .digest('hex')
        .slice(0, 12);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: tpl
          .replace("'__SW_VERSION__'", JSON.stringify(version))
          .replace('__SW_PRECACHE__', JSON.stringify(files, null, 2)),
      });
    },
  };
}

export default defineConfig({
  plugins: [swPlugin()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
  },
  server: {
    port: 5173,
  },
});
