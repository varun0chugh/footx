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
    moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 14H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    fx: '<svg class="brand-mark" viewBox="0 0 120 100" fill="currentColor" aria-hidden="true"><polygon points="12,96 29,96 47,4 30,4"/><polygon points="30,4 80,4 73,19 27,19"/><polygon points="22,46 60,46 54,61 19,61"/><polygon points="64,4 82,4 116,96 98,96"/><polygon points="118,4 100,4 70,84 79,96"/></svg>'
  };

  function $(s, el) { return (el || document).querySelector(s); }
  function $all(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  window.FOOTX_inr = inr;

  /* ---------- Theme ---------- */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('footx-theme', t); } catch (e) {}
  }
  function toggleTheme() {
    setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  }

  /* ---------- Cart ---------- */
  var Cart = {
    read: function () { try { return JSON.parse(localStorage.getItem('footx-cart')) || []; } catch (e) { return []; } },
    write: function (items) { try { localStorage.setItem('footx-cart', JSON.stringify(items)); } catch (e) {} updateCount(); },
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
  window.FOOTX_cart = Cart;
  function updateCount() {
    var el = $('#cart-count'); if (!el) return;
    var n = Cart.count(); el.textContent = n; el.hidden = n === 0;
  }

  /* ---------- Layout ---------- */
  function header(active) {
    var links = [['index.html', 'Home', 'home'], ['shop.html', 'Shop', 'shop'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']];
    return '<header class="site-header"><div class="container nav">' +
      '<a class="brand" href="index.html" aria-label="FOOTX home">' + ICONS.fx + '<span class="brand-word">FOOTX</span></a>' +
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
    var y = new Date().getFullYear();
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
      '<div><a class="brand" href="index.html">' + ICONS.fx + '<span class="brand-word">FOOTX</span></a>' +
      '<p class="muted" style="margin-top:1rem;font-size:.9rem;max-width:22rem">Made-to-order football jerseys from FOOTX India. Your name, your number. Free delivery across India.</p></div>' +
      '<div><h4>Shop</h4><ul>' + window.FOOTX_PRODUCTS.map(function (p) { return '<li><a href="product.html?id=' + p.id + '">' + p.name + ' Jersey</a></li>'; }).join('') + '</ul></div>' +
      '<div><h4>Help</h4><ul><li><a href="shipping.html">Shipping</a></li><li><a href="exchange.html">Exchange &amp; refunds</a></li><li><a href="contact.html">Contact</a></li><li><a href="privacy.html">Privacy</a></li><li><a href="terms.html">Terms</a></li></ul></div>' +
      '<div><h4>Follow</h4><ul><li><a href="' + CONFIG.youtube + '" target="_blank" rel="noopener">YouTube</a></li><li><a href="' + CONFIG.instagram + '" target="_blank" rel="noopener">Instagram</a></li><li><a href="' + CONFIG.moj + '" target="_blank" rel="noopener">Moj</a></li></ul></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© ' + y + ' FOOTX India. All rights reserved.</span><span>Prepaid orders only · UPI, cards, netbanking</span></div>' +
      '</div></footer>';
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
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- Shared bits ---------- */
  function productCard(p) {
    return '<a class="card reveal" href="product.html?id=' + p.id + '">' +
      (p.finalDesign ? '' : '<span class="badge">Preview artwork</span>') +
      '<div class="card-media">' + window.FOOTX_jersey({ artwork: p.artwork, side: 'front', title: p.name + ' jersey' }) + '</div>' +
      '<div class="card-body"><h3>' + p.name + ' Jersey</h3><p>' + p.tagline + '</p>' +
      '<div class="price">' + inr(p.printed) + ' <small>with name &amp; number · ' + inr(p.plain) + ' plain</small></div></div></a>';
  }
  function renderGrid(el) { if (el) el.innerHTML = window.FOOTX_PRODUCTS.map(productCard).join(''); }

  /* ---------- Product page ---------- */
  function initProduct() {
    var root = $('#product'); if (!root) return;
    var id = new URLSearchParams(location.search).get('id') || location.hash.slice(1) || 'elite';
    var p = window.FOOTX_findProduct(id) || window.FOOTX_PRODUCTS[0];
    document.title = p.name + ' Jersey · FOOTX';
    var R = window.FOOTX_PRINT_RULES;
    var state = { size: null, printed: true, name: '', number: '', qty: 1, view: 'back' };

    var views = [{ key: 'back', label: 'Back with your name' }, { key: 'front', label: 'Front' }].concat(p.photos.map(function (ph, i) { return { key: 'photo' + i, photo: ph }; }));

    root.innerHTML =
      '<div class="stage"><div class="stage-main" id="stage"></div>' +
      '<div class="thumbs" id="thumbs">' + views.map(function (v) {
        var inner = v.photo ? '<img src="' + v.photo.src + '" alt="" loading="lazy">' : window.FOOTX_jersey({ artwork: p.artwork, side: v.key, title: v.label });
        return '<button class="thumb" type="button" data-view="' + v.key + '" aria-label="' + esc(v.photo ? v.photo.alt : v.label) + '">' + inner + '</button>';
      }).join('') + '</div>' +
      (p.finalDesign ? (p.photos.length ? '<p class="note">Illustration shows the design. Photos show the real printed jersey.</p>' : '') : '<p class="note">Preview artwork. The final ' + p.name + ' design is coming soon.</p>') +
      '</div>' +
      '<div class="buy"><span class="eyebrow">FOOTX India · Made to order</span><h1>' + p.name + ' Jersey</h1><p class="muted">' + p.tagline + '</p>' +
      '<div class="price-big" id="price"></div><p class="muted" style="font-size:.85rem;margin:0">Free delivery across India · Delivered in 6 to 8 days</p>' +
      '<span class="field-label">Personalise</span><div class="chips" id="print-opts">' +
      '<button class="chip" type="button" data-printed="1" aria-pressed="true">Name &amp; number · ' + inr(p.printed) + '</button>' +
      '<button class="chip" type="button" data-printed="0" aria-pressed="false">Plain · ' + inr(p.plain) + '</button></div>' +
      '<div class="print-fields" id="print-fields"><span class="field-label">Name and number</span><div class="row-2">' +
      '<input class="input" id="in-name" maxlength="' + R.nameMax + '" placeholder="Name (up to ' + R.nameMax + ' letters)" autocomplete="off" aria-label="Name to print">' +
      '<input class="input" id="in-number" inputmode="numeric" maxlength="2" placeholder="No. 0–' + R.numberMax + '" autocomplete="off" aria-label="Number to print"></div>' +
      '<p class="note">Your name and number appear live on the jersey. Please check the spelling: we print exactly what you type.</p></div>' +
      '<span class="field-label">Size</span><div class="chips" id="sizes">' + window.FOOTX_SIZES.map(function (s) { return '<button class="chip" type="button" data-size="' + s + '" aria-pressed="false">' + s + '</button>'; }).join('') + '</div>' +
      '<p class="note"><a href="size-guide.html">Size guide</a></p>' +
      '<span class="field-label">Quantity</span><div class="qty"><button type="button" id="qty-minus" aria-label="Decrease">−</button><input id="qty" value="1" aria-label="Quantity" readonly><button type="button" id="qty-plus" aria-label="Increase">+</button></div>' +
      '<div style="margin-top:1.6rem"><button class="btn btn-gold btn-block" id="add" type="button">Add to cart</button><p class="note" id="add-msg" role="alert"></p></div>' +
      '<div class="assure"><div><b>Free</b>delivery</div><div><b>6–8 days</b>to your door</div><div><b>Prepaid</b>UPI · cards</div></div>' +
      '<ul class="details">' + p.details.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul></div>';

    function drawStage() {
      var stage = $('#stage'), v = views.find(function (x) { return x.key === state.view; });
      if (v.photo) stage.innerHTML = '<img src="' + v.photo.src + '" alt="' + esc(v.photo.alt) + '">';
      else stage.innerHTML = window.FOOTX_jersey({ artwork: p.artwork, side: v.key, name: state.printed ? (state.name || 'YOUR NAME') : '', number: state.printed ? (state.number === '' ? '10' : state.number) : '', title: p.name + ' jersey ' + v.key });
      $all('#thumbs .thumb').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === state.view)); });
    }
    function drawPrice() { $('#price').textContent = inr((state.printed ? p.printed : p.plain) * state.qty); }
    function draw() { drawStage(); drawPrice(); }

    $('#thumbs').addEventListener('click', function (e) { var b = e.target.closest('.thumb'); if (b) { state.view = b.dataset.view; drawStage(); } });
    $('#print-opts').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.printed = b.dataset.printed === '1';
      $all('#print-opts .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      $('#print-fields').hidden = !state.printed;
      if (state.view !== 'front' && !state.view.startsWith('photo')) state.view = 'back';
      draw();
    });
    $('#in-name').addEventListener('input', function (e) {
      var v = e.target.value.replace(/[^A-Za-z .'-]/g, '').slice(0, R.nameMax);
      if (v !== e.target.value) e.target.value = v;
      state.name = v.trim(); state.view = 'back'; drawStage();
    });
    $('#in-number').addEventListener('input', function (e) {
      var v = e.target.value.replace(/\D/g, '').slice(0, 2);
      if (v.length === 2 && v[0] === '0') v = v[1];
      e.target.value = v; state.number = v; state.view = 'back'; drawStage();
    });
    $('#sizes').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.size = b.dataset.size;
      $all('#sizes .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      $('#add-msg').textContent = '';
    });
    $('#qty-minus').addEventListener('click', function () { state.qty = Math.max(1, state.qty - 1); $('#qty').value = state.qty; drawPrice(); });
    $('#qty-plus').addEventListener('click', function () { state.qty = Math.min(10, state.qty + 1); $('#qty').value = state.qty; drawPrice(); });
    $('#add').addEventListener('click', function () {
      var msg = $('#add-msg');
      if (!state.size) { msg.textContent = 'Please choose a size.'; return; }
      if (state.printed && (!state.name || state.number === '')) { msg.textContent = 'Please enter the name and number to print, or choose Plain.'; return; }
      msg.textContent = '';
      Cart.add({ id: p.id, size: state.size, printed: state.printed, name: state.printed ? state.name.toUpperCase() : '', number: state.printed ? state.number : '', qty: state.qty });
      toast('Added ' + p.name + ' Jersey (' + state.size + ') to your cart. <a href="cart.html">View cart</a>');
    });
    draw();
  }

  /* ---------- Cart page ---------- */
  function initCart() {
    var root = $('#cart'); if (!root) return;
    function render() {
      var items = Cart.read();
      if (!items.length) {
        root.innerHTML = '<div class="empty"><h2>Your cart is empty</h2><p class="muted">Pick a jersey and make it yours.</p><a class="btn btn-gold" href="shop.html">Shop jerseys</a></div>';
        return;
      }
      var anyPrinted = items.some(function (i) { return i.printed; });
      var total = Cart.total();
      root.innerHTML = '<div class="cart-layout"><div>' +
        items.map(function (i, idx) {
          var p = window.FOOTX_findProduct(i.id); if (!p) return '';
          return '<div class="cart-item">' + window.FOOTX_jersey({ artwork: p.artwork, side: i.printed ? 'back' : 'front', name: i.name, number: i.number, title: p.name + ' jersey' }) +
            '<div><h3>' + p.name + ' Jersey</h3><div class="meta">Size ' + i.size + ' · ' + (i.printed ? 'Name: <strong>' + esc(i.name) + '</strong> · Number: <strong>' + esc(i.number) + '</strong>' : 'Plain, no name or number') + '</div>' +
            '<div class="meta">Qty ' + i.qty + ' × ' + inr(Cart.unitPrice(i)) + '</div><button class="link-btn" type="button" data-remove="' + idx + '">Remove</button></div>' +
            '<div class="price">' + inr(Cart.unitPrice(i) * i.qty) + '</div></div>';
        }).join('') +
        '<h2 style="margin-top:2rem;font-size:1.3rem">Delivery details</h2>' +
        '<form id="checkout" class="form-grid" novalidate>' +
        '<div class="full"><label for="f-name">Full name</label><input class="input" id="f-name" name="name" required autocomplete="name"></div>' +
        '<div><label for="f-phone">Mobile number</label><input class="input" id="f-phone" name="phone" required inputmode="tel" maxlength="10" pattern="[6-9][0-9]{9}" autocomplete="tel-national"></div>' +
        '<div><label for="f-email">Email</label><input class="input" id="f-email" name="email" type="email" required autocomplete="email"></div>' +
        '<div class="full"><label for="f-addr">Address (house, street, area)</label><textarea class="input" id="f-addr" name="address" rows="2" required autocomplete="street-address"></textarea></div>' +
        '<div><label for="f-city">City</label><input class="input" id="f-city" name="city" required autocomplete="address-level2"></div>' +
        '<div><label for="f-state">State</label><input class="input" id="f-state" name="state" required autocomplete="address-level1"></div>' +
        '<div><label for="f-pin">Pincode</label><input class="input" id="f-pin" name="pincode" required inputmode="numeric" maxlength="6" pattern="[1-9][0-9]{5}" autocomplete="postal-code"></div>' +
        '</form></div>' +
        '<aside class="panel"><h3>Order summary</h3>' +
        '<div class="sum-row"><span>Items (' + Cart.count() + ')</span><span>' + inr(total) + '</span></div>' +
        '<div class="sum-row"><span>Delivery</span><span class="gold">Free</span></div>' +
        '<div class="sum-row total"><span>Total</span><span class="gold">' + inr(total) + '</span></div>' +
        (anyPrinted ? '<label class="check"><input type="checkbox" id="spell-ok"> <span>I have checked the spelling of the name and number. Jerseys are printed exactly as typed, and spelling mistakes cannot be exchanged.</span></label>' : '') +
        '<label class="check"><input type="checkbox" id="terms-ok"> <span>I agree to the <a href="terms.html">terms</a> and the <a href="exchange.html">exchange policy</a> (no returns or refunds).</span></label>' +
        '<button class="btn btn-gold btn-block" id="pay" type="button">Pay ' + inr(total) + '</button>' +
        '<p class="note" id="pay-msg" role="alert"></p>' +
        '<p class="note">Secure prepaid checkout: UPI, debit and credit cards, netbanking. Made to order and delivered in 6 to 8 days.</p>' +
        '</aside></div>';

      $all('[data-remove]').forEach(function (b) {
        b.addEventListener('click', function () { var it = Cart.read(); it.splice(Number(b.dataset.remove), 1); Cart.write(it); render(); });
      });
      $('#pay').addEventListener('click', function () {
        var form = $('#checkout'), msg = $('#pay-msg');
        if (!form.checkValidity()) { form.reportValidity(); msg.textContent = 'Please fill in all delivery details.'; return; }
        if (anyPrinted && !$('#spell-ok').checked) { msg.textContent = 'Please confirm the spelling of the name and number.'; return; }
        if (!$('#terms-ok').checked) { msg.textContent = 'Please accept the terms and exchange policy.'; return; }
        if (!CONFIG.paymentsLive) { msg.textContent = 'Online payment is being switched on. Orders open very soon!'; return; }
        msg.textContent = '';
        // Payment flow is added in step 3 (Cashfree).
      });
    }
    render();
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var active = document.body.dataset.page;
    var h = $('#site-header'), f = $('#site-footer');
    if (h) h.outerHTML = header(active);
    if (f) f.outerHTML = footer();
    $('#theme-toggle').addEventListener('click', toggleTheme);
    $('#menu-btn').addEventListener('click', function () {
      var nav = $('#nav-links'), open = nav.classList.toggle('open');
      this.setAttribute('aria-expanded', String(open));
    });
    $all('[data-email]').forEach(function (a) { a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email; });
    $all('[data-social]').forEach(function (a) { a.href = CONFIG[a.dataset.social]; });
    var hj = $('#hero-jersey');
    if (hj) hj.innerHTML = window.FOOTX_jersey({ artwork: window.FOOTX_PRODUCTS[0].artwork, side: 'back', name: 'FOOTX', number: '7', title: 'FOOTX Elite jersey' });
    renderGrid($('#product-grid'));
    initProduct();
    initCart();
    updateCount();
    reveal();
  });
})();
