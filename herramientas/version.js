/** Escribe en sw.js qué archivos se guardan para jugar sin internet y una versión que cambia si cambia alguno. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root));
const list = (dir) => readdirSync(new URL(dir, root), { withFileTypes: true }).filter((f) => !f.name.startsWith('.')).flatMap((f) => (f.isDirectory() ? list(`${dir}${f.name}/`) : [dir + f.name]));

export function stamp() {
  const files = ['index.html', 'manifest.webmanifest', ...['css/', 'iconos/', 'js/'].flatMap(list).sort()];
  const code = read('sw.js').toString(), logic = code.slice(code.indexOf('const PREFIX'));
  const hash = createHash('sha256').update(logic);
  for (const f of files) hash.update(f).update(read(f));
  return code
    .replace(/const VERSION = .*;/, `const VERSION = '${hash.digest('hex').slice(0, 12)}';`)
    .replace(/const FILES = \[[^\]]*\];/, `const FILES = [\n  './',\n${files.slice(1).map((f) => `  '${f}',`).join('\n')}\n];`);
}
if (process.argv[1] === new URL(import.meta.url).pathname || process.argv[2] === 'escribir') writeFileSync(new URL('sw.js', root), stamp());
