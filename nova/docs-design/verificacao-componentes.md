# Verificação dos componentes interativos: site do Hotel Vila Nova do Príncipe

Data: 2026-11-30. Servidor: http://localhost:8030 (python3 -m http.server). Ambientes: Chromium 1440x900 (desktop) e WebKit com dispositivo iPhone 15 Pro (celular). Somente leitura: nenhum arquivo do repositório foi alterado.

## Resumo

Quebrados: (1) prévia ThumbHash ausente em algumas imagens (menor); (2) WebKit do celular trava ao trocar abas da reforma com animação ligada (reproduzido, não confirmado em aparelho real). Todo o resto passou nos dois ambientes.

Os demais itens da lista (menu, cabeçalho, WhatsApp, assinatura, transições, service worker, abertura 3D, desenhos, relógio, coleção, galeria horizontal, gaveta de hóspedes, linha do tempo, modal de fotos, Lottie, livro do cardápio, mosaico, filtros e lightbox da galeria, mapa e pino) passaram nos dois ambientes.

## Tabela

| componente | página | desktop | iPhone | observação |
|---|---|---|---|---|
| Fontes carregadas | todas (7) | OK | OK | Desktop: Cormorant Garamond 500 normal: loaded; Cormorant Garamond 500 italic: loaded; Cormorant Garamond 600 normal: loaded; Manrope 400 normal: loaded; Manrope 500 nor / iPhone: Cormorant Garamond 500 normal: loaded; Cormorant Garamond 500 italic: loaded; Cormorant Garamond 600 normal: loaded; Manrope 400 normal: loaded; Manrope 500 nor |
| Menu: abrir pelo botão | todas (7) | OK | OK | Desktop: aberto=True, aria-expanded=true / iPhone: aberto=True, aria-expanded=true |
| Menu: fechar com Esc | todas (7) | OK | OK | Desktop: fechado / iPhone: fechado |
| Menu: fechar pelo botão Fechar | todas (7) | OK | OK | Desktop: fechado / iPhone: fechado |
| Menu: miniaturas dos itens | todas (7) | OK | OK | Desktop: 7 miniaturas, 7 carregadas, display=block, 8 links no menu / iPhone: 7 miniaturas, 7 carregadas, display=block, 8 links no menu |
| Cabeçalho some ao descer e volta ao subir | todas (7) | OK | OK | Desktop: some ao descer=True, volta ao subir=True, sólido=True / iPhone: some ao descer=True, volta ao subir=True, sólido=True |
| Botão WhatsApp flutuante | todas (7) | OK | OK | Desktop: topo=oculto, após rolar=aparece, no rodapé=some / iPhone: topo=oculto, após rolar=aparece, no rodapé=some |
| Assinatura do rodapé se desenha | todas (7) | OK | OK | Desktop: 3 traço(s), offsets=['0px'] / iPhone: 3 traço(s), offsets=['0px'] |
| Prévia ThumbHash (imagem ainda carregando) | todas (7) | QUEBRADO (menor) | QUEBRADO (menor) | Faltou a prévia em 6 de 22 imagens da página inicial (bloco ix-tilt) no computador e no celular, e em 1 de 15 no o-hotel (celular). Demais páginas OK. Causa não isolada. |
| Service worker registrado e controla a página (após reload) | index.html | OK | OK | Desktop: {'ctrl': True, 'reg': True} / iPhone: {'ctrl': True, 'reg': True} |
| Transição entre páginas (link do menu) | todas (7) | OK | OK | Desktop: url=o-hotel.html, cabeçalho=True, cortina ok / iPhone: url=o-hotel.html, cabeçalho=True, cortina ok |
| Links internos (href das páginas) | todas (7) | OK | OK | nenhum 404 local |
| Âncoras internas (#id) existem | todas (7) | OK | OK | todas as âncoras encontradas |
| Imagens/vídeos/fontes locais referenciados existem | todas (7) | OK | OK | nenhum arquivo faltando |
| Abertura 3D (canvas do hero) | index.html | OK | OK | Desktop: {'w': 1440, 'h': 900, 'ready': True, 'scene': 'fachada'} / iPhone: {'w': 393, 'h': 659, 'ready': True, 'scene': 'restaurante'} |
| Cena 3D animada no hero (indireto) | index.html | OK | OK | Desktop: imagem do hero muda entre dois instantes / iPhone: imagem do hero muda entre dois instantes |
| Desenhos com traço (arabesco/fachada/sol/rota) | index.html | OK | OK | Desktop: 4 desenhos; todos com traço completo; cor rgb(127, 100, 64) / iPhone: 4 desenhos; todos com traço completo; cor rgb(127, 100, 64) |
| Um dia no hotel: relógio 06h a 20h | index.html | OK | OK | Desktop: valores vistos: 06h → 14h → 17h → 20h / iPhone: valores vistos: 06h → 14h → 17h → 20h |
| Um dia no hotel: fundo muda | index.html | OK | OK | Desktop: 18 tons de fundo distintos / iPhone: 18 tons de fundo distintos |
| Coleção de categorias (3 cards) | index.html | OK | OK | Desktop: acomodacoes.html#standard img=True op=1; acomodacoes.html#luxo img=True op=1; acomodacoes.html#super-luxo img=True op=1 / iPhone: acomodacoes.html#standard img=True op=1; acomodacoes.html#luxo img=True op=1; acomodacoes.html#super-luxo img=True op=1 |
| Galeria horizontal (fixada e rolando) | index.html | OK | OK | Desktop: translateX 0 → -2047; trilho 3999px / iPhone: translateX 0 → -1765; trilho 2600px |
| Painel de hóspedes (popover no computador, gaveta no celular) | index.html | OK | OK | Desktop: abriu=True (aria-expanded=true, popover visível=True, gaveta aria-hidden=true); fechou=True / iPhone: abriu=True (aria-expanded=n/a (gaveta), popover visível=False, gaveta aria-hidden=false); fechou=True |
| Linha do tempo dourada (scrub) | o-hotel.html | OK | OK | Desktop: tamanho da linha 102 → 1824 / iPhone: tamanho da linha 107 → 1918 |
| Abas da reforma (antes/depois) | o-hotel.html | OK | OK | Desktop: 9 abas testadas, movimento normal; painel sem aria-labelledby antes da 1a troca / iPhone: 9 abas testadas, movimento reduzido (animação desligada); painel sem aria-labelledby antes da 1a troca. Observação: painel sem aria-labelledby até a 1a troca (acessibilidade, não quebra). |
| Abas da reforma com animação ligada (WebKit emulado) | o-hotel.html | — | QUEBRADO | Página do WebKit trava (Page crashed) na 2a a 3a troca de aba com animação; reproduzido 3 vezes; com reduzir movimento as 9 abas passam. Não testado em aparelho real. |
| Ver depois / Ver antes | o-hotel.html | N/A (só celular) | OK | No computador o botão fica oculto por CSS (display:none); o celular alterna antes/depois. |
| Modal de fotos (standard) | acomodacoes.html | OK | OK | Desktop: abriu=True, contador 1 / 5 → 2 / 5, fechou=True, botões=['Fechar', 'Foto anterior', 'Próxima foto'] / iPhone: abriu=True, contador 1 / 5 → 2 / 5, fechou=True, botões=['Fechar', 'Foto anterior', 'Próxima foto'] |
| Modal de fotos (luxo) | acomodacoes.html | OK | OK | Desktop: abriu=True, contador 1 / 6 → 2 / 6, fechou=True, botões=['Fechar', 'Foto anterior', 'Próxima foto'] / iPhone: abriu=True, contador 1 / 6 → 2 / 6, fechou=True, botões=['Fechar', 'Foto anterior', 'Próxima foto'] |
| Modal de fotos (super-luxo) | acomodacoes.html | OK | OK | Desktop: abriu=True, contador 1 / 6 → 2 / 6, fechou=True, botões=['Fechar', 'Foto anterior', 'Próxima foto'] / iPhone: abriu=True, contador 1 / 6 → 2 / 6, fechou=True, botões=['Fechar', 'Foto anterior', 'Próxima foto'] |
| Ícones Lottie das comodidades | acomodacoes.html | OK | OK | Desktop: 5/5 ícones Lottie carregados; lottie lib=True / iPhone: 5/5 ícones Lottie carregados; lottie lib=True |
| Livro 3D do cardápio (abertura) | cafe-da-manha.html | OK | OK | Desktop: transform mudou no hover / iPhone: is-touch-open=True |
| Link PDF do cardápio no livro | cafe-da-manha.html | OK | OK | Desktop: assets/docs/cardapio-restaurante.pdf / iPhone: assets/docs/cardapio-restaurante.pdf |
| Mosaico (fotos carregadas) | noite-de-nupcias.html | OK | OK | Desktop: 12/12 fotos carregadas / iPhone: 12/12 fotos carregadas |
| Botões WhatsApp dos pacotes | noite-de-nupcias.html | OK | OK | Desktop: 7 links wa.me na página; prefixo válido=True / iPhone: 7 links wa.me na página; prefixo válido=True |
| Filtros da galeria (contagem) | galeria.html | OK | OK | Desktop: todas=41; casarao=7; quartos=20; piscina=7; cafe=7 / iPhone: todas=41; casarao=7; quartos=20; piscina=7; cafe=7 |
| Lightbox da galeria (abre, navega, fecha) | galeria.html | OK | OK | Desktop: abriu=True, 1 / 41 → 2 / 41 → 1 / 41, fechou=True / iPhone: abriu=True, 1 / 41 → 2 / 41 → 1 / 41, fechou=True |
| Mapa (MapLibre ou fallback iframe) | localizacao.html | OK | OK | Desktop: canvas MapLibre / iPhone: canvas MapLibre |
| Pino e popup do mapa | localizacao.html | OK | OK | Desktop: 1 pino(s); popup aberto=True / iPhone: 1 pino(s); popup aberto=True |
| Faixa 'Bom saber' (localizacao) | localizacao.html | OK | OK | título presente |
| Link Google Maps (localizacao) | localizacao.html | OK | OK | 1 link(s); alcançável |
| Botões WhatsApp (wa.me) – href válido | todas (7) | OK | OK | 9 URLs distintas; fora do padrão: nenhuma |
| Alcance externo wa.me | todas (7) | OK | OK | alcançável |
| Arquivos Lottie (JSON) | acomodacoes.html | OK | OK | HTTP 200 em ar-condicionado.json (amostra) |
| Link PDF do cardápio (cafe-da-manha) | cafe-da-manha.html | OK | OK | HTTP 200 em assets/docs/cardapio-restaurante.pdf |

## Não coberto nesta verificação

- Qualidade visual e de movimento (só se o comportamento existe, não se está bonito).
- Formulário de datas do index (botão Aplicar) e a gaveta de datas: fora da lista pedida.
- Tiles do mapa (openfreemap): o mapa inicializa (canvas), mas o carregamento dos tiles não foi inspecionado.
- Aparelho iPhone real: os testes usam WebKit emulado no Linux.
- Itens 'indireto' (cena 3D) foram verificados por comparação de capturas em dois instantes, sem inspecionar o WebGL.

## Método

- Scripts de teste ficam fora do repositório, em /tmp/verif (run_env.py, static_check.py, merge.py).
- Rolagem feita pela API do Lenis quando disponível, em passos pequenos onde o gatilho depende de cruzar a tela.
