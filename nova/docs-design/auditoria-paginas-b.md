# Auditoria B: café da manhã, galeria, localização

Método: Playwright em Chromium e WebKit; 1440x900, 1024x768, iPhone SE, iPhone 15 Pro, iPhone 16 Pro Max; rolagem em passos com prints; interações (filtros, lightbox com setas/teclado/arrastar/fechar, mapa com pino/popup/botões/fallback bloqueando tiles e sem WebGL). Prints em `/home/claude/shots/aud-b-*.png`.
Depois das correções: 0 erros de console, 0 imagens quebradas, 0 overflow horizontal nas 3 páginas, nos 2 motores e 4 larguras.

## Problemas nas 3 páginas

| Problema | Página / onde | Gravidade | Corrigido? |
|---|---|---|---|
| Lightbox: foto retrato (ex.: crepe, fachada) estourava a tela no desktop, cortada embaixo e com a legenda por cima da foto (`img` sem limite porque a linha do grid era `auto`) | galeria, `.gl-lb` / `.gl-lb-stage` (Chromium e WebKit, 1440 e 1024) | Alta | Sim: `grid-template-rows:minmax(0,1fr)` no `<dialog>` e no stage (`pg-galeria.css`) |
| Lightbox no celular: setas anterior/próxima sobre a parte de baixo da foto | galeria, ≤640px | Média | Sim: stage com `padding:64px 8px 128px` |
| Lightbox com fundo .984 deixava o cabeçalho da página aparecer fantasma por trás | galeria, `.gl-lb` | Baixa | Sim: fundo sólido `rgb(6,32,46)` (o fade do arrastar continua via `bg()`) |
| Anel dourado de foco no botão fechar ao abrir por toque | galeria, `.gl-lb-btn` | Baixa | Sim: `:focus:not(:focus-visible){outline:none}` |
| Filtros no celular rolam na horizontal sem nenhuma pista (chip "Quartos" cortado sem indicação) | galeria, ≤520px | Baixa | Sim: máscara de fade na borda direita |
| Popup do mapa no celular saía do quadro: título cortado no topo, botão fechar escondido sob o zoom, pino coberto pela atribuição aberta | localização, mapa ≤640px (WebKit e Chromium) | Alta | Sim: quadro mais alto (min 420px), popup compacto, `easeTo` com offset ao abrir, zoom movido para `bottom-right`, atribuição recolhida após o load |
| Pino do mapa não abria por teclado (Enter/Espaço) no Chromium, porque o MapLibre só abre o popup por clique de mouse | localização, `.lc-pin` | Média (acessibilidade) | Sim: handler de teclado + `togglePopup()` |
| E-mail quebrava no meio ("...hotmail.c / om") no celular | localização, `.lc-meta` | Média | Sim: `overflow-wrap:break-word` + `<wbr>` depois do @ |
| Linha "Centro · Caetité · Bahia · CEP ..." quebrava deixando "·" sozinho no começo da linha no iPhone SE | localização, `.lc-city` | Baixa | Sim: CEP vira linha própria em ≤520px |
| Links de contato (telefone, e-mail, Instagram) com 25-29px de altura (alvo de toque pequeno) | localização, `.lc-meta a` | Baixa | Sim: `min-height:44px` |
| Link "Conhecer o café da manhã" com 27px de altura | café, `.cf-hero-copy .lx-link` | Baixa | Sim: `min-height:44px` |
| "Café da manhã: incluso na diária" e "Wi-Fi: gratuito" em "Bom saber" não existem em nenhuma fonte (página antiga, design-system, dados do dono). O site só confirma que há Wi-Fi (ícone em acomodações) | localização, `.lc-know-list` | Média (dado) | Parcial: troquei por "serviço próprio da hospedagem" (texto já usado na página do café) e "disponível". **Confirmar com o hotel** se o café é incluso e se o Wi-Fi é gratuito |
| Mesma foto (`cafe-buffet-quadro.webp`) aparece duas vezes em menos de 1,5 tela (inset do herói e seção "O café da manhã") | café, `.cf-hero-b` e `.cf-cafe-fig` | Baixa | Não: só existe uma foto atual de café. Trocar o inset quando houver outra |
| Em carregamento lento, fotos do restaurante e dos pratos aparecem como retângulos bege cheios até a imagem lazy chegar (placeholder ThumbHash não pinta atrás do clip-path) | café, `.cf-ph`, `.cf-rest-main` | Baixa | Não (comportamento esperado, some em ~1 s) |
| Dados conferidos: endereço, WhatsApp (77) 98102-1991, 14h/12h, estacionamento gratuito, pets sujeito a confirmação, telefone, e-mail, CEP e distâncias batem com `main` | localização | Ok | n/a |
| Interações testadas sem falha: filtros (contagens 7/20/7/7 = 41, status ao vivo), lightbox (setas, teclado, wrap 1/7↔7/7, Esc devolve foco ao botão, clique fora, fechar, arrastar lateral e para baixo no toque), livro do cardápio (abre sozinho no toque), PDF do cardápio, fallback do mapa (tiles bloqueados e sem WebGL trocam para iframe do Google) | todas | Ok | n/a |
| Aviso do console do WebKit "Expected value to be of type number, but found null" ao carregar o mapa (estilo OpenFreeMap) e ERR_ABORTED de tiles cancelados ao dar zoom | localização | Baixa (ruído do MapLibre/estilo) | Não |

## Globais (somente reportar; luxo.css / luxo.js / sw.js não foram editados)

1. **Service worker: revisões do precache ficam velhas.** `sw.js` usa `precacheAndRoute` com hash por arquivo e `ignoreURLParametersMatching:[/.*/]`, ou seja, o `?v=cinema-N` das páginas não invalida nada. Depois de editar `pg-galeria.css`, `pg-local.css/js`, `pg-cafe.css` e as 3 páginas, quem já visitou continua recebendo a versão antiga até rodar `node tools/build-sw.mjs` (novo hash) e publicar o `sw.js`. Correção: incluir o build do sw no deploy. Sem erro de console do SW; um registro ativo em `/sw.js`.
2. **Botão flutuante do WhatsApp (`.lx-wa`, luxo.css linha 209) sobrepõe conteúdo no celular**: cobre a capa do livro do cardápio (café), o fim do botão "Abrir no Google Maps" (localização), o texto "Caetité, Bahia"/copyright no rodapé e o canto das fotos da galeria. Correção sugerida: esconder quando o rodapé entra na tela (IntersectionObserver em `.lx-footer`, `wa.classList.remove('is-on')`, luxo.js perto da linha 212) e, no celular, `bottom:max(14px,env(safe-area-inset-bottom))`.
3. **Links do rodapé com 21px de altura** (`.lx-footer-grid a`, luxo.css linha 201, e "WhatsApp (77)..."): alvo de toque abaixo de 44px em todas as páginas. Correção: `.lx-footer-grid a{display:inline-block;padding-block:11px}` ou `li{line-height:44px}` só em `(pointer:coarse)`.
4. **Botão Menu (`.lx-menu-btn`, linha 94) mede 30x44 no celular** (só o ícone é tocável de fato; o rótulo "Menu" some). Largura menor que 44px. Correção: `min-width:44px`.
5. **Miniatura flutuante do menu é código morto**: `.lx-menu-reveal{display:none!important}` (linha 224) desativa o efeito, mas o `<div class="lx-menu-reveal"><img src="">` e os `data-menu-img`/handlers continuam no HTML/JS (imagem vazia carregando `src=""`). Correção: remover o div das páginas e o handler no luxo.js, ou reativar no desktop.
6. **Menu em tela cheia no desktop**: coluna direita (endereço/reservas) fica solta com grande vazio acima e abaixo; funciona (abre, foco vai para "Fechar", Esc e botão fecham, `aria-hidden` correto, `aria-expanded` ok). Só estético.
7. **Cabeçalho que some/volta**: ok em Chromium e WebKit (some ao descer, volta ao subir, `is-solid` após 60% da tela). Não some com o menu aberto.
8. **Transição entre páginas**: navegar pelo menu para a galeria e voltar funcionou sem erro e sem travar a rolagem (`overflow` normal ao voltar).
9. **Assinatura do rodapé**: desenha ao entrar (threshold .6 com margem -12%). Se o usuário pula direto para o fim da página (âncora, voltar do histórico no celular), ela fica invisível (`opacity:0` até `is-ready` e dashoffset cheio) até rolar de volta. Correção: se a assinatura já estiver acima do viewport ao carregar, chamar `playDraw` direto ou usar `threshold:.3`.
10. **Link com 15px em atribuições do mapa** (OpenFreeMap / OpenMapTiles / OpenStreetMap): exigência de licença, apenas informativo.
