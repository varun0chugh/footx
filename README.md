# FOOTX store

Static storefront for FOOTX India jerseys, hosted on Cloudflare Pages.

- Pages are written by `python3 tools/build.py`: edit text there, not in the HTML files. It also writes `sitemap.xml` and the product data Google reads. Run it after changing `products.js`.
- Jersey pages: `elite-jersey.html`, `pro-jersey.html`, `master-jersey.html`, `goalkeeper-jersey.html`. `product.html?id=…` forwards to them.
- `finalDesign: false` jerseys show a Preview tag and are hidden from Google until the real design is in.
- Realistic images: `render` in `products.js` (front, side, blank back, white shading map, all on one 1416 x 1724 canvas). The buyer's name and number are drawn over the blank back.
- Products and prices: `assets/js/products.js`.
- Homepage line-up images: `assets/img/hero-*.webp`, transparent cut-outs set by `hero` in `products.js`.
- Jersey illustrations (with live name and number): `assets/js/jersey.js`.
- Layout, theme toggle, cart and checkout form: `assets/js/app.js`.
- Payments (Cashfree) and order emails come next, via Cloudflare Pages Functions. `paymentsLive` in `app.js` stays `false` until then.

## Deploy

Cloudflare Pages → Create project → Connect to Git → this repo. Framework preset: None. Build command: empty. Output directory: `/`.

## Local preview

```
python3 -m http.server 8000
```
