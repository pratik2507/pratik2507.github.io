/* Home page: the sheet you can fix, and three demos that run on project output in assets/data. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-IN'); };

  /* a row of choice buttons; returns a function that redraws it */
  function choices(box, get, set) {
    return function draw(items) {
      box.innerHTML = '';
      items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.innerHTML = it[1]; b.setAttribute('aria-pressed', String(it[0] === get()));
        b.addEventListener('click', function () {
          set(it[0]);
          $$('.chip', box).forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
        });
        box.appendChild(b);
      });
    };
  }
  /* load a demo shortly before it scrolls into view */
  function whenNear(el, file, start) {
    var seen = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      seen.disconnect();
      fetch('assets/data/' + file + '?v=20261216').then(function (r) { if (!r.ok) throw r; return r.json(); }).then(start)
        .catch(function () { var p = $('.demo-src', el); p.textContent = 'The demo data did not load. Refresh the page to try again.'; });
    }, { rootMargin: '500px' });
    seen.observe(el);
  }

  /* ---------- the sheet ---------- */
  (function () {
    var rows = $$('#sheetRows tr'), btns = $$('#fixes .fix'), on = {}, timers = [];
    var has = function (r, k) { return (' ' + r.getAttribute('data-k') + ' ').indexOf(' ' + k + ' ') > -1; };
    function draw() {
      var sum = 0;
      rows.forEach(function (r) {
        var c = r.children, gone = (has(r, 'dupe') && on.dupe) || (has(r, 'test') && on.test), n = +r.getAttribute('data-n');
        var text = has(r, 'text'), asText = text && !on.text;
        r.classList.toggle('gone', gone);
        if (!gone && !asText) sum += n;                    /* a spreadsheet skips numbers stored as text */
        c[1].className = !gone && (has(r, 'dupe') || has(r, 'test')) ? 'bad' : '';
        [[c[2], 'date'], [c[3], 'label']].forEach(function (p) {
          p[0].textContent = p[0].getAttribute(on.tidy ? 'data-ok' : 'data-raw');
          p[0].className = has(r, p[1]) ? (on.tidy ? 'good' : 'doubt') : '';
        });
        c[4].textContent = c[4].getAttribute(text && on.text ? 'data-ok' : 'data-raw');
        c[4].className = 'num' + (asText ? ' astext bad' : text ? ' good' : '');
      });
      var left = btns.filter(function (b) { return !on[b.getAttribute('data-fix')]; }).length, right = sum === 839;
      $('#sheetTotal').textContent = inr(sum);
      $('#sheetTotal').className = 'num ' + (right ? 'good' : 'bad');
      $('#sheetNote').textContent = right ? (left ? 'Correct total. One fix left, so reports by date and vehicle work too.' : 'It adds up now.')
        : 'Wrong, and nothing in the sheet says so.';
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(!!on[b.getAttribute('data-fix')])); });
      $('#sheetReset').textContent = left ? 'Fix everything' : 'Undo all fixes';
    }
    function stop() { timers.forEach(clearTimeout); timers = []; }
    function play(wait) {
      stop();
      ['dupe', 'test', 'text', 'tidy'].filter(function (k) { return !on[k]; }).forEach(function (k, i) {
        if (calm) { on[k] = true; return; }
        timers.push(setTimeout(function () { on[k] = true; draw(); }, wait + i * 1100));
      });
      draw();
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { stop(); var k = b.getAttribute('data-fix'); on[k] = !on[k]; draw(); }); });
    $('#sheetReset').addEventListener('click', function () {
      if (btns.some(function (b) { return !on[b.getAttribute('data-fix')]; })) play(150); else { stop(); on = {}; draw(); }
    });
    draw(); play(2200);
  })();

  /* ---------- ola ---------- */
  whenNear($('#olaDemo'), 'ola.json', function (D) {
    var st = { v: 'All', d: 'All', m: 'b', h: null }, box = $('#olaBars'), bars = [];
    var hour = function (h) { return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); };
    function series() {
      var days = st.d === 'All' ? ['Weekday', 'Weekend'] : [st.d], vs = st.v === 'All' ? D.vehicles : [st.v];
      var nd = days.reduce(function (a, d) { return a + D.days[d]; }, 0);
      return Array.from({ length: 24 }, function (_, h) {
        var b = 0, c = 0, r = 0;
        days.forEach(function (d) { vs.forEach(function (v) { var x = D.rows[d + '|' + v]; b += x[0][h]; c += x[1][h]; r += x[2][h]; }); });
        return { b: b / nd, c: b ? c / b : 0, f: c ? r / c : 0, n: b };
      });
    }
    var show = { b: function (x) { return x.b.toFixed(1); }, f: function (x) { return inr(x.f); }, c: function (x) { return Math.round(100 * x.c) + '%'; } };
    for (var h = 0; h < 24; h++) (function (h) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bar';
      b.addEventListener('click', function () { st.h = h; draw(); }); b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { st.h = h; draw(); } });
      box.appendChild(b); bars.push(b);
    })(h);
    function peak(s) { return s.reduce(function (a, x, i) { return (st.m === 'c' ? x.c < s[a].c : x[st.m] > s[a][st.m]) ? i : a; }, 0); }
    function draw() {
      var s = series(), p = peak(s), top = st.m === 'c' ? 1 : Math.max.apply(null, s.map(function (x) { return x[st.m]; }));
      if (st.h === null) st.h = p;
      bars.forEach(function (b, i) { b.style.setProperty('--v', s[i][st.m] / top); b.setAttribute('aria-pressed', String(i === st.h)); b.setAttribute('aria-label', hour(i) + ', ' + show[st.m](s[i])); });
      var x = s[st.h], who = st.v === 'All' ? 'all vehicles' : st.v, when = st.d === 'All' ? 'an average day' : 'a ' + st.d.toLowerCase();
      var word = { b: 'Busiest hour', f: 'Highest average fare', c: 'Lowest completion' }[st.m];
      $('#olaSay').innerHTML = '<b>' + hour(st.h) + '</b>, ' + who + ', on ' + when + ': ' + x.b.toFixed(1) + ' bookings, ' + Math.round(100 * x.c) + '% completed, ' + inr(x.f) + ' average fare. ' +
        (st.h === p ? '<b>' + word + ' for this view.</b>' : word + ' is ' + hour(p) + ' (' + show[st.m](s[p]) + ').');
    }
    var pick = function (k) { return function (v) { st[k] = v; st.h = null; draw(); }; };
    choices($('#olaVeh'), function () { return st.v; }, pick('v'))([['All', 'All vehicles']].concat(D.vehicles.map(function (v) { return [v, v]; })));
    choices($('#olaDay'), function () { return st.d; }, pick('d'))([['All', 'Every day'], ['Weekday', 'Weekdays'], ['Weekend', 'Weekends']]);
    choices($('#olaMet'), function () { return st.m; }, pick('m'))([['b', 'Bookings'], ['f', 'Average fare'], ['c', 'Completed']]);
    draw();
  });

  /* ---------- youtube ---------- */
  whenNear($('#ytDemo'), 'youtube.json', function (D) {
    var NAMES = { IN: 'India', US: 'United States', GB: 'United Kingdom', CA: 'Canada' }, geo = 'IN', step = 1, cv = $('#ytCanvas'), g = cv.getContext('2d');
    var cells = [], labels = [], raf = 0, t0 = 0, timers = [], auto = true;
    var css = function (n) { return getComputedStyle(cv).getPropertyValue(n).trim(); };
    function build() {
      var y = D[geo], q = Object.keys(y.quarantine).reduce(function (a, k) { return a + y.quarantine[k]; }, 0);
      cells = [];
      var add = function (type, count, cat) { for (var i = 0, n = Math.max(count ? 1 : 0, Math.round(count / 100)); i < n; i++) cells.push({ t: type, c: cat }); };
      y.categories.forEach(function (c, i) { add('ok', c[1], i); }); add('dup', y.duplicates); add('bad', q);
      var seed = 7; cells.forEach(function (c) { seed = (seed * 16807) % 2147483647; c.o = seed; });       /* same shuffle every time */
      cells.sort(function (a, b) { return a.o - b.o; });
    }
    function layout(first) {
      var W = cv.clientWidth, H = cv.clientHeight, small = W < 560, y = D[geo], q = Object.keys(y.quarantine).reduce(function (a, k) { return a + y.quarantine[k]; }, 0);
      labels = []; var put = function (c, x, yy, s) { c.x1 = x; c.y1 = yy; c.s1 = s; };
      if (step < 3) {
        var mainW = step === 1 ? W : small ? W : W * .66, mainH = small && step === 2 ? H * .66 : H, ok = step === 1 ? cells : cells.filter(function (c) { return c.t === 'ok'; });
        var p = Math.floor(Math.sqrt(mainW * (mainH - 30) / ok.length)), cols = Math.floor(mainW / p); while (Math.ceil(ok.length / cols) * p > mainH - 30) { p -= .25; cols = Math.floor(mainW / p); }
        labels.push([step === 1 ? num(y.raw) + ' rows as collected' : num(y.silver) + ' good rows', 0, 16]);
        ok.forEach(function (c, i) { put(c, (i % cols) * p, 30 + Math.floor(i / cols) * p, p - Math.max(1.5, p * .14)); });
        if (step === 2) {
          var x0 = small ? 0 : W * .71, w = W - x0, y0 = small ? H * .7 : 0, pp = Math.min(p, 16), cc = Math.floor(w / pp);
          [['dup', num(y.duplicates) + (small ? ' repeated' : ' repeated rows')], ['bad', num(q) + (small ? ' broken, set aside' : ' broken rows, set aside')]].forEach(function (b, k) {
            var xx = small ? x0 + k * W * .5 : x0, yy = small ? y0 : y0 + k * H * .5, ccc = small ? Math.floor(W * .46 / pp) : cc;
            labels.push([b[1], xx, yy + 16]);
            cells.filter(function (c) { return c.t === b[0]; }).forEach(function (c, i) { put(c, xx + (i % ccc) * pp, yy + 30 + Math.floor(i / ccc) * pp, pp - 2); });
          });
        }
      } else {
        var lab = small ? 0 : 170, rowH = H / y.categories.length, most = Math.max.apply(null, y.categories.map(function (c) { return Math.round(c[1] / 100); }));
        var lines = small ? 4 : 3, barW = W - lab - 64, per = Math.ceil(most / lines), s = Math.min(barW / per, (rowH - (small ? 26 : 10)) / lines);
        y.categories.forEach(function (c, k) {
          var top = k * rowH + (small ? 22 : (rowH - lines * s) / 2), mine = cells.filter(function (x) { return x.t === 'ok' && x.c === k; });
          mine.forEach(function (x, i) { put(x, lab + Math.floor(i / lines) * s, top + (i % lines) * s, s - Math.max(1.2, s * .14)); });
          var share = Math.round(100 * c[1] / y.silver) + '%';
          labels.push([small ? c[0] + ', ' + share : c[0], 0, small ? k * rowH + 15 : k * rowH + rowH / 2 + 5]);
          if (!small) labels.push([share, lab + Math.ceil(mine.length / lines) * s + 10, k * rowH + rowH / 2 + 5, true]);
        });
        cells.forEach(function (c) { if (c.t !== 'ok') put(c, W + 20, H / 2, 4); });
      }
      cells.forEach(function (c) { if (first || c.x === undefined) { c.x = c.x1; c.y = c.y1; c.s = c.s1; } c.x0 = c.x; c.y0 = c.y; c.s0 = c.s; });
    }
    function paint(now) {
      var k = calm ? 1 : Math.min(1, (now - t0) / 1000), W = cv.clientWidth, H = cv.clientHeight, r = window.devicePixelRatio || 1;
      if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
      var col = { plain: css('--ink-2'), ok: css('--mark'), dup: css('--yellow'), bad: css('--bad') }, dark = document.documentElement.getAttribute('data-theme') === 'dark';
      cells.forEach(function (c, i) {
        var d = Math.min(1, Math.max(0, k * 1.35 - .35 * (i / cells.length))), e = 1 - Math.pow(1 - d, 3);
        c.x = c.x0 + (c.x1 - c.x0) * e; c.y = c.y0 + (c.y1 - c.y0) * e; c.s = c.s0 + (c.s1 - c.s0) * e;
        g.fillStyle = step === 1 ? col.plain : c.t === 'bad' ? (dark ? '#ff6f5e' : '#11291f') : col[c.t]; g.globalAlpha = step === 1 ? .55 : 1;
        g.fillRect(c.x, c.y, Math.max(.5, c.s), Math.max(.5, c.s));
      });
      g.globalAlpha = k; g.font = '600 15px Archivo, sans-serif'; g.fillStyle = css('--ink');
      labels.forEach(function (l) { g.fillText(l[0], l[1], l[2]); }); g.globalAlpha = 1;
      if (k < 1) raf = requestAnimationFrame(paint);
    }
    function say() {
      var y = D[geo], q = y.quarantine, t = y.categories[0], out = Math.round(1000 * (y.raw - y.silver) / y.raw) / 10;
      var bad = (q.invalid_video_id ? q.invalid_video_id + ' lost their video id when the file was opened in Excel. ' : '');
      $('#ytSay').innerHTML = step === 1 ? '<b>Collect.</b> ' + (geo === 'US' || geo === 'GB' ? 'The ' : '') + NAMES[geo] + ' has ' + num(y.raw) + ' rows. They look the same, and that is the problem.'
        : step === 2 ? '<b>Check.</b> ' + (out < .1 ? 'Less than 0.1' : out) + '% of the rows would have distorted the results. ' + bad + 'Every one is counted before it is taken out.'
        : '<b>Summarise.</b> ' + t[0] + ' takes ' + Math.round(100 * t[1] / y.silver) + '% of the trending list in ' + (geo === 'US' || geo === 'GB' ? 'the ' : '') + NAMES[geo] + '. A video stays listed for ' + y.days + ' days on average.';
      cv.setAttribute('aria-label', $('#ytSay').textContent);
    }
    function move(first) { cancelAnimationFrame(raf); layout(first); say(); t0 = performance.now(); raf = requestAnimationFrame(paint); }
    var drawSteps = choices($('#ytStep'), function () { return step; }, function (v) { halt(); step = v; move(); });
    var steps = [[1, '<b>1</b>Collect'], [2, '<b>2</b>Check'], [3, '<b>3</b>Summarise']];
    function halt() { auto = false; timers.forEach(clearTimeout); }
    choices($('#ytGeo'), function () { return geo; }, function (v) { halt(); geo = v; build(); move(true); })(Object.keys(NAMES).map(function (k) { return [k, NAMES[k]]; }));
    drawSteps(steps); build(); move(true);
    /* play the three steps once, when the demo is on screen */
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect(); if (!auto || calm) return;
      [2, 3].forEach(function (s, i) { timers.push(setTimeout(function () { step = s; drawSteps(steps); move(); }, 1500 + i * 3200)); });
    }, { threshold: .55 }).observe(cv);
    var w = 0; new ResizeObserver(function () { if (cv.clientWidth !== w) { w = cv.clientWidth; move(true); } }).observe(cv);
    document.addEventListener('themechange', function () { move(true); });
    if (document.fonts) document.fonts.ready.then(function () { move(true); });
  });

  /* ---------- flight ---------- */
  whenNear($('#flyDemo'), 'flight.json', function (D) {
    var C = D.cities, st = { f: C.indexOf('Delhi'), t: C.indexOf('Mumbai'), c: 'E', s: 0, a: 'Indigo', d: 21 };
    var from = $('#flyFrom'), to = $('#flyTo'), range = $('#flyDays'), svg = $('#flyCurve'), STOPS = ['Non-stop', '1 stop', '2 or more stops'];
    C.forEach(function (c, i) { from.add(new Option(c, i)); to.add(new Option(c, i)); });
    var trip = function () { return D.grid[st.c + '|' + st.f + st.t] || {}; };
    var dCab = choices($('#flyCabin'), function () { return st.c; }, function (v) { st.c = v; fit(); });
    var dStop = choices($('#flyStops'), function () { return st.s; }, function (v) { st.s = v; fit(); });
    var dAir = choices($('#flyAir'), function () { return st.a; }, function (v) { st.a = v; draw(); });
    function fit() {                                            /* keep only choices that exist for this trip */
      from.value = st.f; to.value = st.t;
      Array.from(to.options).forEach(function (o, i) { o.disabled = i === st.f; }); Array.from(from.options).forEach(function (o, i) { o.disabled = i === st.t; });
      var T = trip(), stops = [0, 1, 2].filter(function (s) { return Object.keys(T).some(function (a) { return T[a][s]; }); });
      if (stops.indexOf(st.s) < 0) st.s = stops[0];
      var air = Object.keys(T).filter(function (a) { return T[a][st.s]; }); if (air.indexOf(st.a) < 0) st.a = air[0];
      dCab([['E', 'Economy'], ['B', 'Business']]); dStop(stops.map(function (s) { return [s, STOPS[s]]; })); dAir(air.map(function (a) { return [a, a === 'GO FIRST' ? 'Go First' : a === 'Indigo' ? 'IndiGo' : a]; })); draw();
    }
    function draw() {
      var r = trip()[st.a][st.s], p = r.slice(1), v = p[st.d - 1], b = D.band[st.c === 'E' ? 'Economy' : 'Business'], m = r[0];
      $('#flyPrice').textContent = inr(v);
      $('#flyRange').textContent = '8 in 10 fares like this fall between ' + inr(v * b[0]) + ' and ' + inr(v * b[1]) + '. Takes ' + Math.floor(m / 60) + ' h ' + (m % 60) + ' min.';
      $('#flyDaysOut').textContent = st.d + (st.d === 1 ? ' day' : ' days'); range.setAttribute('aria-valuetext', st.d + ' days, ' + inr(v));
      var W = svg.clientWidth || 360, H = 120, top = Math.max.apply(null, p) * 1.08, X = function (d) { return 8 + (d - 1) / 48 * (W - 16); }, Y = function (q) { return H - 18 - q / top * (H - 30); };
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = '<line class="gd" x1="0" x2="' + W + '" y1="' + (H - 18) + '" y2="' + (H - 18) + '"/><path class="ln" d="' + p.map(function (q, i) { return (i ? 'L' : 'M') + X(i + 1).toFixed(1) + ' ' + Y(q).toFixed(1); }).join('') + '"/>' +
        '<circle class="dot" r="8" cx="' + X(st.d) + '" cy="' + Y(v) + '"/><text x="8" y="' + (H - 2) + '">1 day before</text><text x="' + (W - 8) + '" y="' + (H - 2) + '" text-anchor="end">49 days before</text>';
    }
    from.addEventListener('change', function () { st.f = +from.value; fit(); }); to.addEventListener('change', function () { st.t = +to.value; fit(); });
    $('#flySwap').addEventListener('click', function () { var x = st.f; st.f = st.t; st.t = x; fit(); });
    range.addEventListener('input', function () { st.d = +range.value; draw(); }); addEventListener('resize', draw);
    fit();
  });
})();
