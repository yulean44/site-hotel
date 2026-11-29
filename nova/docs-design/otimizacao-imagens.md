# Otimizacao de imagens: ThumbHash e AVIF

Gerado por `tools/thumbhash.py` (previa borrada) e `tools/avif.py` (AVIF sem perda visivel).

## Regra do AVIF

- SSIM no canal Y (gaussiana, sigma 1,5) contra o original decodificado no mesmo tamanho: **>= 0.995**.
- Arquivo AVIF **>= 15% menor** que o webp/jpg atual.
- Qualidade AVIF (speed 6, 4:2:0) sobe por bissecao (q 40 a 100) ate o menor valor que atinge o SSIM.
- `<img data-rf-img>` (src trocado por JS) fica de fora: um `<source>` AVIF prevaleceria sobre o src novo.
- Cada `<img>` so ganha `<picture>` se todas as variantes (src + srcset) forem aceitas; o `<img>` original segue como fallback.

Aceitos: 20 de 91 arquivos. Economia nos aceitos: 495 KB (2486 KB para 1991 KB).

| Foto | Antigo (KB) | AVIF (KB) | q | SSIM Y | Resultado |
|---|---:|---:|---:|---:|---|
| `assets/images/hero-slides/fachada.webp` | 3261 | 3604 | 93 | 0.9945 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/hero-slides/piscina.webp` | 3258 | 3151 | 89 | 0.9934 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/restaurante-2.jpg` | 2066 | 1789 | 88 | 0.9951 | recusado: ganho < 15% com SSIM ok |
| `assets/images/novas/piscina-dia.webp` | 1633 | 1422 | 85 | 0.9926 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/fachada-pergolado.webp` | 1423 | 1213 | 85 | 0.9914 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/hero-slides/predio.webp` | 1181 | 1021 | 85 | 0.9931 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/piscina-noite.webp` | 892 | 826 | 85 | 0.9915 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina-2.webp` | 731 | 808 | 85 | 0.9919 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-2.webp` | 720 | 895 | 85 | 0.9813 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto.webp` | 571 | 710 | 85 | 0.9829 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/fachada.webp` | 567 | 644 | 85 | 0.9923 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/varanda.webp` | 541 | 639 | 85 | 0.9860 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/predio-o-principe.webp` | 517 | 510 | 85 | 0.9945 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/ambiente.webp` | 514 | 631 | 85 | 0.9884 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/hero-slides/fachada-m.webp` | 509 | 439 | 70 | 0.9834 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina-4.webp` | 481 | 570 | 85 | 0.9908 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/fachada-pergolado-m.webp` | 477 | 418 | 70 | 0.9831 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/banheiro.webp` | 466 | 591 | 85 | 0.9826 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/fachada-m.webp` | 457 | 403 | 70 | 0.9846 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-4.webp` | 433 | 527 | 85 | 0.9867 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/ambiente-2.webp` | 426 | 380 | 70 | 0.9785 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-5.webp` | 421 | 371 | 70 | 0.9557 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/varanda-pergolado.webp` | 419 | 385 | 85 | 0.9889 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/ambiente-m.webp` | 419 | 389 | 70 | 0.9758 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/hero-slides/piscina-m.webp` | 400 | 465 | 85 | 0.9925 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina.webp` | 398 | 491 | 85 | 0.9914 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/piscina-dia-m.webp` | 380 | 327 | 70 | 0.9830 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina-2-m.webp` | 379 | 325 | 70 | 0.9835 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-3.webp` | 368 | 313 | 70 | 0.9588 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/ambiente-4.webp` | 353 | 422 | 85 | 0.9906 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina-3.webp` | 350 | 435 | 85 | 0.9900 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/restaurante-cortinas.webp` | 342 | 310 | 85 | 0.9907 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/banheiro-m.webp` | 338 | 312 | 70 | 0.9703 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/piscina-noite-m.webp` | 332 | 304 | 70 | 0.9835 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina-m.webp` | 324 | 303 | 70 | 0.9836 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/cafe-buffet-quadro.webp` | 322 | 314 | 89 | 0.9945 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-m.webp` | 312 | 286 | 70 | 0.9647 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-4-m.webp` | 312 | 296 | 70 | 0.9801 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-5-m.webp` | 311 | 294 | 70 | 0.9667 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-2-m.webp` | 305 | 276 | 70 | 0.9559 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina-3-m.webp` | 273 | 251 | 70 | 0.9836 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/ambiente-4-m.webp` | 272 | 250 | 70 | 0.9858 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/sala-casarao.webp` | 267 | 248 | 85 | 0.9911 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/ambiente-3.webp` | 261 | 222 | 70 | 0.9846 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/ambiente-2-m.webp` | 252 | 236 | 70 | 0.9801 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/piscina-4-m.webp` | 247 | 221 | 70 | 0.9828 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-3-m.webp` | 245 | 242 | 70 | 0.9708 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/varanda-m.webp` | 242 | 213 | 70 | 0.9698 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/predio.webp` | 233 | 205 | 70 | 0.9895 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/quarto-6.webp` | 216 | 281 | 85 | 0.9910 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/hero-slides/predio-m.webp` | 208 | 197 | 70 | 0.9893 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/restaurante-3.jpg` | 207 | 165 | 87 | 0.9953 | aceito |
| `assets/images/ambiente-3-m.webp` | 199 | 186 | 70 | 0.9878 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/restaurante-2-m.webp` | 189 | 184 | 70 | 0.9883 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/predio-m.webp` | 186 | 180 | 70 | 0.9902 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/novas/predio-o-principe-m.webp` | 184 | 178 | 70 | 0.9900 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/noite-de-nupcias/noite-21.jpg` | 174 | 152 | 86 | 0.9949 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/noite-de-nupcias/noite-37.jpg` | 163 | 138 | 86 | 0.9951 | recusado: ganho < 15% com SSIM ok |
| `assets/images/quarto-6-m.webp` | 156 | 145 | 70 | 0.9886 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/acomodacoes/standard-1.jpg` | 152 | 128 | 84 | 0.9954 | aceito |
| `assets/images/acomodacoes/super-luxo-3.jpg` | 151 | 130 | 86 | 0.9954 | recusado: ganho < 15% com SSIM ok |
| `assets/images/acomodacoes/luxo-4.jpg` | 149 | 128 | 85 | 0.9940 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/acomodacoes/super-luxo-1.jpg` | 149 | 125 | 84 | 0.9951 | aceito |
| `assets/images/acomodacoes/super-luxo-5.jpg` | 148 | 122 | 83 | 0.9953 | aceito |
| `assets/images/noite-de-nupcias/noite-07.jpg` | 144 | 124 | 85 | 0.9943 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/acomodacoes/super-luxo-6.jpg` | 142 | 120 | 84 | 0.9953 | aceito |
| `assets/images/acomodacoes/super-luxo-4.jpg` | 142 | 117 | 84 | 0.9951 | aceito |
| `assets/images/restaurante-4.jpg` | 141 | 108 | 87 | 0.9952 | aceito |
| `assets/images/noite-de-nupcias/noite-03.jpg` | 138 | 114 | 84 | 0.9952 | aceito |
| `assets/images/noite-de-nupcias/noite-05.jpg` | 136 | 109 | 83 | 0.9951 | aceito |
| `assets/images/acomodacoes/standard-2.jpg` | 134 | 123 | 87 | 0.9948 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/acomodacoes/luxo-2.jpg` | 134 | 110 | 84 | 0.9953 | aceito |
| `assets/images/acomodacoes/standard-5.jpg` | 134 | 117 | 87 | 0.9948 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/noite-de-nupcias/noite-17.jpg` | 134 | 115 | 85 | 0.9936 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/acomodacoes/luxo-6.jpg` | 129 | 104 | 84 | 0.9955 | aceito |
| `assets/images/noite-de-nupcias/noite-13.jpg` | 127 | 114 | 85 | 0.9935 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/noite-de-nupcias/noite-32.jpg` | 127 | 100 | 83 | 0.9952 | aceito |
| `assets/images/acomodacoes/luxo-1.jpg` | 126 | 90 | 82 | 0.9953 | aceito |
| `assets/images/acomodacoes/standard-4.jpg` | 125 | 99 | 86 | 0.9951 | aceito |
| `assets/images/restaurante-5.jpg` | 121 | 88 | 86 | 0.9951 | aceito |
| `assets/images/noite-de-nupcias/noite-34.jpg` | 117 | 105 | 87 | 0.9946 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/noite-de-nupcias/noite-29.jpg` | 115 | 105 | 87 | 0.9949 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/noite-de-nupcias/noite-24.jpg` | 113 | 95 | 84 | 0.9953 | aceito |
| `assets/images/noite-de-nupcias/noite-16.jpg` | 108 | 92 | 86 | 0.9947 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/noite-de-nupcias/noite-20.jpg` | 93 | 73 | 82 | 0.9951 | aceito |
| `assets/images/novas/sobremesa-crepe.webp` | 87 | 90 | 85 | 0.9933 | recusado: SSIM < 0,995 antes de chegar a -15% |
| `assets/images/acomodacoes/super-luxo-2.jpg` | 74 | 60 | 83 | 0.9953 | aceito |
| `assets/images/acomodacoes/standard-3.jpg` | 71 | 61 | 87 | 0.9954 | recusado: ganho < 15% com SSIM ok |
| `assets/images/acomodacoes/luxo-3.jpg` | 66 | 58 | 87 | 0.9953 | recusado: ganho < 15% com SSIM ok |
| `assets/images/noite-de-nupcias/noite-06.jpg` | 61 | 51 | 83 | 0.9952 | aceito |
| `assets/images/cardapio-restaurante-capa.webp` | 29 | 14 | 44 | 0.9954 | aceito |

Obs.: nos recusados por SSIM, q e SSIM mostram a ultima sonda da bissecao (o AVIF ja estava acima de -15% e o SSIM ainda abaixo de 0,995; subir q so aumentaria o arquivo).
