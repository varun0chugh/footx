// Product catalogue. Prices in INR, delivery included.
// printed = with the buyer's name and number; plain = no name or number.
// `hero` is the transparent cut-out in the homepage line-up (1120 x 1316).
// `render` holds the realistic images: front, side, and a back without name or number that the buyer's
// text is drawn on. All share one 1416 x 1724 canvas. `shade` is the same back in plain white; it is
// multiplied over the text so the print follows the folds. `print` says where the text goes: x, baseline y,
// font size, widest allowed width and stretch. `print.chest` (with `frontShade`) adds the number on the front.
// `finalDesign: false` shows a jersey as "coming soon" with no way to order it.
window.FOOTX_PRODUCTS = [
  {
    id: 'elite',
    hero: 'assets/img/hero-elite.webp',
    name: 'Elite',
    tagline: 'The original FOOTX camo.',
    printed: 799,
    plain: 749,
    finalDesign: true,
    render: {
      front: 'assets/img/elite-front.webp',
      side: 'assets/img/elite-side.webp',
      back: 'assets/img/elite-back-blank.webp',
      shade: 'assets/img/elite-back-shade.webp',
      print: {
        color: '#f6f6f4',
        name: { x: 708, y: 401, size: 230, max: 660, stretch: 1.16 },
        number: { x: 708, y: 967, size: 538, max: 560, stretch: 1.18 }
      }
    },
    photos: [
      { src: 'assets/img/pitch-back.webp', alt: 'Back of the Elite jersey on the pitch, printed with ELITE and number 10' },
      { src: 'assets/img/pitch-smile.webp', alt: 'Elite jersey worn on the pitch, arms crossed' },
      { src: 'assets/img/pitch-front.webp', alt: 'Front of the Elite jersey with INDIA badge and FX crest' },
      { src: 'assets/img/detail-crest.webp', alt: 'Close-up of the FX crest on the Elite jersey' }
    ],
    description: 'The official FOOTX Elite football jersey: black and grey dotted camo, a gold V-neck collar and cuffs, the INDIA badge and FX crest. Add your own name and number, or keep it plain.',
    details: ['Black and grey dotted camo print', 'Gold V-neck collar and ribbed cuffs', 'INDIA badge and FX crest on the chest', 'TEST YOUR GAME on the sleeve', 'Half sleeve, breathable mesh-knit fabric']
  },
  {
    id: 'pro',
    hero: 'assets/img/hero-pro.webp',
    name: 'Pro',
    tagline: 'Black flame, mint trim.',
    printed: 999,
    plain: 899,
    finalDesign: true,
    render: {
      front: 'assets/img/pro-front.webp',
      side: 'assets/img/pro-side.webp',
      back: 'assets/img/pro-back-blank.webp',
      shade: 'assets/img/pro-back-shade.webp',
      frontShade: 'assets/img/pro-front-shade.webp',
      print: {
        font: 'varsity', // white block letters with an outline; stroke = [inner, gap, outline]
        color: '#ffffff',
        gap: '#15161a',
        name: { x: 708, y: 432, size: 168, max: 640, stretch: 1, stroke: [5, 19, 29] },
        number: { x: 708, y: 872, size: 470, max: 520, stretch: .76, stroke: [16, 46, 68] },
        chest: { x: 708, y: 770, size: 205, max: 250, stretch: .76, stroke: [7, 20, 30] }
      }
    },
    photos: [],
    description: 'The FOOTX Pro football jersey: a dark flame print on black with a mint round neck, mint and yellow cuffs, the INDIA badge and a white FX crest. Your number is printed in white on the chest and the back.',
    details: ['Dark flame print on black', 'Mint round neck with mint and yellow ribbed cuffs', 'INDIA badge and white FX crest on the chest', 'White number on the chest and back, name on the back', 'GROW YOUR GAME on the sleeve', 'Raglan half sleeve']
  },
  {
    id: 'goalkeeper',
    hero: 'assets/img/hero-goalkeeper.webp',
    name: 'Goalkeeper',
    tagline: 'Full sleeves, full colour.',
    printed: 849,
    plain: 799,
    finalDesign: true,
    render: {
      front: 'assets/img/goalkeeper-front.webp',
      side: 'assets/img/goalkeeper-side.webp',
      back: 'assets/img/goalkeeper-back-blank.webp',
      shade: 'assets/img/goalkeeper-back-shade.webp',
      print: {
        color: '#07142f',
        edge: '#f6f4f0',
        name: { x: 708, y: 428, size: 232, max: 600, stretch: 1.24, edge: 16 },
        number: { x: 708, y: 988, size: 520, max: 480, stretch: 1.06, edge: 16 }
      }
    },
    photos: [],
    description: 'The FOOTX Goalkeeper jersey: bright orange with a dark red strike pattern, navy full sleeves with twin orange stripes, a navy round neck, the INDIA badge and the FX crest. Add your own name and number, or keep it plain.',
    details: ['Bright orange body with a dark red pattern', 'Navy full sleeves with two orange stripes', 'Navy round neck and ribbed cuffs', 'INDIA badge and FX crest on the chest', 'Raglan full sleeve']
  }
];

// Sizes on sale, with the chest each one fits in inches.
window.FOOTX_CHEST = { XS: 34, S: 36, M: 38, L: 40, XL: 42, XXL: 44 };
window.FOOTX_SIZES = Object.keys(window.FOOTX_CHEST);

// Personalisation limits.
window.FOOTX_PRINT_RULES = { nameMax: 12, numberMax: 99 };

window.FOOTX_findProduct = function (id) {
  return window.FOOTX_PRODUCTS.find(function (p) { return p.id === id; });
};
