// The FX crest, and the realistic jersey views with the buyer's name and number drawn on them.
(function () {
  var uid = 0;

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

  // One jersey view. opts: side 'front' | 'side' | 'back', name, number, title.
  // The name and number are live text over the blank render, shaded by the white render so they follow the folds.
  window.FOOTX_view = function (p, opts) {
    var r = p.render, side = opts.side || 'front', title = esc(opts.title || p.name + ' jersey');
    if (!p.finalDesign) return '<img class="jersey-svg jersey-img soon" src="' + p.hero + '" width="1120" height="1316" alt="' + esc(p.name) + ' jersey, coming soon" draggable="false">';
    var pr = r.print, num = opts.number, hasNum = num !== undefined && num !== null && num !== '', name = (opts.name || '').toUpperCase();
    var lines = side === 'back' ? [[name, pr.name], [hasNum ? num : '', pr.number]] : side === 'front' && pr.chest ? [[hasNum ? num : '', pr.chest]] : [];
    var text = lines.filter(function (l) { return l[0] !== ''; }).map(function (l) {
      var o = l[1];
      return '<text x="' + o.x + '" y="' + o.y + '" font-size="' + o.size + '" fill="' + pr.color + '"' +
        (pr.edge ? ' stroke="' + pr.edge + '" stroke-width="' + (o.edge || 12) + '" paint-order="stroke" stroke-linejoin="round"' : '') +
        ' data-x="' + o.x + '" data-max="' + o.max + '" data-stretch="' + o.stretch + '">' + esc(l[0]) + '</text>';
    }).join('');
    var src = side === 'back' ? r.back : r[side];
    if (side !== 'back' && !text) return '<img class="jersey-svg jersey-img" src="' + src + '" width="1416" height="1724" alt="' + title + '" draggable="false">';
    var id = 'v' + (uid++), shade = side === 'back' ? r.shade : r.frontShade;
    return '<svg class="jersey-svg jersey-print" viewBox="0 0 1416 1724" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + title + '">' +
      '<image href="' + src + '" width="1416" height="1724"/>' +
      (text ? '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="1416" height="1724"><g class="print-text">' + text.replace(/ (fill|stroke)="[^"]*"/g, ' $1="#fff"') + '</g></mask></defs>' +
        '<g style="isolation:isolate"><g class="print-text">' + text + '</g>' +
        '<image href="' + shade + '" width="1416" height="1724" mask="url(#' + id + ')" style="mix-blend-mode:multiply"/></g>' : '') +
      '</svg>';
  };

  // Match the print's width and squeeze long names so they stay between the shoulders. Runs after the SVG is in the page and the font is ready.
  window.FOOTX_fit = function (root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('.print-text text'), function (t) {
      t.removeAttribute('transform');
      var w = 0; try { w = t.getComputedTextLength(); } catch (e) {}
      var max = Number(t.getAttribute('data-max')), x = Number(t.getAttribute('data-x'));
      var k = Number(t.getAttribute('data-stretch')); // the print is wider than the plain font
      if (w) k = Math.min(k, max / w);
      t.setAttribute('transform', 'translate(' + x + ' 0) scale(' + k.toFixed(4) + ' 1) translate(' + -x + ' 0)');
    });
  };
  if (document.fonts && document.fonts.load) document.fonts.load('100px Anton').then(function () { window.FOOTX_fit(); }, function () {});
})();
