# Sistema "Cinema" — Hotel Vila Nova do Príncipe (redesign 2026-11)

Objetivo: site de hotel boutique de luxo, narrativo e com movimento, mantendo a identidade: azul-marinho + creme, dourado só em detalhes finos. SEM vermelho/vinho. Fotos reais do hotel.

## Arquivos
- `docs-design/shell.html`: casca obrigatória de TODA página (cabeçalho, menu em tela cheia, cortina, rodapé, botão WhatsApp, scripts). Copie inteira, substitua {{...}}. `{{ON_LIGHT}}` = "" quando a página começa com foto escura em tela cheia (padrão). `{{SCRIPT_DA_PAGINA}}` = `<script src="pg-SLUG.js" defer></script>` se a página tiver JS próprio, senão vazio. Marque o item atual do menu com `aria-current="page"`.
- `luxo.css`: base pronta (tokens, botões, header, menu, hero interno `.lx-page-hero`, `.lx-booking`, rodapé). NÃO edite as regras existentes. CSS específico da página vai em `pg-SLUG.css` linkado depois de luxo.css (adicione o <link> na casca), com classes prefixadas `.pg-SLUG` ou `.SLUG-`.
- `luxo.js`: motor pronto. Use os atributos: `data-split` (títulos h1/h2 entram linha a linha), `data-fade` (parágrafos/botões), `data-reveal` (caixa `.lx-media` com img revelada), `data-parallax` (em `.lx-media`, img fica 118% de altura), `data-stagger` (filhos em sequência), `.lx-rule` (linha fina que se desenha). Efeitos exclusivos da página: `pg-SLUG.js` com `LX.onReady((gsap, ScrollTrigger, lenis) => { if (!gsap) return; ... })` (gsap é null com movimento reduzido: a página deve ficar completa sem animação).

## Regras de composição (skills criar-site-profissional + emil-design-eng)
- Hotel = "lugar": fotos reais lideram, grandes, sangrando a tela. Nada de shaders, ícones emoji, gradiente roxo, cards iguais com ícone, números gigantes de estatística, eyebrow/kicker em cima de todo título (use `.lx-label` no máximo 1 vez por seção e só quando informa algo), numeração 01/02/03.
- Uma seção ≈ 1–2 telas. Alternar ritmo: tela cheia → texto respirando → composição assimétrica de fotos (sobrepostas, tamanhos diferentes) → faixa escura.
- Títulos em Cormorant (classe `.lx-h1/.lx-h2/.lx-h3`), podem ter uma palavra em `<em>` (itálico, dourado suave em fundo escuro). Corpo em Manrope, 62ch máx.
- Botões: `.lx-btn .lx-btn--primary|--light|--ghost` sempre com `<span class="lx-btn-fill"></span>` dentro. Verbo + objeto ("Ver acomodações", "Reservar pelo WhatsApp").
- Movimento: só transform/opacity/clip-path. Easing forte (expo.out / var(--ease-out)). No máximo 1–2 momentos "autorais" por página (pin/scrub), o resto discreto. Nada de carrossel automático, tilt, texto em gradiente.
- Hover só em `@media (hover:hover) and (pointer:fine)`; respeitar `prefers-reduced-motion`.
- Acessibilidade: alt descritivo em toda img, h1 único, ordem de títulos, alvos ≥44px, links externos com rel="noopener".
- Responsivo: testar mentalmente 1440, 1024, 768, 390. Em ≤760px, pins viram fluxo normal (use `ScrollTrigger.matchMedia` ou `gsap.matchMedia()`).
- Imagens abaixo da dobra com `loading="lazy" decoding="async"`; dê width/height ou aspect-ratio para evitar pulos.

## Dados reais
- WhatsApp: (77) 98102-1991 → https://wa.me/5577981021991?text=... (texto url-encoded).
- Endereço: Praça da Catedral, Centro, Caetité, Bahia (mapa: iframe que já existe em `git show main:localizacao.html`).
- 20 apartamentos; casarão do séc. XIX + ala contemporânea; restaurante **O Príncipe**.
- Tarifas (diária por apartamento): Standard Single R$ 195 / Duplo R$ 280 / Triplo R$ 365 · Luxo Single R$ 215 / Duplo R$ 315 / Triplo R$ 405 · Super Luxo Single R$ 275 / Duplo R$ 405. Mostrar com nota "confirme disponibilidade pelo WhatsApp".
- Textos: reaproveite os textos das páginas atuais (`git show main:NOME.html`), reescrevendo só para encurtar. Não invente depoimentos, prêmios, números ou serviços.

## Fotos (todas em assets/)
- Alta: `assets/images/hero-slides/{piscina(3600x2700 paisagem),fachada,ambiente,predio,restaurante}.webp` (retrato 2700x3600); `assets/images/{piscina,piscina-3,fachada,predio,ambiente,ambiente-3,ambiente-4,quarto,quarto-3..6,banheiro}.webp` (retrato 1350x1800); `piscina-2,piscina-4,varanda.webp` (paisagem 1800x1350); `ambiente-2,quarto-2` (quase quadradas).
- Vídeo de abertura: `assets/video/hotel-vila-nova-abertura.mp4` (desktop) e `...-mobile.mp4`.
- Arquivo do site antigo (selecionadas por nitidez): `assets/images/arquivo-antigo/*.webp` — paisagem 1500x700: piscina-pergolado, fachada-casarao, quarto-romantico, quarto-luxo-sofa; 1067x800: varanda-cafe-piscina, cafe-beira-piscina, mesa-piscina-flores, cafe-suco-piscina, jardim-flores-escada, buffet-cafe, buffet-azulejos, buffet-paes, potes-cafe, cozinha-colonial, janela-antiga, mesa-posta, bolos-cafe, frutas-cafe, frutas-balcao, recepcao-restaurada; 1200x800: standard-armario, standard-armario-tv, quarto-duas-camas, quarto-armario-espelho, quarto-porta-antiga, quarto-janela-verde, quarto-lustre.
- Categorias: `assets/images/acomodacoes/{standard,luxo,super-luxo}-N.jpg` (1200x800, algumas 533x800 retrato). Núpcias: `assets/images/noite-de-nupcias/noite-01..42.jpg`. Ornamento: `assets/images/ornamento-botanico.png`. Logo: `assets/images/logo-hotel-vila-nova.png`.
- Fotos 1067–1500px de largura NÃO podem ocupar a tela inteira em desktop (ficam foscas): use-as em blocos de no máximo ~50% da largura. Tela cheia só com as fotos "Alta" ou o vídeo.
