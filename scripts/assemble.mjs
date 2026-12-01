import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

// public/ (site.json, images/) is copied untouched, so the data file can be swapped after the build.
await cp(path.join(root, 'public'), dist, { recursive: true });
await cp(path.join(root, 'src', 'fonts'), path.join(dist, 'fonts'), { recursive: true });

// One script and one stylesheet keep the first load to a handful of requests.
await build({
  entryPoints: { 'assets/main': path.join(root, 'src', 'main.ts'), 'styles/main': path.join(root, 'src', 'styles', 'main.css') },
  outdir: dist,
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  // Font files stay next to the stylesheet (dist/styles -> dist/fonts), as in src/.
  external: ['../fonts/*'],
  logLevel: 'warning'
});

const index = await readFile(path.join(root, 'index.html'), 'utf8');
await writeFile(
  path.join(dist, 'index.html'),
  index.replace('./src/main.ts', './assets/main.js').replace('./src/styles/main.css', './styles/main.css').replaceAll('./src/fonts/', './fonts/')
);

console.log(`Static build assembled at ${dist}`);
