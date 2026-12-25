/* Sets the page state and reads live availability. Event details come from CFG (event.json), not from this file.
   Never decides whether tickets are on sale: the booking widget and the database do that. This only changes
   what the page around the widget says. If anything here fails, the page stays in its default "open" state
   and the widget carries on as normal. */
(function () {
  var CFG = @@CFG@@;
  var root = document.getElementById('mtx-kd');
  if (!root) return;

  var startMs = Date.parse(CFG.startLocalISO);
  var cutoffMs = startMs - CFG.cutoffMinutes * 60000;
  var overMs = startMs + 6 * 3600000;
  var full = false;

  function state() {
    var now = Date.now();
    if (isNaN(startMs)) return 'open';
    if (now >= overMs) return 'past';
    if (now >= cutoffMs) return 'closed';
    return full ? 'full' : 'open';
  }
  function apply() { root.setAttribute('data-state', state()); }
  apply();
  setInterval(apply, 60000);

  /* Mobile booking bar: shown once the hero button and the booking section are both off screen. */
  var bar = document.getElementById('mtx-kd-bar');
  var heroBtn = document.getElementById('mtx-kd-herobtn');
  var booking = document.getElementById('choose-tickets-section');
  if (bar && 'IntersectionObserver' in window) {
    var seen = { hero: true, book: false };
    var update = function () { bar.classList.toggle('is-on', !seen.hero && !seen.book); };
    var watch = function (el, key) {
      if (!el) { seen[key] = false; return; }
      new IntersectionObserver(function (e) { seen[key] = e[0].isIntersecting; update(); }).observe(el);
    };
    watch(heroBtn, 'hero'); watch(booking, 'book');
  }

  /* Live availability: the same answer the widget uses. */
  var API = 'https://jlwopomkqeawrxlapwpc.supabase.co/functions/v1/availability';
  function pickCurrency(prices) {
    var have = {};
    (prices || []).forEach(function (p) { have[p.currency] = true; });
    if (have.gbp) return 'gbp';
    for (var i = 0; i < (prices || []).length; i++) if (prices[i].currency !== 'thb') return prices[i].currency;
    return null;
  }
  function amountIn(c, cur) {
    for (var i = 0; i < (c.prices || []).length; i++) if (c.prices[i].currency === cur) return c.prices[i].unitAmount;
    return null;
  }
  function money(a, cur) {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur.toUpperCase(), currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: a % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(a / 100);
  }
  function offers(open, cur) {
    var out = [];
    open.forEach(function (c) {
      var a = amountIn(c, cur);
      if (a === null) return;
      out.push({ '@type': 'Offer', name: c.name, price: (a / 100).toFixed(2), priceCurrency: cur.toUpperCase(),
        availability: 'https://schema.org/InStock', url: CFG.origin + CFG.path });
    });
    return out;
  }

  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
               body: JSON.stringify({ action: 'availability', eventKey: CFG.eventKey }) })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.classes) return;
      var open = d.classes.filter(function (c) { return c.status === 'available' || c.status === 'limited'; });
      full = open.length === 0;
      apply();
      if (full) return;
      var cur = pickCurrency(open[0].prices);
      if (!cur) return;

      var best = null;
      open.forEach(function (c) {
        var a = amountIn(c, cur);
        if (a !== null && (best === null || a < best.a)) best = { a: a, n: c.name };
      });
      var el = document.getElementById('mtx-kd-from');
      if (el && best) { el.textContent = best.n + ' from ' + money(best.a, cur); el.hidden = false; }

      /* Structured data: Offers are written from the live answer, only for classes on sale right now. */
      var ld = document.getElementById('mtx-kd-ld');
      if (ld) {
        try {
          var j = JSON.parse(ld.textContent);
          var ev = (j['@graph'] || []).filter(function (n) { return n['@type'] === 'SportsEvent'; })[0];
          var list = offers(open, cur);
          if (ev && list.length) { ev.offers = list; ld.textContent = JSON.stringify(j); }
        } catch (e) {}
      }
    })
    .catch(function () {});
})();
