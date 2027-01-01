# FOOTX store

Static storefront for FOOTX India jerseys, hosted on Cloudflare Pages.

- Pages are written by `python3 tools/build.py`: edit text there, not in the HTML files. It also writes `sitemap.xml` and the product data Google reads. Run it after changing `products.js`.
- Jersey pages: `elite-jersey.html`, `pro-jersey.html`, `goalkeeper-jersey.html`. `product.html?id=…` forwards to them.
- Jersey images: `render` in `products.js` (front, side, blank back, white shading maps, all on one 1416 x 1724 canvas). The buyer's name and number are drawn over the blank images at the positions in `render.print`.
- `finalDesign: false` shows a jersey as coming soon: no ordering, hidden from Google.
- Upcoming launches on the homepage: edit the `launches` section in `tools/build.py`.
- Owner's details on the Contact page, and the YouTube subscriber and view totals: top of `tools/build.py`, then run it. Sizes and chest measurements: `FOOTX_CHEST` in `products.js`.
- Homepage depth effect: `depth()` in `app.js` sets `--dx`, `--dy` and `--ds`; the last part of `style.css` says how far each layer moves. The owner photo is two images: `pitch-plate*.webp` (the pitch without him) and `owner-cut*.webp`.
- Products and prices: `assets/js/products.js`.
- Homepage line-up images: `assets/img/hero-*.webp`, transparent cut-outs set by `hero` in `products.js`.
- Jersey views with live name and number: `assets/js/jersey.js`.
- Layout, theme toggle, cart and checkout form: `assets/js/app.js`.

## Payments and order emails

`functions/` runs on Cloudflare Pages. `api/checkout` checks the cart, works out the price and opens a Cashfree payment. `api/payment-webhook` is called by Cashfree after a successful payment and emails the order to every address in `ORDER_EMAILS`, plus a receipt to the buyer. Tests: `node --test tests/orders.test.mjs`.

Nothing is charged or sent until these are set in the Pages project (Settings → Variables and secrets, and Bindings) and `paymentsLive` in `app.js` is `true`:

| Name | What it is |
| --- | --- |
| `ORDERS` | KV namespace binding that stores orders |
| `CASHFREE_APP_ID`, `CASHFREE_SECRET` | Cashfree keys (secret) |
| `CASHFREE_MODE` | `sandbox` for test orders, then `production` |
| `RESEND_API_KEY` | Email service key (secret) |
| `EMAIL_FROM` | Sender on the verified domain, e.g. `FOOTX <orders@footx.in>` |
| `ORDER_EMAILS` | Addresses that receive every order, separated by commas (secret) |

Never put keys or private email addresses in this repository.

## Deploy

Cloudflare dashboard → Workers & Pages → Create application → continue to Pages → Import an existing Git repository → this repo. Framework preset: None. Build command: `exit 0`. Use the Pages form, not the Workers one that asks for a deploy command. Output directory: `/`.

Every push to `main` should then go live by itself within a couple of minutes. If it does not, check in the Pages project that Settings → Build → Branch control has automatic production deployments on, and that the Cloudflare app on GitHub can access this repository.

## Local preview

```
python3 -m http.server 8000
```
