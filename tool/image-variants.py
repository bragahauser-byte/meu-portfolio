# python tool/image-variants.py — writes .w1200/.w2000 copies of the large
# project images and src/imports/widths.json (read by src/responsive.ts)
import glob, json, os
from PIL import Image

widths = {}
for f in glob.glob("src/imports/**/*.webp", recursive=True):
    if ".w1200." in f or ".w2000." in f:
        continue
    im = Image.open(f)
    w, h = im.size
    if w <= 1400:
        continue
    widths["/" + f.replace(os.sep, "/")] = w
    for tw in (1200, 2000):
        if tw >= w:
            continue
        out = f[:-5] + f".w{tw}.webp"
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(f):
            continue
        mode = "RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB"
        im.convert(mode).resize((tw, round(h * tw / w)), Image.LANCZOS).save(out, "WEBP", quality=80, method=6)
json.dump(widths, open("src/imports/widths.json", "w"), indent=1, sort_keys=True)
print(len(widths), "images")
