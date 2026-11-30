// Gera sw.js (Workbox generateSW) na raiz do site. Uso: node tools/build-sw.mjs
// workbox-build NÃO fica no repositório: instale em /tmp/wb (npm i --prefix /tmp/wb workbox-build)
// ou aponte WB_DIR para a pasta que contém node_modules/workbox-build.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const wbDir = process.env.WB_DIR || '/tmp/wb';
const { generateSW } = createRequire(path.join(wbDir, 'x.js'))('workbox-build');

import fs from 'node:fs';
for (const f of fs.readdirSync(root)) if (/^(workbox-.*\.js(\.map)?|sw\.js(\.map)?)$/.test(f)) fs.rmSync(path.join(root, f));
const { count, size, warnings } = await generateSW({
  globDirectory: root,
  swDest: path.join(root, 'sw.js'),
  // precache: casca do site (revision = hash do conteúdo; muda a cada deploy que altere o arquivo)
  globPatterns: [
    '*.min.css', '*.min.js', 'fonts.css', // só as versões .min (os fontes luxo.css/luxo.js/pg-* não são carregados pelas páginas)
    'assets/fonts/*.woff2',
    'assets/vendor/{gsap,ScrollTrigger,SplitText,lenis,fecha,hotel-datepicker}.min.js', 'assets/vendor/hotel-datepicker.min.css', 'assets/vendor/lenis.css',
    'assets/images/logo-hotel-vila-nova.png',
    'assets/icons/*.png',
  ],
  globIgnores: ['sw.js', 'tools/**', 'workbox-*.js', 'vite.config.ts', 'next.config.ts', 'node_modules/**'],
  ignoreURLParametersMatching: [/.*/], // luxo.css?v=cinema-5 casa com a entrada do precache
  sourcemap: false,
  skipWaiting: true,
  clientsClaim: true,
  cleanupOutdatedCaches: true,
  maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
  runtimeCaching: [
    { // páginas: rede primeiro, cache se offline
      urlPattern: ({ request, url }) => request.mode === 'navigate' || url.pathname.endsWith('.html'),
      handler: 'NetworkFirst',
      options: { cacheName: 'vn-paginas', networkTimeoutSeconds: 4, expiration: { maxEntries: 30 } },
    },
    { // imagens: cache primeiro, 60 dias, máx. 200
      urlPattern: ({ request, url }) => request.destination === 'image' || /\.(?:webp|jpe?g|png|svg|avif)$/i.test(url.pathname),
      handler: 'CacheFirst',
      options: { cacheName: 'vn-imagens', expiration: { maxEntries: 200, maxAgeSeconds: 60 * 24 * 3600, purgeOnQuotaError: true }, cacheableResponse: { statuses: [200] } },
    },
  ], // vídeos (.mp4) ficam de fora de propósito: sempre rede
});
console.log(`sw.js gerado: ${count} arquivos no precache (${(size / 1024).toFixed(0)} KiB)`, warnings.length ? warnings : '');
