// FOOTX store: shared layout, theme, cart and page logic.
(function () {
  var CONFIG = {
    email: 'footxindia26@gmail.com',
    instagram: 'https://www.instagram.com/footxindia07',
    youtube: 'https://www.youtube.com/@footxindia-f4q',
    moj: 'https://mojapp.in/@footxindian07',
    paymentsLive: false // switch on once Cashfree is approved
  };
  window.FOOTX_CONFIG = CONFIG;

  var ICONS = {
    moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 14H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4l-5 3 2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>'
  };

  function $(s, el) { return (el || document).querySelector(s); }
  function $all(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function url(p) { return p.id + '-jersey.html'; }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Storage: localStorage, with window.name as a fallback so the theme and cart
     survive page changes even where localStorage is blocked. ---------- */
  var Store = {
    _name: function () { try { return JSON.parse(window.name || '{}') || {}; } catch (e) { return {}; } },
    get: function (k) {
      var v = null;
      try { v = localStorage.getItem(k); } catch (e) {}
      if (v === null) { var n = Store._name(); if (k in n) v = n[k]; }
      return v;
    },
    set: function (k, v) {
      try { localStorage.setItem(k, v); } catch (e) {}
      var n = Store._name(); n[k] = v;
      try { window.name = JSON.stringify(n); } catch (e) {}
    }
  };

  /* ---------- Theme ----------
     Kept in data-mode, not data-theme: some viewers and browser add-ons write their own data-theme on the page. */
  var root = document.documentElement;
  function showTheme(t) {
    root.setAttribute('data-mode', t);
    var m = $('meta[name="theme-color"]'); if (m) m.content = t === 'light' ? '#f4f5f7' : '#08080a';
  }
  function setTheme(t) { showTheme(t); Store.set('footx-theme', t); }
  function savedTheme() { showTheme(Store.get('footx-theme') === 'light' ? 'light' : 'dark'); }
  function toggleTheme() { setTheme(root.getAttribute('data-mode') === 'light' ? 'dark' : 'light'); }
  // Back and Forward can bring back an old copy of a page, and the shop may be open in two tabs: match the saved choice.
  window.addEventListener('pageshow', function (e) { if (e.persisted) { savedTheme(); updateCount(); } });
  window.addEventListener('storage', function (e) { if (e.key === 'footx-theme') savedTheme(); if (e.key === 'footx-cart') updateCount(); });

  /* ---------- Cart ---------- */
  var Cart = {
    read: function () { try { return (JSON.parse(Store.get('footx-cart')) || []).filter(function (i) { return window.FOOTX_findProduct(i.id); }); } catch (e) { return []; } },
    write: function (items) { Store.set('footx-cart', JSON.stringify(items)); updateCount(); },
    add: function (item) {
      var items = Cart.read();
      var same = items.find(function (i) { return i.id === item.id && i.size === item.size && i.printed === item.printed && i.name === item.name && i.number === item.number; });
      if (same) same.qty += item.qty; else items.push(item);
      Cart.write(items);
    },
    unitPrice: function (i) { var p = window.FOOTX_findProduct(i.id); return p ? (i.printed ? p.printed : p.plain) : 0; },
    total: function () { return Cart.read().reduce(function (s, i) { return s + Cart.unitPrice(i) * i.qty; }, 0); },
    count: function () { return Cart.read().reduce(function (s, i) { return s + i.qty; }, 0); }
  };
  function updateCount() { var el = $('#cart-count'); if (!el) return; var n = Cart.count(); el.textContent = n; el.hidden = n === 0; }

  /* ---------- 3D jersey ---------- */
  function j3d(p, back, extra) {
    back = back || {};
    return '<div class="j3d' + (extra || '') + '"><div class="j3d-tilt"><div class="j3d-flip">' +
      '<div class="j3d-face front">' + window.FOOTX_view(p, { side: 'front', number: back.number, title: p.name + ' jersey, front' }) + '</div>' +
      '<div class="j3d-face back">' + window.FOOTX_view(p, { side: 'back', name: back.name, number: back.number, title: p.name + ' jersey, back' }) + '</div>' +
      '</div></div></div>';
  }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tilt(area) {
    if (calm || !area) return;
    var t = $('.j3d-tilt', area); if (!t) return;
    area.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = area.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      t.style.transform = 'rotateY(' + (x * 16).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg)';
    });
    area.addEventListener('pointerleave', function () { t.style.transform = ''; });
  }

  // Shown wherever someone is about to order
  function madeToOrder(many) {
    return '<div class="mto">' + ICONS.tag + '<div><b>Made to order. No returns, refunds or exchanges.</b><span>' + (many ? 'Your order is' : 'Your jersey is') +
      ' printed only after you pay, so please check the size' + (many ? 's' : '') + ' and spelling. If it arrives damaged or misprinted, we replace it free. <a href="exchange.html">Policy</a></span></div></div>';
  }

  /* ---------- Depth ----------
     Sets --dx and --dy (-1 to 1) on an element as the cursor crosses it; the stylesheet moves each layer by its own amount. */
  function depth(el, gyro) {
    if (calm || !el) return;
    var tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    function frame() {
      x += (tx - x) * .085; y += (ty - y) * .085;
      var done = Math.abs(tx - x) + Math.abs(ty - y) < .002; if (done) { x = tx; y = ty; }
      el.style.setProperty('--dx', x.toFixed(4)); el.style.setProperty('--dy', y.toFixed(4));
      raf = done ? 0 : requestAnimationFrame(frame);
    }
    function to(a, b) { tx = Math.max(-1, Math.min(1, a)); ty = Math.max(-1, Math.min(1, b)); if (!raf) raf = requestAnimationFrame(frame); }
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect(); to((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
    });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') to(0, 0); });
    // Android phones report tilt without asking. iPhones need a permission pop-up, so there only the scroll moves the layers.
    var D = window.DeviceOrientationEvent;
    if (gyro && D && !D.requestPermission && window.matchMedia('(pointer: coarse)').matches) {
      var g0 = null, b0 = null;
      window.addEventListener('deviceorientation', function (e) {
        if (e.gamma === null || window.scrollY > el.offsetHeight) return;
        if (g0 === null) { g0 = e.gamma; b0 = e.beta; }
        g0 += (e.gamma - g0) * .01; b0 += (e.beta - b0) * .01; // follow the way the phone is held
        to((e.gamma - g0) / 16, (e.beta - b0) / 16);
      });
    }
  }
  function initDepth() {
    if (calm) return;
    $all('.launch-stage').forEach(function (l) { depth(l); });
    var o = $('.owner'); if (!o) return;
    depth(o, true); depth($('.maker-wrap'));
    var q = 0;
    window.addEventListener('scroll', function () {
      if (!q) q = requestAnimationFrame(function () { q = 0; o.style.setProperty('--ds', Math.min(1, Math.max(0, window.scrollY / o.offsetHeight)).toFixed(4)); });
    }, { passive: true });
  }

  /* ---------- Layout ---------- */
  function header(active) {
    var links = [['shop.html', 'Shop', 'shop'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']];
    return '<header class="site-header"><div class="container nav">' +
      '<a class="brand" href="index.html" aria-label="FOOTX home">' + window.FOOTX_fx('brand-mark') + '<span class="brand-word">FOOTX</span></a>' +
      '<nav class="nav-links" id="nav-links" aria-label="Main">' + links.map(function (l) {
        return '<a href="' + l[0] + '"' + (active === l[2] ? ' aria-current="page"' : '') + '>' + l[1] + '</a>';
      }).join('') + '</nav>' +
      '<div class="nav-actions">' +
      '<button class="icon-btn theme-toggle" id="theme-toggle" type="button" aria-label="Switch between dark and light mode">' + ICONS.moon + ICONS.sun + '</button>' +
      '<a class="icon-btn" href="cart.html" aria-label="Cart">' + ICONS.bag + '<span class="cart-count" id="cart-count" hidden>0</span></a>' +
      '<button class="icon-btn menu-btn" id="menu-btn" type="button" aria-label="Menu" aria-expanded="false">' + ICONS.menu + '</button>' +
      '</div></div></header>';
  }
  function footer() {
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
      '<div class="footer-lead"><p>Official jerseys of<br>FOOTX India.</p><a class="footer-mail" href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a></div>' +
      '<div><h4>Shop</h4><ul>' + window.FOOTX_PRODUCTS.map(function (p) { return '<li><a href="' + url(p) + '">' + p.name + (p.finalDesign ? '' : ' <small>Soon</small>') + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h4>Help</h4><ul><li><a href="shipping.html">Shipping</a></li><li><a href="exchange.html">Returns</a></li><li><a href="size-guide.html">Size guide</a></li><li><a href="contact.html">Contact</a></li></ul></div>' +
      '<div><h4>Follow</h4><ul><li><a href="' + CONFIG.youtube + '" target="_blank" rel="noopener">YouTube</a></li><li><a href="' + CONFIG.instagram + '" target="_blank" rel="noopener">Instagram</a></li><li><a href="' + CONFIG.moj + '" target="_blank" rel="noopener">Moj</a></li></ul></div>' +
      '</div>' +
      '<div class="footer-word" aria-hidden="true">FOOTX</div>' +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' FOOTX India</span><span><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></span></div>' +
      '</div></footer>';
  }

  // On the homepage the header sits over the photo and turns solid once you scroll.
  function initHeader() {
    if (document.body.dataset.page !== 'home') return;
    var h = $('.site-header');
    function f() { h.classList.toggle('over', window.scrollY < 40 && !$('#nav-links').classList.contains('open')); }
    window.addEventListener('scroll', f, { passive: true }); $('#menu-btn').addEventListener('click', f); f();
  }

  function cleanName(v) { return v.replace(/[^A-Za-z .'-]/g, '').slice(0, window.FOOTX_PRINT_RULES.nameMax); }
  function cleanNumber(v) { v = v.replace(/\D/g, '').slice(0, 2); return v.length === 2 && v[0] === '0' ? v[1] : v; }

  /* ---------- Homepage: try a name and number ---------- */
  function initMaker() {
    var root = $('#maker'); if (!root) return;
    var list = window.FOOTX_PRODUCTS.filter(function (p) { return p.finalDesign; }), p = list[0];
    var view = $('#mk-view'), n = $('#mk-name'), k = $('#mk-number'), pick = $('#mk-pick');
    pick.innerHTML = list.map(function (x) { return '<button class="opt" type="button" data-id="' + x.id + '">' + x.name + '</button>'; }).join('');
    function draw() {
      view.innerHTML = window.FOOTX_view(p, { side: 'back', name: n.value.trim() || 'ELITE', number: k.value === '' ? (p.id === 'goalkeeper' ? '1' : '10') : k.value, title: 'Back of the ' + p.name + ' jersey with your name and number' });
      window.FOOTX_fit(view);
      $('#mk-price').textContent = inr(p.printed);
      $all('button', pick).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === p.id)); });
    }
    pick.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { p = window.FOOTX_findProduct(b.dataset.id); draw(); } });
    n.addEventListener('input', function () { var v = cleanName(n.value); if (v !== n.value) n.value = v; draw(); });
    k.addEventListener('input', function () { k.value = cleanNumber(k.value); draw(); });
    root.addEventListener('submit', function (e) {
      e.preventDefault();
      Store.set('footx-draft', JSON.stringify({ name: n.value.trim(), number: k.value }));
      location.href = url(p);
    });
    draw();
  }

  function toast(html) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3500);
  }

  function reveal() {
    var els = $all('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- Cards ---------- */
  function renderGrid(el) {
    if (!el) return;
    el.innerHTML = window.FOOTX_PRODUCTS.map(function (p) {
      return '<a class="card reveal" href="' + url(p) + '">' +
        '<div class="card-media">' + (p.finalDesign ? '' : '<span class="tag">Coming soon</span>') + j3d(p, { name: 'ELITE', number: p.id === 'goalkeeper' ? '1' : '10' }) + '</div>' +
        '<div class="card-body"><div><h3>' + p.name + '</h3><p>' + p.tagline + '</p></div><div class="price">From ' + inr(p.plain) + '</div></div></a>';
    }).join('');
    $all('.card', el).forEach(function (c) {
      var m = $('.card-media', c), j = $('.j3d', c);
      c.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch' && !$('.tag', c)) j.classList.add('is-back'); });
      c.addEventListener('pointerleave', function () { j.classList.remove('is-back'); });
      tilt(m);
    });
  }

  /* ---------- Homepage runway ----------
     One number drives everything: `p` is the current jersey position as a float.
     Each jersey's depth is d = wrap(i - p, M), read from a table and interpolated,
     so the line walks forward when you drag, scroll sideways or press the arrow keys. */
  function initRunway() {
    var root = $('#runway'); if (!root) return;
    var stage = $('#rw-stage'), line = $('#rw-line'), rail = $('#rw-rail');
    var P = window.FOOTX_PRODUCTS, N = P.length, M = N < 5 ? N * 2 : N; // short ranges stand in the line twice, so it never has a gap
    var KD = [-1, 0, 1, 2, 3];
    var K = {
      x: [1.22, .68, .385, .21, .11],   // centre, fraction of stage width
      f: [1.08, .86, .775, .72, .69],   // bottom edge, fraction of stage height
      h: [.95, .7, .47, .32, .24],      // jersey height, fraction of stage height
      b: [0, 0, 1.5, 4, 8],             // blur px on screen
      o: [0, 1, 1, .8, 0]
    };
    function at(arr, d) {
      for (var i = 0; i < KD.length - 1; i++) if (d <= KD[i + 1]) { var t = (d - KD[i]) / (KD[i + 1] - KD[i]); return arr[i] + (arr[i + 1] - arr[i]) * t; }
      return arr[arr.length - 1];
    }
    function wrap(v, n) { return ((v + 1) % n + n) % n - 1; }

    line.innerHTML = Array.apply(null, { length: M }).map(function (_, i) {
      var p = P[i % N];
      return '<div class="rw-m" data-i="' + i % N + '"><img src="' + p.hero + '" alt="' + (i < N ? p.name + ' jersey, front' : '') + '" width="1120" height="1316" draggable="false"></div>';
    }).join('');
    var ms = $all('.rw-m', line);
    if (rail) rail.innerHTML = P.map(function (p, i) {
      return '<button class="rw-item" type="button" data-i="' + i + '">' + window.FOOTX_view(p, { side: 'back', name: 'ELITE', number: p.id === 'goalkeeper' ? '1' : '10' }) +
        '<span><b>' + p.name + '</b><small>' + (p.finalDesign ? 'From ' + inr(p.plain) : 'Coming soon') + '</small>' + '</span></button>';
    }).join('');
    var roll = $('#rw-roll');
    roll.innerHTML = '<div class="rw-roll-track">' + P.concat([P[0]]).map(function (_, i) { return '<div>' + ('0' + ((i % N) + 1)).slice(-2) + '</div>'; }).join('') + '</div>';
    var track = $('.rw-roll-track', roll);

    var W = 0, H = 0, BASE = 1.1, w0 = 0, h0 = 0;
    function measure() {
      W = stage.clientWidth; H = stage.clientHeight;
      var phone = W < 700;
      K.x = phone ? [1.6, .5, .2, .1, .05] : [1.22, .68, .385, .21, .11];
      K.h = phone ? [.66, .46, .34, .24, .18] : [.95, .7, .47, .32, .24];
      K.f = phone ? [.92, .7, .61, .56, .53] : [1.08, .86, .775, .72, .69];
      h0 = H * BASE; w0 = h0 * 400 / 470;
      ms.forEach(function (m) { m.style.width = w0 + 'px'; m.style.height = h0 + 'px'; });
      last = null; paint();
    }
    var p = 0, target = 0, last = null, active = -1;
    function paint() {
      if (p === last) return; last = p;
      ms.forEach(function (m, i) {
        var d = wrap(i - p, M);
        var s = at(K.h, d) * H / h0;
        var x = at(K.x, d) * W - w0 * s / 2, y = at(K.f, d) * H - h0 * s;
        m.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
        var bl = Math.round(at(K.b, d) / s * 2) / 2; // half-pixel steps, so the blur is not redrawn every frame
        m.style.filter = bl > 0.15 ? 'blur(' + bl.toFixed(2) + 'px)' : 'none';
        m.style.opacity = at(K.o, d).toFixed(3);
        m.style.zIndex = String(100 - Math.round(d * 10));
      });
      var frac = ((p % N) + N) % N;
      track.style.transform = 'translateY(' + (-frac * (track.children[0].offsetHeight || 0)) + 'px)';
      var a = Math.round(frac) % N;
      if (a !== active) {
        active = a; var pr = P[a];
        $('#rw-name').textContent = pr.name;
        $('#rw-price').textContent = pr.finalDesign ? inr(pr.printed) + ' printed · ' + inr(pr.plain) + ' plain' : 'Coming soon';
        $('#rw-shop').href = url(pr); $('#rw-shop span').textContent = pr.finalDesign ? 'Personalise' : 'View';
        if (rail) $all('.rw-item', rail).forEach(function (b) { b.setAttribute('aria-current', String(Number(b.dataset.i) === a)); });
      }
    }
    var raf = 0, t0 = 0;
    function tick(t) {
      var dt = Math.min(50, t - (t0 || t)); t0 = t;
      if (calm) p = target; else p += (target - p) * (1 - Math.exp(-dt * .0072));
      if (Math.abs(target - p) < .0004) p = target;
      paint();
      if (p !== target || dragging) raf = requestAnimationFrame(tick); else { raf = 0; t0 = 0; }
    }
    function go(t) { target = t; if (!raf) raf = requestAnimationFrame(tick); }
    function jump(i) { // shortest way round to jersey i
      var cur = Math.round(target), diff = ((i - cur) % N + N) % N; if (diff > N / 2) diff -= N; go(cur + diff);
    }

    var dragging = false, sx = 0, sy = 0, st = 0, moved = 0, wt = 0;
    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button')) return;
      dragging = true; sx = e.clientX; sy = e.clientY; st = target; moved = 0; stage.classList.add('dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (x) {}
      go(target);
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx), Math.abs(e.clientY - sy));
      go(st - dx / Math.max(150, W * .3));
    });
    function up(e) {
      if (!dragging) return; dragging = false; stage.classList.remove('dragging');
      if (moved < 6) {
        var m = document.elementsFromPoint(e.clientX, e.clientY).map(function (el) { return el.closest && el.closest('.rw-m'); }).filter(Boolean)[0];
        if (m) { var i = Number(m.dataset.i); if (i === active) location.href = url(P[i]); else jump(i); return; }
      }
      go(Math.round(target));
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical scroll stays with the page
      e.preventDefault(); go(target + Math.max(-120, Math.min(120, e.deltaX)) / 420);
      clearTimeout(wt); wt = setTimeout(function () { go(Math.round(target)); }, 150);
    }, { passive: false });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(Math.round(target) + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(Math.round(target) - 1); }
      if (e.key === 'Enter' && e.target === stage) location.href = url(P[active]);
    });
    $('#rw-next').addEventListener('click', function () { go(Math.round(target) + 1); });
    $('#rw-prev').addEventListener('click', function () { go(Math.round(target) - 1); });
    if (rail) rail.addEventListener('click', function (e) { var b = e.target.closest('.rw-item'); if (b) jump(Number(b.dataset.i)); });

    window.addEventListener('resize', measure);
    $('.rw-of', root).textContent = '/ ' + ('0' + N).slice(-2);
    measure();
    if (!calm) { p = -.9; go(0); } // the line walks in on load
  }

  /* ---------- Product page ---------- */
  function initProduct() {
    var root = $('#product'); if (!root) return;
    var p = window.FOOTX_findProduct(root.dataset.id) || window.FOOTX_PRODUCTS[0];
    var R = window.FOOTX_PRINT_RULES;
    if (!p.finalDesign) {
      root.classList.add('is-soon');
      root.innerHTML = '<div class="stage"><div class="stage-main">' + window.FOOTX_view(p, {}) + '</div></div>' +
        '<div class="buy"><span class="label">Coming soon</span><h1>' + p.name + ' Jersey</h1><div class="price-big" id="price">' + inr(p.printed) + '</div>' +
        '<p class="muted">With your name and number. ' + inr(p.plain) + ' plain.</p>' +
        '<p>The design is on its way. Follow FOOTX India to see it first.</p>' +
        '<div class="buy-row"><a class="btn btn-primary" href="' + CONFIG.instagram + '" target="_blank" rel="noopener">Follow on Instagram</a><a class="btn btn-outline" href="elite-jersey.html">See the Elite</a></div></div>';
      return;
    }
    var photos = (p.render ? [{ src: p.render.side, alt: p.name + ' jersey, side view', cut: true }] : []).concat(p.photos);
    var state = { size: null, printed: true, name: '', number: '', qty: 1, photo: -1, back: true };

    root.innerHTML =
      '<div class="stage"><div class="stage-main" id="stage">' + j3d(p, {}, ' is-back') +
      '<div class="stage-switch" id="switch"><button type="button" data-side="front" aria-pressed="false">Front</button><button type="button" data-side="back" aria-pressed="true">Back</button></div></div>' +
      (photos.length ? '<div class="thumbs" id="thumbs"><button class="thumb" type="button" data-photo="-1" aria-pressed="true" aria-label="Jersey view">' + window.FOOTX_view(p, { side: 'front' }) + '</button>' +
        photos.map(function (ph, i) { return '<button class="thumb" type="button" data-photo="' + i + '" aria-pressed="false" aria-label="' + esc(ph.alt) + '"><img' + (ph.cut ? ' class="cut"' : '') + ' src="' + ph.src + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="buy"><span class="label">FOOTX India</span><h1>' + p.name + ' Jersey</h1>' +
      '<div class="price-big" id="price"></div><p class="muted" style="font-size:.88rem;margin:0">Free delivery · 6 to 8 days</p>' +
      '<div class="field"><div class="field-head"><span>Personalisation</span></div><div class="options" id="print-opts">' +
      '<button class="opt" type="button" data-printed="1" aria-pressed="true">Name &amp; number<small>' + inr(p.printed) + '</small></button>' +
      '<button class="opt" type="button" data-printed="0" aria-pressed="false">Plain<small>' + inr(p.plain) + '</small></button></div>' +
      '<div class="print-fields" id="print-fields" style="margin-top:.6rem"><div class="row-2">' +
      '<input class="input" id="in-name" maxlength="' + R.nameMax + '" placeholder="Name" autocomplete="off" aria-label="Name to print">' +
      '<input class="input" id="in-number" inputmode="numeric" maxlength="2" placeholder="Number" autocomplete="off" aria-label="Number to print"></div>' +
      '<p class="note">Up to ' + R.nameMax + ' letters and a number from 0 to ' + R.numberMax + '. Printed exactly as typed.</p><p class="err" id="err-print"></p></div></div>' +
      '<div class="field"><div class="field-head"><span>Size</span><a href="size-guide.html">Size guide</a></div><div class="sizes" id="sizes">' +
      window.FOOTX_SIZES.map(function (s) { return '<button class="opt" type="button" data-size="' + s + '" aria-pressed="false">' + s + '<small>' + window.FOOTX_CHEST[s] + '″</small></button>'; }).join('') + '</div><p class="note">Fits chest, in inches. Between two sizes? Choose the larger one.</p><p class="err" id="err-size"></p></div>' +
      madeToOrder() +
      '<div class="buy-row"><div class="qty"><button type="button" id="qty-minus" aria-label="Decrease quantity">−</button><input id="qty" value="1" aria-label="Quantity" readonly><button type="button" id="qty-plus" aria-label="Increase quantity">+</button></div>' +
      '<button class="btn btn-primary" id="add" type="button">Add to cart</button></div><div class="alert err-box" id="add-msg" role="alert"></div>' +
      '<div class="facts">' +
      '<details open><summary>Details</summary><ul>' + p.details.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul></details>' +
      '<details><summary>Delivery</summary><p>Made to order and delivered free anywhere in India in 6 to 8 days. Prepaid orders only: UPI, cards and netbanking.</p></details>' +
      '<details><summary>Returns and exchanges</summary><p>Each jersey is made to order, so it cannot be returned, refunded or exchanged, including for size. If yours arrives damaged or misprinted, email us within 7 days of delivery and we replace it free. <a href="exchange.html">Full policy</a></p></details>' +
      '</div></div>';

    var stage = $('#stage'), jj = $('.j3d', stage);
    tilt(stage);
    function setSide(back) {
      state.back = back; state.photo = -1;
      jj.classList.toggle('is-back', back);
      $all('#switch button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.side === 'back') === back)); });
      showPhoto(-1);
    }
    function showPhoto(i) {
      state.photo = i;
      var img = $('img.stage-photo', stage);
      if (i < 0) { if (img) img.remove(); $('#switch').hidden = false; }
      else {
        if (!img) { img = document.createElement('img'); img.className = 'stage-photo'; stage.appendChild(img); }
        img.src = photos[i].src; img.alt = photos[i].alt; img.classList.toggle('cut', !!photos[i].cut); $('#switch').hidden = true;
      }
      $all('#thumbs .thumb').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.photo) === i)); });
    }
    function drawBack() {
      var face = $('.j3d-face.back', stage);
      face.innerHTML = window.FOOTX_view(p, { side: 'back', name: state.printed ? (state.name || 'YOUR NAME') : '', number: state.printed ? (state.number === '' ? '10' : state.number) : '', title: p.name + ' jersey, back' });
      if (p.render.print.chest) $('.j3d-face.front', stage).innerHTML = window.FOOTX_view(p, { side: 'front', number: state.printed ? (state.number === '' ? '10' : state.number) : '', title: p.name + ' jersey, front' });
      window.FOOTX_fit(stage);
    }
    function drawPrice() {
      var t = inr((state.printed ? p.printed : p.plain) * state.qty);
      $('#price').textContent = t; if ($('#bar-price')) $('#bar-price').textContent = t;
    }

    // What is still missing: said next to each field and again under the button. Returns the first field to fix.
    var tried = false;
    function check() {
      var noName = state.printed && !state.name, noNum = state.printed && state.number === '', noSize = !state.size;
      var print = noName && noNum ? 'enter the name and number to print' : noName ? 'enter the name to print' : noNum ? 'enter the number to print' : '';
      $('#in-name').setAttribute('aria-invalid', String(noName)); $('#in-number').setAttribute('aria-invalid', String(noNum));
      $('#sizes').classList.toggle('bad', noSize);
      $('#err-print').textContent = print ? 'Please ' + print + '.' : '';
      $('#err-size').textContent = noSize ? 'Please choose a size.' : '';
      var todo = [print, noSize ? 'choose a size' : ''].filter(Boolean).join(' and ');
      $('#add-msg').innerHTML = todo ? '<b>Not added yet. Please ' + todo + '.</b>' + (print ? '<span>Don’t want printing? <button class="link-btn" type="button" id="go-plain">Choose Plain, ' + inr(p.plain) + '</button></span>' : '') : '';
      return noName ? $('#in-name') : noNum ? $('#in-number') : noSize ? $('#sizes') : null;
    }
    function recheck() { if (tried) check(); }
    $('#add-msg').addEventListener('click', function (e) { if (e.target.id === 'go-plain') $('#print-opts [data-printed="0"]').click(); });

    $('#switch').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setSide(b.dataset.side === 'back'); });
    if ($('#thumbs')) $('#thumbs').addEventListener('click', function (e) { var b = e.target.closest('.thumb'); if (b) showPhoto(Number(b.dataset.photo)); });
    $('#print-opts').addEventListener('click', function (e) {
      var b = e.target.closest('.opt'); if (!b) return;
      state.printed = b.dataset.printed === '1';
      $all('#print-opts .opt').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      $('#print-fields').hidden = !state.printed;
      drawBack(); drawPrice(); recheck();
    });
    $('#in-name').addEventListener('input', function (e) {
      var v = cleanName(e.target.value);
      if (v !== e.target.value) e.target.value = v;
      state.name = v.trim(); recheck(); drawBack(); if (!state.back || state.photo >= 0) setSide(true);
    });
    $('#in-number').addEventListener('input', function (e) {
      var v = cleanNumber(e.target.value);
      e.target.value = v; state.number = v; recheck(); drawBack(); if (!state.back || state.photo >= 0) setSide(true);
    });
    $('#sizes').addEventListener('click', function (e) {
      var b = e.target.closest('.opt'); if (!b) return;
      state.size = b.dataset.size;
      $all('#sizes .opt').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      recheck();
    });
    $('#qty-minus').addEventListener('click', function () { state.qty = Math.max(1, state.qty - 1); $('#qty').value = state.qty; drawPrice(); });
    $('#qty-plus').addEventListener('click', function () { state.qty = Math.min(10, state.qty + 1); $('#qty').value = state.qty; drawPrice(); });
    $('#add').addEventListener('click', function () {
      tried = true;
      var first = check();
      if (first) {
        first.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
        if (first.tagName === 'INPUT') first.focus({ preventScroll: true });
        return;
      }
      tried = false;
      Cart.add({ id: p.id, size: state.size, printed: state.printed, name: state.printed ? state.name.toUpperCase() : '', number: state.printed ? state.number : '', qty: state.qty });
      toast('<span>' + p.name + ' Jersey, size ' + state.size + ', added<small>Made to order: no returns or exchanges</small></span><a href="cart.html">View cart</a>');
    });
    // Name and number typed on the homepage
    var draft = null; try { draft = JSON.parse(Store.get('footx-draft') || 'null'); } catch (e) {}
    if (draft) { state.name = cleanName(draft.name || ''); state.number = cleanNumber(draft.number || ''); $('#in-name').value = state.name; $('#in-number').value = state.number; Store.set('footx-draft', 'null'); }
    drawBack(); drawPrice();

    // Phones: keep the price and button in reach while the main one is off screen
    var bar = document.createElement('div'); bar.className = 'buybar';
    bar.innerHTML = '<div><b>' + p.name + ' Jersey</b><span id="bar-price"></span></div><button class="btn btn-primary" type="button">Add to cart</button>';
    document.body.appendChild(bar);
    $('button', bar).addEventListener('click', function () { $('#add').click(); });
    function place() { bar.classList.toggle('show', window.scrollY > 120 && $('#add').getBoundingClientRect().top > window.innerHeight - 20); }
    window.addEventListener('scroll', place, { passive: true }); window.addEventListener('resize', place);
    drawPrice();
  }

  /* ---------- Cart page ---------- */
  function initCart() {
    var root = $('#cart'); if (!root) return;
    function render() {
      var items = Cart.read();
      if (!items.length) {
        root.innerHTML = '<div class="empty"><h2>Your cart is empty</h2><p class="muted">Choose a jersey to get started.</p><a class="btn btn-primary" href="shop.html">Shop jerseys</a></div>';
        return;
      }
      var anyPrinted = items.some(function (i) { return i.printed; });
      var total = Cart.total();
      var soon = !CONFIG.paymentsLive;
      root.innerHTML = (soon ? '<div class="alert soon-box"><b>Online payment opens soon</b><span>You can’t place an order yet. Your cart stays saved on this device. <a href="' + CONFIG.instagram + '" target="_blank" rel="noopener">Follow us on Instagram</a> to know when orders open.</span></div>' : '') +
        '<div class="cart-layout"><div>' +
        items.map(function (i, idx) {
          var p = window.FOOTX_findProduct(i.id); if (!p) return '';
          return '<div class="cart-item"><div class="thumbbox">' + window.FOOTX_view(p, { side: i.printed ? 'back' : 'front', name: i.name, number: i.number, title: p.name + ' jersey' }) + '</div>' +
            '<div><h3>' + p.name + ' Jersey</h3><div class="meta">Size ' + i.size + '</div><div class="meta">' + (i.printed ? esc(i.name) + ' · ' + esc(i.number) : 'Plain') + '</div>' +
            '<div class="meta">Qty ' + i.qty + '</div><button class="link-btn" type="button" data-remove="' + idx + '">Remove</button></div>' +
            '<div class="price">' + inr(Cart.unitPrice(i) * i.qty) + '</div></div>';
        }).join('') +
        '<h2 style="margin-top:2.6rem;font-size:1.8rem">Delivery details</h2>' +
        '<form id="checkout" class="form-grid" novalidate>' +
        '<div class="full"><label for="f-name">Full name</label><input class="input" id="f-name" name="name" required autocomplete="name"></div>' +
        '<div><label for="f-phone">Mobile number</label><input class="input" id="f-phone" name="phone" required inputmode="tel" maxlength="10" pattern="[6-9][0-9]{9}" autocomplete="tel-national"></div>' +
        '<div><label for="f-email">Email</label><input class="input" id="f-email" name="email" type="email" required autocomplete="email"></div>' +
        '<div class="full"><label for="f-addr">Address</label><textarea class="input" id="f-addr" name="address" rows="2" required autocomplete="street-address"></textarea></div>' +
        '<div><label for="f-city">City</label><input class="input" id="f-city" name="city" required autocomplete="address-level2"></div>' +
        '<div><label for="f-state">State</label><input class="input" id="f-state" name="state" required autocomplete="address-level1"></div>' +
        '<div><label for="f-pin">Pincode</label><input class="input" id="f-pin" name="pincode" required inputmode="numeric" maxlength="6" pattern="[1-9][0-9]{5}" autocomplete="postal-code"></div>' +
        '</form></div>' +
        '<aside class="panel"><h3>Summary</h3>' +
        '<div class="sum-row"><span>Subtotal</span><span>' + inr(total) + '</span></div>' +
        '<div class="sum-row"><span>Delivery</span><span>Free</span></div>' +
        '<div class="sum-row total"><span>Total</span><span>' + inr(total) + '</span></div>' +
        madeToOrder(true) +
        (anyPrinted ? '<label class="check"><input type="checkbox" id="spell-ok"> <span>I have checked the spelling of the name and number. Spelling mistakes cannot be exchanged.</span></label>' : '') +
        '<label class="check"><input type="checkbox" id="terms-ok"> <span>I understand my order is non-refundable and non-exchangeable because it is made to order. I agree to the <a href="terms.html">terms</a> and <a href="exchange.html">policy</a>.</span></label>' +
        '<button class="btn btn-primary btn-block" id="pay" type="button">' + (soon ? 'Payment opens soon' : 'Pay ' + inr(total)) + '</button>' +
        '<div class="alert' + (soon ? ' soon-box' : ' err-box') + '" id="pay-msg" role="alert"></div>' +
        '<p class="note">Prepaid: UPI, cards, netbanking.</p>' +
        '</aside></div>';

      window.FOOTX_fit(root);
      $all('[data-remove]').forEach(function (b) {
        b.addEventListener('click', function () { var it = Cart.read(); it.splice(Number(b.dataset.remove), 1); Cart.write(it); render(); });
      });
      $('#pay').addEventListener('click', function () {
        var form = $('#checkout'), msg = $('#pay-msg');
        if (soon) { msg.innerHTML = '<b>Online payment will be active soon.</b><span>No order was placed and nothing was charged. Your cart stays saved on this device.</span>'; return; }
        if (!form.checkValidity()) { form.reportValidity(); msg.textContent = 'Please fill in all delivery details.'; return; }
        if (anyPrinted && !$('#spell-ok').checked) { msg.textContent = 'Please confirm the spelling of the name and number.'; return; }
        if (!$('#terms-ok').checked) { msg.textContent = 'Please confirm the made to order terms.'; return; }
        msg.className = 'alert'; msg.textContent = 'Opening secure payment…';
        var btn = this, customer = {}; btn.disabled = true;
        $all('[name]', form).forEach(function (f) { customer[f.name] = f.value.trim(); });
        fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: Cart.read(), customer: customer }) })
          .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error); return d; }); })
          .then(function (d) { return loadScript('https://sdk.cashfree.com/js/v3/cashfree.js').then(function () { return window.Cashfree({ mode: d.mode }).checkout({ paymentSessionId: d.session, redirectTarget: '_self' }); }); })
          .then(function (r) { if (r && r.error) throw new Error(r.error.message); })
          .catch(function (e) { btn.disabled = false; msg.className = 'alert err-box'; msg.textContent = (e && e.message) || 'Payment could not be opened. Please try again.'; });
      });
    }
    render();
  }

  function loadScript(src) {
    return new Promise(function (ok, no) {
      var el = document.createElement('script'); el.src = src; el.onload = ok;
      el.onerror = function () { no(new Error('Payment could not be opened. Please check your connection and try again.')); };
      document.head.appendChild(el);
    });
  }

  /* ---------- After payment ---------- */
  function initOrder() {
    var root = $('#order'); if (!root) return;
    var id = (new URLSearchParams(location.search).get('id') || '').replace(/[^A-Za-z0-9-]/g, ''), tries = 0;
    function show(h, t, btn) { root.innerHTML = '<h1>' + h + '</h1><p class="muted">' + t + '</p>' + (btn || ''); }
    var home = '<a class="btn btn-primary" href="shop.html">Back to jerseys</a>', mail = '<a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a>';
    if (!id) { show('No order found', 'Open this page from your order link, or email ' + mail + '.', home); return; }
    show('Checking your payment', 'This takes a few seconds.');
    (function check() {
      fetch('/api/order?id=' + encodeURIComponent(id)).then(function (r) { return r.json(); }).then(function (d) {
        if (d.status === 'PAID') { Cart.write([]); show('Order confirmed', 'Order <b>' + id + '</b>. We have emailed your receipt. Your jersey arrives in 6 to 8 days.', home); }
        else if (d.status === 'ACTIVE' && ++tries < 6) setTimeout(check, 2500);
        else show('Payment not completed', 'Order <b>' + id + '</b> has not been paid. Your cart is still saved. If money left your account, email ' + mail + ' with this order number.', '<a class="btn btn-primary" href="cart.html">Back to cart</a>');
      }).catch(function () { show('We could not check your payment', 'If money left your account, email ' + mail + ' with order <b>' + id + '</b>.', home); });
    })();
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var h = $('#site-header'), f = $('#site-footer');
    if (h) h.outerHTML = header(document.body.dataset.page);
    if (f) f.outerHTML = footer();
    $('#theme-toggle').addEventListener('click', toggleTheme);
    $('#menu-btn').addEventListener('click', function () {
      var open = $('#nav-links').classList.toggle('open');
      this.setAttribute('aria-expanded', String(open));
    });
    $all('[data-email]').forEach(function (a) { a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email; });
    $all('[data-social]').forEach(function (a) { a.href = CONFIG[a.dataset.social]; });
    $all('[data-fx]').forEach(function (el) { el.outerHTML = window.FOOTX_fx(el.className); });
    initHeader();
    initDepth();
    initMaker();
    initRunway();
    renderGrid($('#product-grid'));
    initProduct();
    initCart();
    initOrder();
    updateCount();
    window.FOOTX_fit();
    reveal();
  });
})();
