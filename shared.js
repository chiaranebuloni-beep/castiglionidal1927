/* Castiglioni 1927 – script condiviso bozze A/B (solo locale, carrello dimostrativo) */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // menu mobile
  var burger = $('[data-burger]');
  if (burger) burger.addEventListener('click', function () {
    document.body.classList.toggle('menu-open');
  });
  $$('[data-nav] a').forEach(function (a) {
    a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
  });

  // comparsa lenta allo scroll
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-rv]').forEach(function (el) { io.observe(el); });

  // parallax leggero
  var px = $$('[data-px]');
  var tick = false;
  function par() {
    var vh = window.innerHeight;
    px.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var k = parseFloat(el.getAttribute('data-px')) || 0.08;
      el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + 'px,0) scale(1.08)';
    });
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true });
  par();

  // header: ombra leggera dopo lo scroll
  var hd = $('[data-header]');
  function hs() { if (hd) hd.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', hs, { passive: true }); hs();

  // carrello dimostrativo
  var KEY = 'castiglioni_cart_demo';
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  var drawer = $('[data-drawer]');
  function render() {
    var n = cart.reduce(function (s, i) { return s + i.q; }, 0);
    $$('[data-count]').forEach(function (c) { c.textContent = n; c.classList.toggle('on', n > 0); });
    var list = $('[data-cart-list]');
    if (!list) return;
    if (!cart.length) { list.innerHTML = '<p class="cart-empty">Il carrello è vuoto.</p>'; return; }
    list.innerHTML = cart.map(function (i, k) {
      return '<div class="cart-row"><img src="' + i.img + '" alt=""><div><b>' + i.name + '</b><span>Quantità ' + i.q +
        '</span></div><button data-rm="' + k + '" aria-label="Rimuovi">×</button></div>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      var id = add.getAttribute('data-add');
      var f = cart.filter(function (i) { return i.id === id; })[0];
      if (f) f.q++; else cart.push({ id: id, name: add.getAttribute('data-name'), img: add.getAttribute('data-img'), q: 1 });
      save(); render();
      add.classList.add('added'); var t = add.textContent; add.textContent = 'Aggiunto';
      setTimeout(function () { add.classList.remove('added'); add.textContent = t; }, 1400);
      return;
    }
    var rm = e.target.closest('[data-rm]');
    if (rm) { cart.splice(+rm.getAttribute('data-rm'), 1); save(); render(); return; }
    if (e.target.closest('[data-cart-open]')) { drawer.classList.add('open'); return; }
    if (e.target.closest('[data-cart-close]')) { drawer.classList.remove('open'); }
  });
  render();
})();
