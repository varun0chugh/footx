// Product catalogue. Prices in INR, delivery included.
// printed = with the buyer's name and number; plain = no name or number.
// `hero` is the transparent cut-out in the homepage line-up (1120 x 1316, any photo cut-out works).
// `render` holds the realistic images: front, side, and a back without name or number that the buyer's
// text is drawn on. All share one 1416 x 1724 canvas. `shade` is the same back in plain white; it is
// multiplied over the text so the print follows the folds. Without `render`, `artwork` is drawn instead.
// `finalDesign: false` shows the jersey as a dark "coming soon" silhouette that cannot be ordered. To release it:
// add its own `hero` and `render` images, fill in `description` and `details`, and set finalDesign to true.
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
      nameColor: '#f6f6f4',
      numberColor: '#f6f6f4'
    },
    artwork: { base: '#5d5d5d', dots: '#2b2b2b', camo: '#0c0c0c', trim: '#f5b301', nameColor: '#f5b301', numberColor: '#ffffff', logo: '#ffffff' },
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
    hero: 'assets/img/jersey-soon.webp',
    name: 'Pro',
    tagline: 'Built for match day.',
    printed: 1000,
    plain: 900,
    finalDesign: false,
    photos: [],
    description: 'The FOOTX Pro football jersey, printed with your name and number. Coming soon.',
    details: []
  },
  {
    id: 'master',
    hero: 'assets/img/jersey-soon.webp',
    name: 'Master',
    tagline: 'The royal edition.',
    printed: 1200,
    plain: 1100,
    finalDesign: false,
    photos: [],
    description: 'The FOOTX Master football jersey, printed with your name and number. Coming soon.',
    details: []
  },
  {
    id: 'goalkeeper',
    hero: 'assets/img/jersey-soon.webp',
    name: 'Goalkeeper',
    tagline: 'Stand out between the posts.',
    printed: 1000,
    plain: 900,
    finalDesign: false,
    photos: [],
    description: 'The FOOTX Goalkeeper football jersey, printed with your name and number. Coming soon.',
    details: []
  }
];

window.FOOTX_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// Personalisation limits (to confirm with the vendor).
window.FOOTX_PRINT_RULES = { nameMax: 12, numberMax: 99 };

window.FOOTX_findProduct = function (id) {
  return window.FOOTX_PRODUCTS.find(function (p) { return p.id === id; });
};
