# Gera assets/icons/icon-192/512 e maskable a partir do logo. Uso: python3 tools/make-icons.py
from PIL import Image
import os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
logo = Image.open(os.path.join(root, 'assets/images/logo-hotel-vila-nova.png')).convert('RGBA')
out = os.path.join(root, 'assets/icons'); os.makedirs(out, exist_ok=True)
def make(size, frac, name):
    bg = Image.new('RGBA', (size, size), (0xfb, 0xf7, 0xee, 255))
    w = int(size * frac); h = int(logo.height * w / logo.width)
    l = logo.resize((w, h), Image.LANCZOS)
    bg.alpha_composite(l, ((size - w) // 2, (size - h) // 2))
    bg.convert('RGB').save(os.path.join(out, name), optimize=True)
for s in (192, 512):
    make(s, 0.62, f'icon-{s}.png')
    make(s, 0.42, f'icon-maskable-{s}.png')  # dentro da zona segura (80% central)
