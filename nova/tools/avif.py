#!/usr/bin/env python3
"""Gera AVIF so onde nao ha perda visivel e envolve as <img> em <picture>.

Uso (na raiz):  python3 tools/avif.py [--dry]
Criterio por arquivo (decodificado no mesmo tamanho do original):
  SSIM (canal Y, gaussiana sigma 1.5) >= 0.995  E  AVIF >= 15% menor que o arquivo atual.
A qualidade sobe por bissecao ate atingir o SSIM; se nao atinge com ganho, o arquivo e recusado.
Uma <img> so ganha <picture> se TODAS as suas variantes (src + srcset) forem aceitas
(evita trocar de nitidez entre larguras). Fallback = <img> original, intacto.
Gera docs-design/otimizacao-imagens.md. Requer Pillow (com AVIF), numpy, scikit-image.
"""
import glob, io, os, re, sys
import numpy as np
from PIL import Image, ImageOps
from skimage.metrics import structural_similarity
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN_SSIM, MIN_GAIN = 0.995, 0.15
SKIP = ('logo-hotel', '/profundidade/', '/icons/', 'og.png', 'ornamento')
IMG = re.compile(r'<img\b[^>]*>')


def luma(im):
    a = np.asarray(im.convert('RGB'), dtype=np.float64)
    return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]


def encode(im, q):
    b = io.BytesIO()
    im.save(b, 'AVIF', quality=q, speed=6)
    return b.getvalue()


def ssim_y(yo, data):
    d = Image.open(io.BytesIO(data)).convert('RGB')
    return structural_similarity(yo, luma(d), data_range=255, gaussian_weights=True, sigma=1.5, use_sample_covariance=False)


def measure(rel):
    p = os.path.join(ROOT, rel)
    old = os.path.getsize(p)
    limit = old * (1 - MIN_GAIN)
    im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    yo = luma(im)
    cache = {}

    def at(q):
        if q not in cache:
            data = encode(im, q)
            cache[q] = (data, ssim_y(yo, data))
        return cache[q]

    # menor q com SSIM >= alvo (SSIM e tamanho crescem com q). Se um q ja estoura o limite de
    # tamanho e ainda nao atinge o SSIM, nenhum q maior resolve: recusa sem testar o resto.
    lo, hi = 40, 100
    refused = None
    while lo < hi:
        mid = (lo + hi) // 2
        data, s = at(mid)
        if s >= MIN_SSIM:
            hi = mid
        elif len(data) > limit:
            refused, lo = mid, hi = mid, mid
            break
        else:
            lo = mid + 1
    data, s = at(lo)
    if s < MIN_SSIM and lo == 100 and refused is None:
        pass
    ok = s >= MIN_SSIM and len(data) <= limit
    return dict(rel=rel, old=old, new=len(data), ssim=s, q=lo, ok=ok, data=data if ok else None)


def cached_measure(rel):
    import hashlib, pickle
    p = os.path.join(ROOT, rel)
    key = hashlib.sha1(open(p, 'rb').read() + f'{MIN_SSIM}{MIN_GAIN}v1'.encode()).hexdigest()
    cf = f'/tmp/avif-cache/{key}.pkl'
    if os.path.exists(cf):
        return pickle.load(open(cf, 'rb'))
    r = measure(rel)
    os.makedirs('/tmp/avif-cache', exist_ok=True)
    pickle.dump(r, open(cf, 'wb'))
    return r


def urls_of(tag):
    if 'data-rf-img' in tag:  # src trocado por JS (pg-hotel.js): <picture><source> travaria a foto antiga
        return None
    sm = re.search(r'\ssrc="([^"]*)"', tag)
    if not sm or not sm.group(1).startswith('assets/images/') or any(s in sm.group(1) for s in SKIP):
        return None
    us = [sm.group(1)]
    ss = re.search(r'\ssrcset="([^"]*)"', tag)
    if ss:
        us += [x.strip().split()[0] for x in ss.group(1).split(',') if x.strip()]
    return us


def avif_name(rel):
    return os.path.splitext(rel)[0] + '.avif'


def main():
    dry = '--dry' in sys.argv
    pages = sorted(glob.glob(os.path.join(ROOT, '*.html')))
    srcs = {}
    for f in pages:
        for m in IMG.finditer(open(f, encoding='utf-8').read()):
            us = urls_of(m.group(0))
            for u in us or []:
                srcs.setdefault(u, set()).add(os.path.basename(f))
    names = [avif_name(u) for u in srcs]
    assert len(set(names)) == len(names), 'colisao de nomes .avif'
    with ProcessPoolExecutor() as ex:
        res = {r['rel']: r for r in ex.map(cached_measure, sorted(srcs))}

    # tudo-ou-nada por <img>
    good = {u for u, r in res.items() if r['ok']}
    reason = {}
    for f in pages:
        for m in IMG.finditer(open(f, encoding='utf-8').read()):
            us = urls_of(m.group(0))
            if us and not all(u in good for u in us):
                for u in us:
                    if u in good:
                        reason[u] = 'recusado: variante irma sem ganho/SSIM'
    final = {u for u in good if u not in reason}

    if not dry:
        for u in final:
            open(os.path.join(ROOT, avif_name(u)), 'wb').write(res[u]['data'])
        for f in pages:
            s = open(f, encoding='utf-8').read()

            def sub(m):
                t = m.group(0)
                us = urls_of(t)
                if not us or not all(u in final for u in us):
                    return t
                if s[:m.start()].rstrip().endswith('>') and re.search(r'<picture>\s*(<source[^>]*>\s*)*$', s[:m.start()]):
                    return t  # ja envolvida
                sizes = re.search(r'\ssizes="([^"]*)"', t)
                ss = re.search(r'\ssrcset="([^"]*)"', t)
                if ss:
                    sset = ', '.join(avif_name(p.strip().split()[0]) + (' ' + p.strip().split()[1] if len(p.strip().split()) > 1 else '') for p in ss.group(1).split(','))
                else:
                    sset = avif_name(us[0])
                src = f'<source type="image/avif" srcset="{sset}"' + (f' sizes="{sizes.group(1)}"' if sizes else '') + '>'
                return f'<picture>{src}{t}</picture>'

            out = IMG.sub(sub, s)
            if out != s:
                open(f, 'w', encoding='utf-8').write(out)

    # relatorio
    rows = []
    for u in sorted(res, key=lambda k: (-res[k]['old'])):
        r = res[u]
        st = 'aceito' if u in final else reason.get(u) or ('recusado: SSIM < 0,995 antes de chegar a -15%' if r['ssim'] < MIN_SSIM else 'recusado: ganho < 15% com SSIM ok')
        rows.append((u, r, st))
    tot_old = sum(r['old'] for u, r, s in rows if s == 'aceito')
    tot_new = sum(r['new'] for u, r, s in rows if s == 'aceito')
    md = ['# Otimizacao de imagens: ThumbHash e AVIF', '',
          'Gerado por `tools/thumbhash.py` (previa borrada) e `tools/avif.py` (AVIF sem perda visivel).', '',
          '## Regra do AVIF', '',
          f'- SSIM no canal Y (gaussiana, sigma 1,5) contra o original decodificado no mesmo tamanho: **>= {MIN_SSIM}**.',
          f'- Arquivo AVIF **>= {int(MIN_GAIN*100)}% menor** que o webp/jpg atual.',
          '- Qualidade AVIF (speed 6, 4:2:0) sobe por bissecao (q 40 a 100) ate o menor valor que atinge o SSIM.',
          '- `<img data-rf-img>` (src trocado por JS) fica de fora: um `<source>` AVIF prevaleceria sobre o src novo.',
          '- Cada `<img>` so ganha `<picture>` se todas as variantes (src + srcset) forem aceitas; o `<img>` original segue como fallback.', '',
          f'Aceitos: {sum(1 for _,_,s in rows if s=="aceito")} de {len(rows)} arquivos. Economia nos aceitos: {(tot_old-tot_new)/1024:.0f} KB ({tot_old/1024:.0f} KB para {tot_new/1024:.0f} KB).', '',
          '| Foto | Antigo (KB) | AVIF (KB) | q | SSIM Y | Resultado |', '|---|---:|---:|---:|---:|---|']
    for u, r, s in rows:
        md.append(f'| `{u}` | {r["old"]/1024:.0f} | {r["new"]/1024:.0f} | {r["q"]} | {r["ssim"]:.4f} | {s} |')
    md += ['', 'Obs.: nos recusados por SSIM, q e SSIM mostram a ultima sonda da bissecao (o AVIF ja estava acima de -15% e o SSIM ainda abaixo de 0,995; subir q so aumentaria o arquivo).', '']
    if not dry:
        os.makedirs(os.path.join(ROOT, 'docs-design'), exist_ok=True)
        open(os.path.join(ROOT, 'docs-design/otimizacao-imagens.md'), 'w', encoding='utf-8').write('\n'.join(md))
    print('\n'.join(md[8:12])); print(len(final), 'aceitos')
    for u, r, s in rows:
        print(f'{r["old"]//1024:6d} {r["new"]//1024:6d} q{r["q"]:3d} {r["ssim"]:.4f} {s:30s} {u}')


if __name__ == '__main__':
    main()
