import { build } from 'esbuild';
import { mkdir, copyFile, readFile, readdir, stat } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  minify: true,
  target: 'es2022',
  format: 'esm',
  legalComments: 'inline',
  outfile: 'dist/app.js',
  loader: { '.woff2': 'file' },
  assetNames: '[name]',
});
for (const [source, target] of [
  ['index.html', 'index.html'],
  ['node_modules/@fontsource/alegreya-sans/LICENSE', 'alegreya-sans-OFL.txt'],
  ['node_modules/@fontsource-variable/alegreya/LICENSE', 'alegreya-OFL.txt'],
]) {
  const name = 'dist/' + target;
  await copyFile(source, name);
  if (!(await readFile(source)).equals(await readFile(name))) throw Error('Copy failed for ' + target);
}
const files = await readdir('dist');
const sizes = await Promise.all(files.map(async (f) => (await stat('dist/' + f)).size));
if (sizes.some((n) => !n || n >= 3_000_000)) throw Error('Invalid public asset size');
console.log(
  'Bellwood ·',
  files.length,
  'files ·',
  sizes.reduce((n, m) => n + m),
  'bytes'
);
