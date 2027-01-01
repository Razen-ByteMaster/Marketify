"""Extract clean hero artwork + CTA corners from the flattened mockup."""
from PIL import Image, ImageDraw, ImageFilter
import os
src = r"C:\Users\pc\Desktop\Marketify\Marketify_ Bold Ideas, Real Growth.png"
out = os.path.join(os.path.dirname(__file__), "..", "assets", "images")
im = Image.open(src).convert("RGB")
hero = im.crop((350, 0, 843, 453)).copy()
for y in range(62):  # repaint nav strip with clean navy sampled at x=5
    c = im.getpixel((5, y))
    for x in range(hero.width): hero.putpixel((x, y), c)
for y in range(160, 240):  # repaint left text fragment
    c = im.getpixel((5, y))
    for x in range(60): hero.putpixel((x, y), c)
hero = hero.filter(ImageFilter.GaussianBlur(0.6))
mask = Image.new("L", hero.size, 255); md = ImageDraw.Draw(mask)
for x in range(140): md.line([(x,0),(x,hero.height)], fill=int(255*x/140))
for y in range(70): md.line([(0,y),(hero.width,y)], fill=int(255*y/70))
hero.putalpha(mask); hero.save(os.path.join(out, "hero-artwork.png"))
im.crop((0,1620,220,1698)).save(os.path.join(out, "cta-corner-bl.png"))
im.crop((623,1554,843,1698)).save(os.path.join(out, "cta-corner-tr.png"))
print("OK")
