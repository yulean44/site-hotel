// Gera as versões .min de luxo.css/luxo.js/hero3d.js e dos pg-*.css/js (os arquivos fonte continuam sendo os editáveis).
// Uso: node tools/build-min.mjs   (esbuild: npm i --prefix /tmp/esb esbuild, ou ESB_DIR=pasta com node_modules/esbuild)
// Depois rode tools/build-sw.mjs para regenerar o sw.js.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esb = createRequire(path.join(process.env.ESB_DIR || '/tmp/esb', 'x.js'))('esbuild');
const files = fs.readdirSync(root).filter(f => /^(luxo|hero3d|pg-[a-z]+)\.(css|js)$/.test(f));
for (const f of files) {
  const ext = path.extname(f).slice(1);
  const out = f.replace(/\.(css|js)$/, '.min.$1');
  const r = await esb.build({ entryPoints: [path.join(root, f)], outfile: path.join(root, out), minify: true, bundle: false, legalComments: 'none', write: true,
    charset: 'utf8', logLevel: 'warning' });
  // esbuild injeta "use strict" em scripts sem import/export; o fonte é "sloppy", então tira para manter o comportamento idêntico
  if (ext === 'js' && f !== 'hero3d.js') { const o = path.join(root, out); let c = fs.readFileSync(o, 'utf8'); if (!/^\s*['"]use strict['"]/.test(fs.readFileSync(path.join(root, f), 'utf8'))) c = c.replace(/^"use strict";/, ''); fs.writeFileSync(o, c); }
  console.log(out, fs.statSync(path.join(root, f)).size, '->', fs.statSync(path.join(root, out)).size);
}
