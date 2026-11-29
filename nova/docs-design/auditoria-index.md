# Auditoria da página inicial (index.html)

Ambientes: Chromium e WebKit em 1440x900, 1024x768, iPhone SE, iPhone 15 Pro, iPhone 16 Pro Max. Rolagem em passos de 0,9 tela com prints.
Checagens automáticas (todas as configurações): overflow horizontal 0, imagens quebradas 0, respostas HTTP >= 400 0, erros de console 0, botões sem `type`/links `#` 0.

| Problema | Onde | Gravidade | Corrigido? |
|---|---|---|---|
| Efeito do pôr do sol fraco: arco quase invisível (traço dourado claro sobre creme/areia), sol pequeno de 6px e sem brilho, fundo areia (#c9a97f) sem cara de entardecer | `.ix-dia` | Alta | Sim: arco na cor do texto, sol maior com brilho e cor que esquenta (dourado, laranja), céu com brilho de horizonte no fim de tarde, etapa azul-crepúsculo antes do azul-noite, estrelas e lua às 20h |
| Sol dependia de um ScrollTrigger separado (trigger `.ix-dia`, `bottom bottom`), podendo descolar das horas após refresh/resize/Lenis | `pg-index.js` | Alta | Sim: sol, brilho e relógio agora são movidos pela mesma timeline do pin (`t.time()`), sem trigger extra |
| Sol/arco ficavam parados no meio (e relógio oculto) sem movimento, deixando um arco solto sem sentido | `.ix-dia-clock` sem `lx-motion` | Média | Sim: relógio, arco e céu ocultos sem movimento |
| Galeria horizontal no celular: faixa navy alta com fotos pequenas e grande vazio acima/abaixo | `.ix-gal-track` <=900px | Média | Sim: altura da faixa calculada pela foto (80vw), fotos maiores |
| Galeria horizontal no computador: fotos pequenas em faixa escura larga (vazio moderado) | `.ix-galeria` >900px | Baixa | Não (decisão de design) |
| Legenda "Manhã" visível por trás de "Tarde" durante o cruzamento de cenas | `.ix-scene figcaption` | Baixa | Não (é a transição de 0,7s; só aparece em captura parada) |
| Cache: CSS/JS com versão antiga | `index.html` | Baixa | Sim: `pg-index.css?v=cinema-12`, `pg-index.js?v=cinema-11` |

Sem achados nas demais seções (hero, manifesto, A casa, coleção, Além do quarto, Praça da Catedral, rodapé) nas resoluções testadas.
Prints: `/home/claude/shots/aud-index-um-dia-webkit-1440-{1..4}.png`, `aud-index-um-dia-webkit-iphone15pro-{1..4}.png`, `aud-index-folha-*.png`, `aud-index-galeria-iphone15-*.png`.
