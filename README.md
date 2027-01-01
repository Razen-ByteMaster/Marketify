# Marketify — Bold Ideas, Real Growth.

Working website built from `Marketify_ Bold Ideas, Real Growth.png` (all text preserved; the mockup typo “optimice” was corrected to “optimize” per request).

## Run it
Just double-click `index.html`, or serve the folder:

```
python -m http.server 8000
```
then open http://localhost:8000

## Structure
- `index.html` — the single landing page
- `css/styles.css`, `js/main.js` — styles & effects (scroll reveals, counters, hero parallax, card lightbox, mobile menu)
- `assets/images|icons/` — artwork & icons (see `tools/extract-assets.py` for how the hero/CTA assets were cleaned from the mockup)
- `tools/extract-assets.py` — Pillow script used to extract clean assets from the original PNG

## Note
The header **Contact**, hero **Let’s talk**, and bottom **Get in touch** buttons point to `contact.html` in this folder — create that page yourself; links will 404 until it exists.

## Interactive 3D hero
The hero lock is now a real-time Three.js/WebGL scene (js/hero-3d.js) � metallic lock, growth arrow, chrome + lime orbit rings and glass bubbles. It rotates/tilts with your pointer (with smooth inertia) and needs a local server + internet for the Three.js CDN (no file://). Run: python -m http.server 8001
