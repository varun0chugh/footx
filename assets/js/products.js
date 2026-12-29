// Product catalogue. Prices in INR, delivery included.
// printed = with the buyer's name and number; plain = no name or number.
// `hero` is the transparent cut-out in the homepage line-up (1120 x 1316, any photo cut-out works).
// `render` holds the realistic images: front, side, and a back without name or number that the buyer's
// text is drawn on. All share one 1416 x 1724 canvas. `shade` is the same back in plain white; it is
// multiplied over the text so the print follows the folds. Without `render`, `artwork` is drawn instead.
// `artwork` drives the jersey illustration (see jersey.js).
// `finalDesign: false` marks colourways that are placeholders until the real design arrives.
window.FOOTX_PRODUCTS = [
  {
    id: 'elite',
    hero: 'assets/img/hero-elite.webp',
    name: 'Elite',
    tagline: 'The original FOOTX camo.',
    printed: 800,
    plain: 700,
    finalDesign: true,
    render: {
      front: 'assets/img/elite-front.webp',
      side: 'assets/img/elite-side.webp',
      back: 'assets/img/elite-back-blank.webp',
      shade: 'assets/img/elite-back-shade.webp',
      nameColor: '#f8b01a',
      numberColor: '#f6f6f4'
    },
    artwork: { base: '#5d5d5d', dots: '#2b2b2b', camo: '#0c0c0c', trim: '#f5b301', nameColor: '#f5b301', numberColor: '#ffffff', logo: '#ffffff' },
    photos: [
      { src: 'assets/img/elite-back-photo.jpg', alt: 'Elite jersey back, printed with VARUN and number 1' },
      { src: 'assets/img/elite-front-photo.jpg', alt: 'Elite jersey front with INDIA badge and FX crest' },
      { src: 'assets/img/elite-crest-photo.jpg', alt: 'Close-up of the FX crest on the Elite jersey' },
      { src: 'assets/img/elite-sleeve-photo.jpg', alt: 'Elite jersey sleeve with TEST YOUR GAME print and gold ribbed cuff' }
    ],
    description: 'The official FOOTX Elite football jersey: black and grey dotted camo, a gold V-neck collar and cuffs, the INDIA badge and FX crest. Add your own name and number, or keep it plain.',
    details: ['Black and grey dotted camo print', 'Gold V-neck collar and ribbed cuffs', 'INDIA badge and FX crest on the chest', 'TEST YOUR GAME on the sleeve', 'Half sleeve, breathable mesh-knit fabric']
  },
  {
    id: 'pro',
    hero: 'assets/img/hero-pro.webp',
    name: 'Pro',
    tagline: 'Built for match day.',
    printed: 1000,
    plain: 900,
    finalDesign: false,
    artwork: { base: '#2a4a7a', dots: '#132544', camo: '#0a1529', trim: '#f5b301', nameColor: '#f5b301', numberColor: '#ffffff', logo: '#ffffff' },
    photos: [],
    description: 'The FOOTX Pro football jersey in navy camo with gold trim, made to order with your name and number.',
    details: ['Navy camo print', 'Gold V-neck collar and ribbed cuffs', 'INDIA badge and FX crest on the chest', 'TEST YOUR GAME on the sleeve', 'Half sleeve']
  },
  {
    id: 'master',
    hero: 'assets/img/hero-master.webp',
    name: 'Master',
    tagline: 'The royal edition.',
    printed: 1200,
    plain: 1100,
    finalDesign: false,
    artwork: { base: '#3a3020', dots: '#1a150c', camo: '#070605', trim: '#d4af37', nameColor: '#d4af37', numberColor: '#f3e3b0', logo: '#d4af37' },
    photos: [],
    description: 'The FOOTX Master football jersey in black and bronze with gold details, made to order with your name and number.',
    details: ['Black and bronze camo print', 'Royal gold collar and ribbed cuffs', 'Gold INDIA badge and FX crest', 'TEST YOUR GAME on the sleeve', 'Half sleeve']
  },
  {
    id: 'goalkeeper',
    hero: 'assets/img/hero-goalkeeper.webp',
    name: 'Goalkeeper',
    tagline: 'Stand out between the posts.',
    printed: 1000,
    plain: 900,
    finalDesign: false,
    artwork: { base: '#1f8a5a', dots: '#0f5236', camo: '#062a1b', trim: '#f5b301', nameColor: '#ffffff', numberColor: '#f5b301', logo: '#ffffff' },
    photos: [],
    description: 'The FOOTX Goalkeeper jersey in green camo with gold trim, made to order with your name and number.',
    details: ['Green camo print', 'Gold V-neck collar and ribbed cuffs', 'INDIA badge and FX crest on the chest', 'TEST YOUR GAME on the sleeve', 'Half sleeve']
  }
];

window.FOOTX_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// Personalisation limits (to confirm with the vendor).
window.FOOTX_PRINT_RULES = { nameMax: 12, numberMax: 99 };

window.FOOTX_findProduct = function (id) {
  return window.FOOTX_PRODUCTS.find(function (p) { return p.id === id; });
};
