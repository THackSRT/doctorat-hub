"""Génère les icônes PWA dans public/icons (python scripts/make_icons.py)."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)
BLUE = (35, 112, 205, 255)
WHITE = (255, 255, 255, 255)
SS = 4  # suréchantillonnage pour l'anticrénelage


def draw_icon(size: int, maskable: bool, rounded: bool = True) -> Image.Image:
    S = size * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable or not rounded:
        d.rectangle([0, 0, S, S], fill=BLUE)
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=BLUE)
    # Grille 2x2 ; zone sûre plus petite pour l'icône maskable
    box = S * (0.46 if maskable else 0.56)
    gap = box * 0.14
    tile = (box - gap) / 2
    x0 = (S - box) / 2
    y0 = (S - box) / 2
    r = tile * 0.22
    for i in range(2):
        for j in range(2):
            x = x0 + j * (tile + gap)
            y = y0 + i * (tile + gap)
            d.rounded_rectangle([x, y, x + tile, y + tile], radius=r, fill=WHITE)
    return img.resize((size, size), Image.LANCZOS)


draw_icon(192, False).save(OUT / "icon-192.png")
draw_icon(512, False).save(OUT / "icon-512.png")
draw_icon(512, True).save(OUT / "maskable-512.png")
draw_icon(180, False, rounded=False).convert("RGB").save(OUT / "apple-touch-icon.png")

(OUT / "favicon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    '<rect width="64" height="64" rx="14" fill="#2370cd"/>'
    '<g fill="#fff"><rect x="14" y="14" width="16" height="16" rx="3.5"/>'
    '<rect x="34" y="14" width="16" height="16" rx="3.5"/>'
    '<rect x="14" y="34" width="16" height="16" rx="3.5"/>'
    '<rect x="34" y="34" width="16" height="16" rx="3.5"/></g></svg>',
    encoding="utf-8",
)
print("icônes générées dans", OUT)
