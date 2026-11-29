# Auditoria A: O Hotel, Acomodações, Noite de Núpcias

Chromium e WebKit; 1440x900, 1024x768, iPhone SE, 15 Pro, 16 Pro Max; rolagem em passos de 85% da tela com prints; interações testadas (modal, abas, "Ver depois", Lottie). Prints-chave: `/home/claude/shots/aud-a-*.png`.

Sem erro de console, sem requisição falha, sem imagem quebrada, sem overflow horizontal em nenhum dos 30 percursos (3 páginas x 5 telas x 2 motores).

| Problema | Página / onde | Gravidade | Corrigido? |
|---|---|---|---|
| Título e subtítulo do hero com pouco contraste sobre parede clara | O Hotel, hero (1440 e celular) | Média | Sim (gradiente mais forte + sombra de texto, `pg-hotel.css`) |
| Idem, sobre quarto claro | Acomodações, hero | Média | Sim (`.ac-hero::after`, `pg-acomodacoes.css`) |
| No celular, a prévia borrada (ThumbHash) da foto "Depois" cobria a foto "Antes"; a "Depois" não carregava (lazy + clip-path) | O Hotel, Reforma, ≤760px | Alta | Sim (CSS zera a prévia da moldura "depois"; JS libera `eager`) |
| 18 imagens da reforma baixadas na abertura da página | O Hotel, pg-hotel.js | Média (desempenho) | Sim (pré-carga só quando a seção chega a 900px da tela) |
| "Ar-condicionado" quebrava em "Ar-/condicionado"; no SE o texto invadia o ícone vizinho | Acomodações, comodidades, ≤1024 | Média | Sim (nowrap, coluna 1.3fr, fontes e ícones menores em ≤760/≤380) |
| `li` filhos de `role="tablist"` sem `role="presentation"` (ARIA inválido) | O Hotel, abas da reforma | Baixa | Sim |
| CSS morto do bloco antigo "antigamente e hoje" (`.ho-era*`, `.ho-then-grid`) | pg-hotel.css | Baixa | Sim (removido) |
| "10 h" na lista e "10h" no pacote (grafia inconsistente) | Núpcias | Baixa | Sim (10h) |
| Fotos "antes" da reforma pequenas (450x600 em quarto/recepção/anexo) ficam levemente suaves em tela larga | O Hotel, Reforma | Baixa | Não (precisa de arquivos maiores) |
| Mosaico: em rolagem muito rápida aparecem tiras de fotos ainda em revelação (comportamento da animação; heights corretos depois de assentar) | Núpcias, mosaico | Baixa | Não (por design) |
| WebKit (container) fechou a página 2 vezes ao trocar aba da reforma em teste automatizado; não reproduziu em novas execuções (passou 3x) | O Hotel, Reforma | Baixa (suspeita de instabilidade do WebKit headless) | Não reproduzido |
| Cache: `?v=` dos arquivos alterados incrementado (hotel 5, acomodações css 12) | HTML das 3 páginas | Info | Sim |

## Verificado sem problema
- Dados: Praça da Catedral, 129, Centro, Caetité-BA; WhatsApp (77) 98102-1991 (todos os links wa.me/5577981021991); tarifas Standard 195/280/365, Luxo 215/315/405, Super Luxo 275/405 (triplo "—"); núpcias 195/445/495 + diária; 20 apartamentos. Check-in/out não aparecem nestas páginas.
- Modal de fotos: abre, setas, tecla, arrastar para o lado (troca), arrastar para baixo (fecha), Esc/Fechar, foco devolvido, trava de rolagem liberada, link de reserva por categoria.
- Lottie: 5 ícones tocam ao entrar na tela; SVG de fallback presente.
- Abas da reforma (9), "Ver depois/Ver antes", reset ao trocar de aba, deslize no celular.

## Problemas em arquivos que não são meus (não editados)
- `luxo.css` / header: sobre seções claras, ao rolar, o cabeçalho é translúcido e deixa o texto do hero vazar por baixo (visto em O Hotel e Acomodações, celular, logo após o hero).
- `sw.js`/workbox: lista de pré-cache usa nomes sem `?v=`; confirmar que a revisão muda quando `pg-*.css/js` mudam, senão o SW serve versão antiga.
- Fotos do hero em Acomodações/O Hotel dependem do scrim local (agora tratado por página); o scrim padrão de `.lx-page-hero` (luxo.css) é fraco para fotos claras em geral (Galeria/Localização podem ter o mesmo).
