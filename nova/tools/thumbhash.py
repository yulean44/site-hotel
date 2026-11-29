#!/usr/bin/env python3
"""Grava data-thumbhash="..." nas <img> de conteudo dos .html da raiz.

Uso (na raiz do site):  python3 tools/thumbhash.py [--check]
Requer Pillow e numpy. Idempotente: reexecutar atualiza/mantem os atributos.
Ignora logo, icones, profundidade/ (abertura 3D), imgs sem src e fora de assets/images.
O decodificador fica em luxo.js (bloco "ThumbHash"). Port Python do encoder de
Evan Wallace (https://github.com/evanw/thumbhash, dominio publico).
"""
import base64, glob, math, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = ('logo-hotel', '/profundidade/', '/icons/', 'og.png', 'ornamento')


def rgba_to_thumbhash(w, h, rgba):
    """rgba: ndarray (h, w, 4) uint8. Retorna bytes."""
    px = rgba.reshape(-1, 4).astype(np.float64)
    alpha = px[:, 3] / 255
    avg_a = alpha.sum()
    avg = (alpha[:, None] / 255 * px[:, :3]).sum(0)
    if avg_a:
        avg = avg / avg_a
    has_alpha = avg_a < w * h
    l_limit = 5 if has_alpha else 7
    lx = max(1, round(l_limit * w / max(w, h)))
    ly = max(1, round(l_limit * h / max(w, h)))
    rgb = avg[None, :] * (1 - alpha[:, None]) + alpha[:, None] / 255 * px[:, :3]
    r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]
    L = ((r + g + b) / 3).reshape(h, w)
    P = ((r + g) / 2 - b).reshape(h, w)
    Q = (r - g).reshape(h, w)
    A = alpha.reshape(h, w)

    def enc(ch, nx, ny):
        dc, ac, scale = 0.0, [], 0.0
        xs = np.arange(w) + 0.5
        ys = np.arange(h) + 0.5
        for cy in range(ny):
            cx = 0
            while cx * ny < nx * (ny - cy):
                fx = np.cos(math.pi / w * cx * xs)
                fy = np.cos(math.pi / h * cy * ys)
                f = float((ch * fy[:, None] * fx[None, :]).sum()) / (w * h)
                if cx or cy:
                    ac.append(f)
                    scale = max(scale, abs(f))
                else:
                    dc = f
                cx += 1
        if scale:
            ac = [0.5 + 0.5 / scale * v for v in ac]
        return dc, ac, scale

    rnd = lambda v: int(math.floor(v + 0.5))  # Math.round
    l_dc, l_ac, l_s = enc(L, max(3, lx), max(3, ly))
    p_dc, p_ac, p_s = enc(P, 3, 3)
    q_dc, q_ac, q_s = enc(Q, 3, 3)
    if has_alpha:
        a_dc, a_ac, a_s = enc(A, 5, 5)
    land = w > h
    h24 = rnd(63 * l_dc) | (rnd(31.5 + 31.5 * p_dc) << 6) | (rnd(31.5 + 31.5 * q_dc) << 12) | (rnd(31 * l_s) << 18) | (int(has_alpha) << 23)
    h16 = (ly if land else lx) | (rnd(63 * p_s) << 3) | (rnd(63 * q_s) << 9) | (int(land) << 15)
    out = [h24 & 255, (h24 >> 8) & 255, h24 >> 16, h16 & 255, h16 >> 8]
    start = 6 if has_alpha else 5
    if has_alpha:
        out.append(rnd(15 * a_dc) | (rnd(15 * a_s) << 4))
    idx = 0
    for ac in ([l_ac, p_ac, q_ac, a_ac] if has_alpha else [l_ac, p_ac, q_ac]):
        for f in ac:
            pos = start + (idx >> 1)
            while len(out) <= pos:
                out.append(0)
            out[pos] |= rnd(15 * f) << ((idx & 1) << 2)
            idx += 1
    return bytes(out)


def hash_for(path):
    im = Image.open(path)
    im = im.convert('RGBA')
    k = 100 / max(im.size)
    sz = (max(1, round(im.width * k)), max(1, round(im.height * k)))
    im = im.resize(sz, Image.LANCZOS)
    return base64.b64encode(rgba_to_thumbhash(sz[0], sz[1], np.asarray(im))).decode().rstrip('=')


IMG = re.compile(r'<img\b[^>]*>')


def process(html, cache):
    n = 0

    def sub(m):
        nonlocal n
        t = m.group(0)
        sm = re.search(r'\ssrc="([^"]+)"', t)
        if not sm or not sm.group(1).startswith('assets/images/') or any(s in sm.group(1) for s in SKIP):
            return t
        src = sm.group(1)
        p = os.path.join(ROOT, src)
        if not os.path.exists(p):
            return t
        if src not in cache:
            cache[src] = hash_for(p)
        t = re.sub(r'\sdata-thumbhash="[^"]*"', '', t)
        t = re.sub(r'\s*/?>$', lambda e: f' data-thumbhash="{cache[src]}"' + (' />' if e.group(0).strip().startswith('/') else '>'), t)
        n += 1
        return t

    return IMG.sub(sub, html), n


def main():
    check = '--check' in sys.argv
    cache, total = {}, 0
    for f in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
        s = open(f, encoding='utf-8').read()
        out, n = process(s, cache)
        total += n
        if out != s and not check:
            open(f, 'w', encoding='utf-8').write(out)
        print(f'{os.path.basename(f)}: {n} img' + (' (alterado)' if out != s else ''))
    print(f'{total} <img>, {len(cache)} hashes unicos')
    if check:
        sys.exit(0)


if __name__ == '__main__':
    main()
