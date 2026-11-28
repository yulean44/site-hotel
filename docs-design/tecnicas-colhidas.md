# Técnicas colhidas para o site do hotel

Coleta em 2026-11-28, com WebFetch. Código de exemplo escrito do zero, em JS puro.

## Status das fontes

| # | Fonte | Situação |
|---|---|---|
| 1a | github.com/codrops/ImageRevealHover | Bloqueada (erro de permissão do WebFetch). Não repetida. |
| 1b | tympanus.net/codrops/2018/11/27/image-reveal-hover-effects/ | Lida, mas traz só a descrição do efeito, sem implementação. |
| 2 | tympanus.net/codrops/2020/07/01/creating-a-menu-image-animation-on-hover/ | Lida. |
| 3 | github.com/darkroomengineering/lenis (README) | Bloqueada (erro de permissão). Não repetida. A seção 3 usa conhecimento geral e não foi conferida no README. |
| 4 | gsap.com/docs/v3/Plugins/SplitText/ | Bloqueada (erro de permissão). Não repetida. A seção 4 usa conhecimento geral e não foi conferida na doc. |

## 1. Miniatura que segue o mouse (Codrops 2018 e repositório ImageRevealHover)

- O artigo de 2018 descreve o efeito: uma miniatura aparece ao passar o cursor sobre um link sublinhado.
- Ele não explica a marcação nem o cálculo de posição.
- O autor usa TweenMax (GSAP 2) e avisa que propriedades CSS modernas podem falhar em navegadores antigos.
- O repositório ImageRevealHover não foi lido. A mesma ideia aparece com detalhes na seção 2.
- Trecho de código: ver seção 2.

## 2. Marcação .hover-reveal e JS (Codrops 2020)

- Cada item é um `a.menu__item` com `data-img` apontando para a imagem.
- O JS cria, em tempo de execução, `div.hover-reveal` > `div.hover-reveal__inner` (com overflow hidden, que funciona como máscara) > `div.hover-reveal__img` (background-image com cover).
- O contêiner externo é absoluto, com pointer-events none e opacity 0, e fica atrás do texto (z-index negativo).
- A revelação é um deslocamento em X: o inner entra de -100% ou 100% até 0%, conforme a direção do mouse. A imagem entra em sentido oposto. Dura 0,2 s, com easing Sine.easeOut (feito com GSAP).
- Posição: um loop com requestAnimationFrame interpola (lerp, fator 0,08) até o cursor e centraliza a miniatura subtraindo metade da largura e da altura.
- Extras do autor: rotação de 0 a ±60° e brilho de 1 a 4, conforme a velocidade horizontal.

Trecho em JS puro (escrito do zero, sem GSAP):

```js
const link = document.querySelector('.menu__item');
const reveal = document.querySelector('.hover-reveal');
const target = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
let raf = 0;
addEventListener('mousemove', e => (target.x = e.clientX, target.y = e.clientY));
const tick = () => {
  pos.x += (target.x - pos.x) * 0.08;
  pos.y += (target.y - pos.y) * 0.08;
  reveal.style.transform = `translate(${pos.x - reveal.offsetWidth / 2}px, ${pos.y - reveal.offsetHeight / 2}px)`;
  raf = requestAnimationFrame(tick);
};
link.addEventListener('mouseenter', () => { Object.assign(pos, target); reveal.style.opacity = '1'; raf = raf || requestAnimationFrame(tick); });
link.addEventListener('mouseleave', () => { reveal.style.opacity = '0'; cancelAnimationFrame(raf); raf = 0; });
```

Armadilhas:
- Toque: não existe hover. Ative o efeito só com `matchMedia('(hover: hover) and (pointer: fine)')`.
- prefers-reduced-motion: sem lerp, rotação e brilho. Deixe só um fade de opacidade ou nada.
- Performance: o trecho lê offsetWidth a cada frame, o que força layout. Guarde as dimensões no mouseenter ou no resize. Anime só transform e opacity. filter: brightness é caro.
- Borda da tela: a miniatura pode sair da janela. Limite x e y.
- Acessibilidade: a miniatura é decorativa (aria-hidden). O nome do link já transmite a informação.

## 3. Lenis com ScrollTrigger (conhecimento geral, não conferido no README)

- Lenis substitui a rolagem nativa por uma rolagem interpolada. Precisa ser alimentado a cada frame.
- A integração usual com ScrollTrigger: a cada evento scroll do Lenis, chamar ScrollTrigger.update.
- O loop é entregue ao ticker do GSAP, com o tempo convertido para milissegundos.
- lagSmoothing(0) impede que o GSAP ajuste o tempo, o que causaria saltos na suavização.
- Opções comuns: duration, easing, smoothWheel, wheelMultiplier e touchMultiplier. O toque costuma ficar com rolagem nativa por padrão; confirmar syncTouch no README.

```js
const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

Armadilhas:
- prefers-reduced-motion: não crie a instância quando `matchMedia('(prefers-reduced-motion: reduce)').matches` for verdadeiro.
- Áreas com rolagem própria (modais, listas): marcar com `data-lenis-prevent`, se a API confirmar esse atributo.
- Âncoras: usar lenis.scrollTo em vez de saltar direto.
- ScrollTrigger calcula posições no carregamento. Chamar ScrollTrigger.refresh() depois que imagens e fontes carregarem.

## 4. SplitText com mask: "lines" e autoSplit (conhecimento geral, não conferido na doc)

- SplitText divide o texto em linhas, palavras ou caracteres.
- Com mask: "lines", cada linha fica dentro de um contêiner com overflow hidden. Assim, a linha pode subir de dentro da máscara.
- autoSplit refaz a divisão quando a largura muda e quando as fontes carregam, mantendo as quebras de linha corretas. Para isso, onSplit deve retornar a animação para ser recriada.
- Na versão 3.13 em diante a API usada é SplitText.create. Confirmar na 3.15, que é a versão do projeto.

```js
gsap.registerPlugin(SplitText);
SplitText.create('.titulo', {
  type: 'lines',
  mask: 'lines',
  autoSplit: true,
  onSplit(self) {
    return gsap.from(self.lines, { yPercent: 100, duration: 0.8, stagger: 0.08, ease: 'power3.out' });
  }
});
```

Armadilhas:
- Sem JS, o título não deve sumir. Esconda só com uma classe que o JS põe no html.
- Leitores de tela: os spans podem fragmentar a leitura. Mantenha o texto original em aria-label ou marque os spans com aria-hidden.
- prefers-reduced-motion: pular a animação e mostrar o texto final.
- Performance: dividir por caracteres em textos longos é caro. Prefira lines.
- Fontes web: antes do carregamento, a quebra de linha pode mudar. autoSplit ajuda a corrigir isso.

## Próximo passo

Reabrir as fontes 1a, 3 e 4 quando o acesso for liberado, para conferir as seções 3 e 4 e fechar o detalhe do repositório ImageRevealHover.
