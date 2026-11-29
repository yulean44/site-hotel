# tools

## Service worker (PWA offline)

`sw.js` é gerado com Workbox (`generateSW`); não edite à mão.

Regenerar depois de qualquer mudança em html/css/js/fontes/logo (obrigatório antes de cada deploy, pois a revisão de cada arquivo do precache é um hash do conteúdo):

```
npm i --prefix /tmp/wb workbox-build   # uma vez (não instala nada no repositório)
node tools/build-sw.mjs                # gera sw.js e workbox-*.js na raiz
```

Se instalou o workbox-build em outro lugar: `WB_DIR=/caminho node tools/build-sw.mjs`.

- Commite `sw.js` e `workbox-*.js` juntos. O SW usa `skipWaiting` + `clientsClaim`: a versão nova assume na visita seguinte ao deploy.
- Precache: css, js, fontes, vendor, logo e ícones. Páginas html: NetworkFirst (4 s). Imagens: CacheFirst (60 dias, máx. 200). Vídeos não são cacheados.
- O registro está em `luxo.js` (só https ou localhost, caminho relativo, funciona em subpasta).
- Ícones do app: `assets/icons/` (gerados a partir do logo; ver `tools/make-icons.py`).
