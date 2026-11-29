# Velocidade no celular (Lighthouse mobile + iPhone WebKit)

Data: 2026-11-29. Branch `redesign-cinema`, sem commit. Medição: Lighthouse 12.1 (Chromium 1243, perfil mobile padrão, throttling simulado), mediana de 3 execuções por página, servidor local; "antes" = cópia do estado anterior servida em outra porta, mesma máquina.

## Resultado Lighthouse (antes → depois, mediana de 3)

| Página | Performance | LCP | FCP | TBT | CLS |
|---|---|---|---|---|---|
| index (com 3D) | 48 → 51 | 4.08s → 3.86s | 1.81s → 1.36s | 156386 ms → 157070 ms | 0.005 → 0.005 |
| o-hotel | 70 → 73 | 9.91s → 9.76s | 1.67s → 1.21s | 242 ms → 152 ms | 0.000 → 0.000 |
| acomodacoes | 69 → 71 | 8.33s → 6.98s | 1.65s → 1.36s | 280 ms → 275 ms | 0.000 → 0.000 |
| cafe-da-manha | 71 → 74 | 9.31s → 9.24s | 1.51s → 1.06s | 218 ms → 110 ms | 0.000 → 0.000 |
| noite-de-nupcias | 85 → 83 | 4.21s → 4.45s | 1.66s → 1.37s | 100 ms → 118 ms | 0.000 → 0.000 |
| galeria | 68 → 74 | 15.93s → 12.90s | 1.37s → 1.20s | 112 ms → 67 ms | 0.000 → 0.000 |
| localizacao | 84 → 85 | 4.20s → 4.08s | 1.50s → 1.07s | 127 ms → 175 ms | 0.000 → 0.000 |
| index (3D bloqueado) | 76 → 76 | 3.99s → 3.77s | 1.81s → 1.36s | 408 ms → 515 ms | 0.005 → 0.005 |

Leitura honesta:
- Ganho consistente: FCP (-0,2 a -0,5 s em todas as páginas) e bytes de CSS/JS (-30%). Performance sobe 1 a 6 pontos nas páginas internas; variações de ±2 pontos entre execuções são ruído (noite-de-nupcias e localizacao ficaram dentro dele).
- O LCP simulado das páginas internas (4 a 13 s) é dominado por imagens `loading=lazy` que o Chrome baixa cedo no perfil "slow 4G" (a margem de lazy-load sobe para 2500 px) e que o Lantern conta antes do LCP; sem recomprimir imagens, não há como derrubar isso sem mudar o carregamento. Testei carregamento por IntersectionObserver (data-src): o-hotel foi de 9,9 s para 5,8 s, mas galeria piorou (25 s, tiles da primeira tela atrasam). Descartado por risco e por não ser uniforme.
- A index com 3D mede ~150 000 ms de TBT neste ambiente porque o Chromium headless não tem GPU: cada quadro do canvas WebGL passa por software (tarefas "Commit" de 150 a 200 ms contínuas). Isso não representa um celular real e não muda com a mudança de carregamento, pois a abertura 3D foi mantida igual. Por isso a linha "3D bloqueado" (Three.js bloqueado, foto estática) mostra o restante da página; o TBT dela oscila entre 400 e 880 ms entre execuções (ruído, não regressão comprovada).
- A nota da index (48 e 51) também oscila porque o LCP simulado da index alterna entre ~4 s e ~15 s conforme o Lantern conta ou não a foto de 1,6 MB; isso ocorreu no "antes" também (4,04 / 4,08 / 14,7 s).
- `fetchpriority=high` no `<link rel=preload>` da foto da index foi testado e piorou (LCP 17 s nas 3 execuções); foi revertido. O `<img>` do herói mantém `fetchpriority=high`. Remover o preload também piorou (13,7 s). Ficou o preload original.
- CLS: já era 0 a 0,005 (a index tem 0,005: pins). Não alterei os pins (`.ix-cat`, `.ix-dia-pin`, `.ix-casa`); em ≤900 px só casa, dia e galeria fixam e não há salto medido, então não havia o que corrigir sem risco visual.

## O que mudou

1. `luxo.min.css/js`, `hero3d.min.js`, `pg-*.min.css/js` gerados por `node tools/build-min.mjs` (esbuild, só minificação; fontes continuam editáveis). As 7 páginas apontam para os `.min` (`?v=perf-2`). Redução: luxo.js 23,9 → 14,1 KB, luxo.css 23,6 → 20,6 KB, pg-index.js 17,3 → 11,2 KB, etc.
2. `@import` de `assets/vendor/lenis.css` dentro do luxo.css virou CSS embutido (elimina uma requisição em cadeia que bloqueava a renderização). Mesmas regras, mesma posição na cascata.
3. Preload de duas fontes que o herói usa e eram descobertas tarde (`cormorant-garamond-latin-500-italic`, `manrope-latin-700-normal`) em todas as páginas: o texto aparece antes (FCP).
4. `hero3d.js`: Three.js e texturas só são baixados depois do evento `load` e com o navegador ocioso (timeout 1,5 s); a foto estática (`.hero3d-fallback`, `fetchpriority=high`) é o primeiro desenho. Resolução, DPR, malha, partículas e efeitos da abertura não foram tocados.
5. `acomodacoes`: `lottie_light.min.js` (168 KB) deixou de ser carregado no início; é baixado quando a lista de comodidades chega a 700 px da tela (antes ficava como `defer` em todo carregamento). Os ícones Lottie continuam funcionando (5 de 5 em todos os iPhones).
6. Código morto removido: bloco `if (false && revealBox)` e bloco do vídeo de abertura (`data-hero-video`, nenhuma página usa `<video>`) no luxo.js; CSS `.lx-menu-reveal` no luxo.css.
7. `tools/build-sw.mjs`: precache agora usa só os `.min` (+ fonts.css); `sw.js` regenerado.

Não feito, de propósito: adiar GSAP/SplitText/Lenis (as animações de entrada dependem da classe `lx-motion` aplicada pelo luxo.js; adiar causaria flash de conteúdo e atrasaria o texto do herói, que já é o LCP); `content-visibility:auto` (testado: não reduziu requisições de imagem e quebra a medição do ScrollTrigger em seções com gatilhos); troca por versão `-m` do herói da index (proibido pelo pedido); recompressão de imagens.

## Validação iPhone (Playwright WebKit)

Dispositivos: iPhone SE, 13 Mini, 15 Pro, 16 Pro Max, 15 Pro landscape; 7 páginas cada (35 cargas por rodada), rolagem gradual até o fim.

- Console: 0 erros, 0 requisições falhas, antes e depois.
- Overflow horizontal: nenhum em nenhuma página/dispositivo.
- Traços SVG: todos em dourado/creme (rgb 127,100,64 / 205,180,143 / 251,247,238), nenhum preto. Em 1 de 5 traços da index, em 2 dispositivos por rodada, o traço do fim da página ainda não tinha disparado no instante da leitura (ocorre igual no antes e no depois, em aparelhos diferentes: variação de tempo do IntersectionObserver).
- Funcional (antes e depois idênticos nos 5 dispositivos): menu abre/fecha, gaveta de reserva abre/fecha, pôr do sol do "Um dia" se move (06h → 17h → 20h, sol e hora em sincronia), lightbox da galeria abre/avança/fecha, 5 ícones Lottie nas acomodações.
- Fluidez (quadros acima de 33 ms durante a rolagem, soma dos 5 dispositivos; WebKit headless sem GPU, então os números absolutos são altos e servem só para comparar):

| Página | Antes (>33 ms / quadros; >100 ms) | Depois |
|---|---|---|
| index | 206 / 590; 74 | 214 / 601; 69 |
| o-hotel | 207 / 735; 29 | 201 / 738; 26 |
| acomodacoes | 194 / 668; 13 | 200 / 683; 7 |
| cafe-da-manha | 127 / 569; 13 | 136 / 569; 11 |
| noite-de-nupcias | 164 / 672; 7 | 160 / 663; 6 |
| galeria | 144 / 496; 82 | 146 / 496; 86 |
| localizacao | 187 / 257; 48 | 181 / 254; 47 |

  Sem diferença mensurável (variação de ruído): a fluidez da rolagem não mudou, e não piorou.
- Prints antes/depois (iPhone 13 Mini e 16 Pro Max, 7 páginas, 8 posições de rolagem cada; index com cena 3D congelada via `?h3dt=1.5`): 112 pares, diferença média até 0,04 de 255 em 111 (ruído do canvas); a exceção é um quadro do mapa de localizacao em meio ao zoom animado (timing, não regressão).

## Pendências

- Medir em celular real (ou PageSpeed Insights com GPU) a index com 3D: aqui o WebGL em software distorce TBT e nota.
- Para derrubar o LCP das páginas internas é preciso mexer em bytes das imagens da primeira tela (ex.: heróis `-m` mais leves) ou na estratégia de lazy-load; ambos fora do escopo pedido.
- Depois de editar qualquer `luxo.*`, `pg-*` ou `hero3d.js`: `node tools/build-min.mjs` (esbuild em /tmp/esb) e `NODE_PATH=/tmp/wb/node_modules node tools/build-sw.mjs`.
- `build/prepare-public.mjs` (pipeline vinext) já não copiava luxo/pg/hero3d/sw/fonts.css antes desta tarefa; não alterei.
