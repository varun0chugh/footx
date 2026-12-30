// Draws a realistic FOOTX jersey as an SVG string, front or back, with optional name and number.
// Layers: fabric colour + camo print, prints (badges, name, number), then fabric texture,
// folds and studio lighting on top so everything reads as printed cloth.
(function () {
  var uid = 0;

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function blob(r, cx, cy, rx, ry) {
    var n = 10, pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, k = 0.6 + r() * 0.7;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    var d = '';
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n];
      if (j === 0) d += 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1);
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
        p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }

  var camoCache = {};
  function camo(seed) {
    if (camoCache[seed]) return camoCache[seed];
    var r = rng(seed), d = '';
    for (var y = -10; y < 480; y += 40) {
      for (var x = -30 + r() * 50; x < 440; x += 78 + r() * 50) {
        d += blob(r, x, y + r() * 20, 34 + r() * 34, 13 + r() * 11);
      }
    }
    return (camoCache[seed] = d);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // FX monogram (600 x 300), redrawn from the FOOTX crest. The gap where the strokes cross is a mask.
  function fxShapes(mid) {
    return '<mask id="' + mid + '"><rect width="600" height="300" fill="#fff"/><polygon points="285,95 375,95 525,285 440,285" fill="none" stroke="#000" stroke-width="22"/></mask>' +
      '<polygon points="132,8 446,8 398,64 98,64"/><polygon points="92,96 300,96 262,150 162,150 78,262 6,262"/>' +
      '<polygon points="512,40 594,40 254,285 170,285" mask="url(#' + mid + ')"/><polygon points="285,95 375,95 525,285 440,285"/>';
  }
  window.FOOTX_fx = function (cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 600 300" fill="currentColor" aria-hidden="true">' + fxShapes('fxm' + (uid++)) + '</svg>';
  };

  // Silhouette: sloped shoulders, set-in sleeves, gentle taper and curved hem.
  var BODY = 'M140 24 C122 27 106 31 94 37 L40 64 C29 70 22 80 18 92 L3 148 C2 153 4 157 9 158 L61 175 C66 177 70 174 71 170 L85 130 C84 170 82 210 83 250 C84 320 81 380 82 432 C140 447 260 447 318 432 C319 380 316 320 317 250 C318 210 316 170 315 130 L329 170 C330 174 334 177 339 175 L391 158 C396 157 398 153 397 148 L382 92 C378 80 371 70 360 64 L306 37 C294 31 278 27 260 24 C238 34 162 34 140 24 Z';

  function fx(x, y, w, color, id) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (w / 600).toFixed(4) + ')" fill="' + color + '">' + fxShapes(id + 'm') + '</g>';
  }

  function india(x, y, color) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M2 7 C14 0 24 0 34 5 S52 9 60 3" stroke="#ff9933" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M2 11.5 C14 4.5 24 4.5 34 9.5 S52 13.5 60 7.5" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M2 16 C14 9 24 9 34 14 S52 18 60 12" stroke="#138808" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<rect x="2" y="22" width="4.6" height="8" fill="#ff9933"/><rect x="2" y="30" width="4.6" height="8" fill="#138808"/>' +
      '<text x="8.5" y="38" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="16.5" fill="' + color + '">NDIA</text></g>';
  }

  function sleeveText(transform, anchor) {
    return '<text transform="' + transform + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="12.5" fill="#f2f2f2" opacity=".9">' +
      '<tspan x="0" dy="0">TEST</tspan><tspan x="0" dy="12.5">YOUR</tspan><tspan x="0" dy="12.5">GAME</tspan></text>';
  }

  // opts: { artwork, side: 'front'|'back', name, number, seed, title }
  window.FOOTX_jersey = function (opts) {
    var a = opts.artwork, id = 'j' + (uid++), side = opts.side || 'front';
    var s = '<svg class="jersey-svg" viewBox="0 0 400 470" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(opts.title || 'FOOTX jersey') + '">' +
      '<defs>' +
      '<clipPath id="' + id + 'c"><path d="' + BODY + '"/></clipPath>' +
      '<pattern id="' + id + 'd" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="' + a.dots + '"/></pattern>' +
      '<filter id="' + id + 'n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .6 0"/></filter>' +
      '<filter id="' + id + 'b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="' + id + 's" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="9"/></filter>' +
      '<linearGradient id="' + id + 'h" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".22" stop-color="#000" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".78" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="' + id + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
      '<radialGradient id="' + id + 'r" cx=".5" cy=".3" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="200" cy="450" rx="150" ry="9" fill="#000" opacity=".4" filter="url(#' + id + 's)"/>' +
      '<g clip-path="url(#' + id + 'c)">' +
      '<rect width="400" height="470" fill="' + a.base + '"/>' +
      '<rect width="400" height="470" fill="url(#' + id + 'd)" opacity=".9"/>' +
      '<path d="' + camo(opts.seed || (side === 'front' ? 7 : 11)) + '" fill="' + a.camo + '"/>' +
      '<path d="M3 148 L61 175 L67 158 L9 132 Z" fill="' + a.trim + '"/><path d="M397 148 L339 175 L333 158 L391 132 Z" fill="' + a.trim + '"/>' +
      '<path d="M6 146 L63 172 M8 141 L65 167 M10 136 L66 162 M394 146 L337 172 M392 141 L335 167 M390 136 L334 162" stroke="#000" stroke-opacity=".14" stroke-width="1"/>';

    if (side === 'front') {
      s += india(112, 124, a.logo) +
        fx(245, 124, 50, a.logo, id) +
        '<text x="270" y="162" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-style="italic" font-weight="700" font-size="9" letter-spacing="3.2" fill="' + a.logo + '">FOOTX</text>' +
        sleeveText('translate(350 98) rotate(66)');
    } else {
      s += sleeveText('translate(50 98) rotate(-66)', 'end');
      var name = (opts.name || '').toUpperCase(), num = opts.number;
      if (name) {
        var fit = name.length > 7 ? ' textLength="200" lengthAdjust="spacingAndGlyphs"' : '';
        s += '<text x="200" y="134" text-anchor="middle" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="42" letter-spacing="2" fill="' + a.nameColor + '"' + fit + '>' + esc(name) + '</text>';
      }
      if (num !== undefined && num !== null && num !== '') {
        s += '<text x="200" y="300" text-anchor="middle" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="160" fill="' + a.numberColor + '">' + esc(num) + '</text>';
      }
    }

    s += '<rect width="400" height="470" filter="url(#' + id + 'n)" opacity=".22" style="mix-blend-mode:overlay"/>' +
      '<path d="M94 37 C97 70 92 100 85 130 M306 37 C303 70 308 100 315 130" stroke="#000" stroke-opacity=".45" stroke-width="1.4" fill="none"/>' +
      '<path d="M96 38 C99 70 94 100 87 130 M304 38 C301 70 306 100 313 130" stroke="#fff" stroke-opacity=".08" stroke-width="1" fill="none"/>' +
      '<g filter="url(#' + id + 'b)" fill="none">' +
      '<path d="M92 150 C130 200 150 260 140 340" stroke="#000" stroke-opacity=".32" stroke-width="16"/>' +
      '<path d="M108 150 C146 200 166 260 156 340" stroke="#fff" stroke-opacity=".07" stroke-width="10"/>' +
      '<path d="M308 150 C270 205 252 265 262 345" stroke="#000" stroke-opacity=".3" stroke-width="16"/>' +
      '<path d="M292 150 C254 205 236 265 246 345" stroke="#fff" stroke-opacity=".06" stroke-width="10"/>' +
      '<path d="M150 380 C160 405 170 420 175 440 M235 385 C230 405 228 425 230 442" stroke="#000" stroke-opacity=".3" stroke-width="10"/>' +
      '<path d="M40 70 C60 100 62 130 64 165 M360 70 C340 100 338 130 336 165" stroke="#000" stroke-opacity=".28" stroke-width="12"/>' +
      '</g>' +
      '<rect width="400" height="470" fill="url(#' + id + 'h)"/>' +
      '<rect width="400" height="470" fill="url(#' + id + 'v)"/>' +
      '<rect width="400" height="470" fill="url(#' + id + 'r)"/>' +
      '</g>';

    if (side === 'front') {
      s += '<path d="M152 26 Q200 42 248 26 L200 84 Z" fill="#1b1b1b"/>' +
        '<path d="M156 27 Q200 40 244 27 Q200 34 156 27 Z" fill="' + a.trim + '" opacity=".6"/>' +
        '<path d="M140 24 L200 100 L260 24 L247 22 L200 82 L153 22 Z" fill="' + a.trim + '"/>' +
        '<path d="M140 24 L200 100 L260 24 L247 22 L200 82 L153 22 Z" fill="url(#' + id + 'h)" opacity=".6"/>' +
        '<path d="M153 22 L200 82 L247 22" stroke="#000" stroke-opacity=".35" stroke-width="1" fill="none"/>';
    } else {
      s += '<path d="M150 25 Q200 33 250 25 Q200 30 150 25 Z" fill="#111"/>' +
        '<path d="M140 24 C162 34 238 34 260 24 L262 33 C240 45 160 45 138 33 Z" fill="' + a.trim + '"/>' +
        '<path d="M138 33 C160 45 240 45 262 33" stroke="#000" stroke-opacity=".3" stroke-width="1" fill="none"/>';
    }
    s += '<path d="' + BODY + '" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1"/>';
    return s + '</svg>';
  };

  // One jersey view. Uses the realistic render when the product has one, else the drawing.
  // opts: side 'front' | 'side' | 'back', name, number, title
  window.FOOTX_view = function (p, opts) {
    var r = p.render, title = esc(opts.title || p.name + ' jersey');
    if (!p.finalDesign) return '<img class="jersey-svg jersey-img soon" src="' + p.hero + '" width="1120" height="1316" alt="' + esc(p.name) + ' jersey, coming soon" draggable="false">';
    if (!r) return window.FOOTX_jersey({ artwork: p.artwork, side: opts.side === 'back' ? 'back' : 'front', name: opts.name, number: opts.number, title: opts.title });
    if (opts.side !== 'back') return '<img class="jersey-svg jersey-img" src="' + r[opts.side || 'front'] + '" width="1416" height="1724" alt="' + title + '" draggable="false">';
    var id = 'v' + (uid++), name = (opts.name || '').toUpperCase(), num = opts.number;
    var hasNum = num !== undefined && num !== null && num !== '', text = '';
    // Sizes match the sample print: letters 207 high, number 464 high, long names squeezed to the shoulders.
    if (name) text += '<text x="708" y="401" font-size="' + PRINT.name + '" fill="' + r.nameColor + '" data-max="660" data-stretch="1.16">' + esc(name) + '</text>';
    if (hasNum) text += '<text x="708" y="967" font-size="' + PRINT.number + '" fill="' + r.numberColor + '" data-max="560" data-stretch="1.18">' + esc(num) + '</text>';
    return '<svg class="jersey-svg jersey-print" viewBox="0 0 1416 1724" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + title + '">' +
      '<image href="' + r.back + '" width="1416" height="1724"/>' +
      (text ? '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="1416" height="1724"><g class="print-text" fill="#fff">' + text.replace(/ fill="[^"]*"/g, ' fill="#fff"') + '</g></mask></defs>' +
        '<g style="isolation:isolate"><g class="print-text">' + text + '</g>' +
        '<image href="' + r.shade + '" width="1416" height="1724" mask="url(#' + id + ')" style="mix-blend-mode:multiply"/></g>' : '') +
      '</svg>';
  };
  var PRINT = { name: 230, number: 538 };

  // Match the print's width and squeeze long names so they stay between the shoulders. Runs after the SVG is in the page and the font is ready.
  window.FOOTX_fit = function (root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('.print-text text'), function (t) {
      t.removeAttribute('transform');
      var w = 0; try { w = t.getComputedTextLength(); } catch (e) {}
      var max = Number(t.getAttribute('data-max'));
      var k = Number(t.getAttribute('data-stretch')); // the print is wider than the plain font
      if (w) k = Math.min(k, max / w);
      t.setAttribute('transform', 'translate(708 0) scale(' + k.toFixed(4) + ' 1) translate(-708 0)');
    });
  };
  if (document.fonts && document.fonts.load) document.fonts.load('100px Anton').then(function () { window.FOOTX_fit(); }, function () {});
})();
