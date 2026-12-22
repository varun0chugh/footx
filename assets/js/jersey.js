// Draws a FOOTX jersey as an SVG string, front or back, with optional name and number.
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

  // Smooth closed blob through jittered points on an ellipse.
  function blob(r, cx, cy, rx, ry) {
    var n = 9, pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, k = 0.65 + r() * 0.6;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    var d = '';
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n];
      if (j === 0) d += 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1);
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += 'C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }

  var camoCache = {};
  function camo(seed) {
    if (camoCache[seed]) return camoCache[seed];
    var r = rng(seed), d = '';
    for (var y = -10; y < 470; y += 42) {
      for (var x = -30 + (r() * 50); x < 440; x += 80 + r() * 50) {
        d += blob(r, x, y + r() * 20, 34 + r() * 36, 14 + r() * 12);
      }
    }
    camoCache[seed] = d;
    return d;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var BODY = 'M150 18 L100 32 L28 72 L4 150 L62 172 L86 128 L86 424 Q200 434 314 424 L314 128 L338 172 L396 150 L372 72 L300 32 L250 18 Q200 40 150 18 Z';

  function fx(x, y, s, color) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + color + '">' +
      '<polygon points="12,96 29,96 47,4 30,4"/><polygon points="30,4 80,4 73,19 27,19"/>' +
      '<polygon points="22,46 60,46 54,61 19,61"/><polygon points="64,4 82,4 116,96 98,96"/>' +
      '<polygon points="118,4 100,4 70,84 79,96"/></g>';
  }

  function india(x, y, color) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M2 6 Q16 -2 30 6 T58 6" stroke="#ff9933" stroke-width="3" fill="none"/>' +
      '<path d="M2 11 Q16 3 30 11 T58 11" stroke="#ffffff" stroke-width="2" fill="none"/>' +
      '<path d="M2 16 Q16 8 30 16 T58 16" stroke="#138808" stroke-width="3" fill="none"/>' +
      '<rect x="2" y="21" width="5" height="9" fill="#ff9933"/><rect x="2" y="30" width="5" height="8" fill="#138808"/>' +
      '<text x="9" y="38" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="17" fill="' + color + '">NDIA</text></g>';
  }

  // opts: { artwork, side: 'front'|'back', name, number, seed, title }
  window.FOOTX_jersey = function (opts) {
    var a = opts.artwork, id = 'j' + (uid++), side = opts.side || 'front';
    var out = '<svg class="jersey-svg" viewBox="0 0 400 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(opts.title || 'FOOTX jersey') + '">' +
      '<defs>' +
      '<clipPath id="' + id + 'c"><path d="' + BODY + '"/></clipPath>' +
      '<pattern id="' + id + 'd" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2" fill="' + a.dots + '"/></pattern>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
      '</defs>' +
      '<g clip-path="url(#' + id + 'c)">' +
      '<rect width="400" height="440" fill="' + a.base + '"/>' +
      '<rect width="400" height="440" fill="url(#' + id + 'd)"/>' +
      '<path d="' + camo(opts.seed || (side === 'front' ? 7 : 11)) + '" fill="' + a.camo + '"/>' +
      '<rect width="400" height="440" fill="url(#' + id + 'g)"/>' +
      '</g>' +
      '<path d="' + BODY + '" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="2"/>' +
      // ribbed cuffs
      '<path d="M4 150 L62 172 L68 156 L10 134 Z" fill="' + a.trim + '"/>' +
      '<path d="M396 150 L338 172 L332 156 L390 134 Z" fill="' + a.trim + '"/>';

    if (side === 'front') {
      out += '<path d="M164 18 L200 70 L236 18 Q200 34 164 18 Z" fill="#f2f2f2"/>' +
        '<path d="M150 18 L200 90 L250 18 L236 18 L200 70 L164 18 Z" fill="' + a.trim + '"/>' +
        india(112, 118, a.logo) +
        fx(246, 116, 0.36, a.logo) +
        '<text x="268" y="166" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-style="italic" font-weight="700" font-size="10" letter-spacing="3" fill="' + a.logo + '">FOOTX</text>' +
        '<text transform="translate(352 104) rotate(68)" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="13" fill="#ffffff" opacity=".92"><tspan x="0" dy="0">TEST</tspan><tspan x="0" dy="13">YOUR</tspan><tspan x="0" dy="13">GAME</tspan></text>';
    } else {
      out += '<path d="M150 18 Q200 40 250 18 L250 28 Q200 52 150 28 Z" fill="' + a.trim + '"/>' +
        '<text transform="translate(48 104) rotate(-68)" text-anchor="end" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="13" fill="#ffffff" opacity=".92"><tspan x="0" dy="0">TEST</tspan><tspan x="0" dy="13">YOUR</tspan><tspan x="0" dy="13">GAME</tspan></text>';
      var name = (opts.name || '').toUpperCase(), num = opts.number;
      if (name) {
        var fit = name.length > 7 ? ' textLength="210" lengthAdjust="spacingAndGlyphs"' : '';
        out += '<text x="200" y="128" text-anchor="middle" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="46" letter-spacing="2" fill="' + a.nameColor + '"' + fit + '>' + esc(name) + '</text>';
      }
      if (num !== undefined && num !== null && num !== '') {
        out += '<text x="200" y="300" text-anchor="middle" font-family="Oswald, Impact, sans-serif" font-weight="700" font-size="170" fill="' + a.numberColor + '">' + esc(num) + '</text>';
      }
    }
    return out + '</svg>';
  };
})();
