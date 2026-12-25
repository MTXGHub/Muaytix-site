/* Upcoming nights, the mobile booking bar. Details come from CFG (built from kiatpetch-dated/event.json and
   published-dates.json), never typed here. Nothing in this file decides whether tickets are on sale: the booking
   widget and the database do that. If anything here fails, the page still works and the widget is untouched. */
(function () {
  var CFG = @@CFG@@;
  var root = document.getElementById('mtx-ke');
  if (!root) return;

  function two(n) { return (n < 10 ? '0' : '') + n; }
  function bangkokToday() {
    var now = new Date();
    var b = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 7 * 3600000);
    return b.getFullYear() + '-' + two(b.getMonth() + 1) + '-' + two(b.getDate());
  }
  function plusDays(iso, n) {
    var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
    return d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate());
  }
  function clock(hhmm) {
    var p = String(hhmm || CFG.defaultStart).split(':'), h = parseInt(p[0], 10), m = parseInt(p[1] || '0', 10);
    return (h % 12 === 0 ? 12 : h % 12) + ':' + two(m) + (h < 12 ? ' AM' : ' PM');
  }
  function say(iso, opts) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'UTC' }, opts)).format(new Date(iso + 'T12:00:00Z')); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  /* A night is over six hours after it starts, by Bangkok time. */
  function isOver(n) {
    var start = Date.parse(n.date + 'T' + String(n.startTime || CFG.defaultStart) + ':00+07:00');
    return isNaN(start) ? false : Date.now() >= start + 6 * 3600000;
  }
  function target(n) {
    return CFG.pages.indexOf(n.date) !== -1
      ? { href: CFG.seriesPath + '/' + n.date, label: 'See ' + say(n.date, { weekday: 'long' }) + ' tickets' }
      : { href: '#book-tickets', label: 'Choose seats' };
  }

  var section = document.getElementById('upcoming');
  var today = bangkokToday();
  fetch(CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                   body: JSON.stringify({ action: 'events', from: today, to: plusDays(today, 400) }) })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.events || !section) return;
      var nights = d.events.filter(function (n) { return n.series === CFG.series && !isOver(n); })
        .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      if (!nights.length) return;

      var first = nights[0], t = target(first), box = document.getElementById('mtx-ke-next');
      var left = el('div');
      left.appendChild(el('span', 'mtx-ke__nextk', 'Next event'));
      left.appendChild(el('strong', '', say(first.date, { weekday: 'long', day: 'numeric', month: 'long' })));
      left.appendChild(el('span', 'mtx-ke__nextsub', CFG.venue + '. First fight ' + clock(first.startTime) + '.'));
      var a = el('a', 'mtx-ke__btn mtx-ke__btn--white', t.label); a.href = t.href;
      box.textContent = ''; box.appendChild(left); box.appendChild(a);

      var list = document.getElementById('mtx-ke-more'); list.textContent = '';
      nights.slice(1, 4).forEach(function (n) {
        var tt = target(n), li = el('li'), info = el('div');
        info.appendChild(el('strong', '', say(n.date, { weekday: 'long', day: 'numeric', month: 'long' })));
        info.appendChild(el('span', '', 'First fight ' + clock(n.startTime)));
        var b = el('a', 'mtx-ke__btn mtx-ke__btn--small', tt.label); b.href = tt.href;
        li.appendChild(info); li.appendChild(b); list.appendChild(li);
      });
      if (nights.length > 1) list.className += ' has-rows';
      section.setAttribute('data-up', 'ok');
    })
    .catch(function () {});

  /* Mobile booking bar: on once the hero button and the booking section are both off screen. */
  var bar = document.getElementById('mtx-ke-bar'), hero = document.getElementById('mtx-ke-herobtn'), book = document.getElementById('book-tickets');
  if (bar && 'IntersectionObserver' in window) {
    var seen = { hero: true, book: false };
    var update = function () { bar.classList.toggle('is-on', !seen.hero && !seen.book); };
    [[hero, 'hero'], [book, 'book']].forEach(function (p) {
      if (!p[0]) { seen[p[1]] = false; return; }
      new IntersectionObserver(function (e) { seen[p[1]] = e[0].isIntersecting; update(); }).observe(p[0]);
    });
  }
})();
