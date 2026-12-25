# FOOTX store

Static storefront for FOOTX India jerseys, hosted on Cloudflare Pages.

- Pages: `index.html`, `shop.html`, `product.html?id=<elite|pro|master|goalkeeper>`, `cart.html`, plus about, contact, size guide and policy pages.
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
