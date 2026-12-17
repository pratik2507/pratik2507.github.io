/* Home page demos. Everything is drawn once per click: no timers, no animation, no canvas. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (n) { return Math.round(n).toLocaleString('en-IN'); };
  var inr = function (n) { return '₹' + num(n); };
  var pct = function (x) { return (100 * x).toFixed(1) + '%'; };
  var get = function (f) { return fetch('assets/data/' + f + '?v=20261217b').then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); };
  var failed = function (panel) { return function (e) { console.error(e); $('.foot-note', panel).textContent = 'The demo data did not load. Refresh the page to try again.'; }; };
  function near(el, start) {
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); (window.requestIdleCallback || setTimeout)(start); } }, { rootMargin: '600px' });
    o.observe(el);
  }
  /* tabs: click, or arrow keys */
  function tabs(list, onPick) {
    var all = $$('[role=tab]', list);
    function pick(t, focus) {
      all.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus(); if (onPick) onPick(t);
    }
    list.addEventListener('click', function (e) { var t = e.target.closest('[role=tab]'); if (t) pick(t); });
    list.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); pick(all[(all.indexOf(document.activeElement) + d + all.length) % all.length], true);
    });
  }
  tabs($('#ytPanel .flow'));

  /* one tooltip for every chart */
  var tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip);
  document.addEventListener('pointermove', function (e) {
    var t = e.pointerType === 'mouse' && e.target.closest ? e.target.closest('[data-tip]') : null;
    if (!t) { if (tip.textContent) { tip.textContent = ''; tip.style.visibility = 'hidden'; } return; }
    if (tip.textContent !== t.dataset.tip) tip.textContent = t.dataset.tip;
    tip.style.visibility = 'visible'; tip.style.transform = 'translate(' + Math.min(e.clientX + 14, innerWidth - 270) + 'px,' + (e.clientY + 16) + 'px)';
  }, { passive: true });
  function hideTip() { if (tip.textContent) { tip.textContent = ''; tip.style.visibility = 'hidden'; } }
  addEventListener('scroll', hideTip, { passive: true }); document.addEventListener('change', hideTip); document.addEventListener('keydown', hideTip);

  /* ---------- ride dashboard ---------- */
  var panel = $('#olaPanel');
  tabs($('.tabs', panel), function (t) { $('#olaFilters').hidden = t.id === 't-clean'; });

  near(panel, function () { get('rides.json').then(function (D) {
    var M = ['b', 'c', 'r', 'n', 'd', 'u'], DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var fV = $('#fV'), fD = $('#fD'), fH = $('#fH'), hour = function (h) { return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); };
    D.v.slice().sort().forEach(function (v) { fV.add(new Option(v, D.v.indexOf(v))); });
    for (var i = 0; i < 24; i++) fH.add(new Option(hour(i), i));
    var dayOk = function (d, w) { return d === '' || (d === 'wk' ? w < 5 : d === 'we' ? w > 4 : +d === w); };

    /* sum the 840 cells (vehicle x weekday x hour) that pass the filters, grouped by "by" */
    function sum(f, by) {
      var out = {};
      for (var v = 0; v < 5; v++) { if (f.v !== '' && +f.v !== v) continue;
        for (var w = 0; w < 7; w++) { if (!dayOk(f.d, w)) continue;
          for (var h = 0; h < 24; h++) { if (f.h !== '' && +f.h !== h) continue;
            var k = by === 'v' ? v : by === 'h' ? h : by === 'wh' ? w * 24 + h : 0, o = out[k] || (out[k] = { b: 0, c: 0, r: 0, n: 0, d: 0, u: 0 }), x = v * 168 + w * 24 + h;
            for (var m = 0; m < 6; m++) o[M[m]] += D[M[m]][x];
          } } }
      return out;
    }
    var ALL = sum({ v: '', d: '', h: '' })[0], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], trend = $('#dTrend'), tw = 900, view = [];

    /* build the marks once; later only their values change */
    var bars = $('#dBars'), heat = $('#dHeat'), B = [], H = [], VR = [], LR = [], frag = document.createDocumentFragment();
    for (i = 0; i < 24; i++) { var b = document.createElement('button'); b.type = 'button'; b.dataset.h = i; b.appendChild(document.createElement('i')); B.push(b); frag.appendChild(b); }
    bars.appendChild(frag); frag = document.createDocumentFragment();
    for (var w = 0; w < 7; w++) { var l = document.createElement('b'); l.textContent = DAYS[w]; frag.appendChild(l); for (var h = 0; h < 24; h++) { var c = document.createElement('i'); c.dataset.k = w * 24 + h; H.push(c); frag.appendChild(c); } }
    heat.appendChild(frag);
    function row(body, name, click) {
      var tr = document.createElement('tr'); tr.innerHTML = '<td></td><td></td><td></td><td class="w"><i></i></td>';
      if (click) { var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = name; bt.addEventListener('click', click); tr.cells[0].appendChild(bt); } else tr.cells[0].textContent = name;
      body.appendChild(tr); return tr;
    }
    var rev = sum({ v: '', d: '', h: '' }, 'v');
    D.v.map(function (v, k) { return k; }).sort(function (a, b) { return rev[b].r - rev[a].r; }).forEach(function (k) { VR[k] = row($('#dVeh'), D.v[k], function () { fV.value = fV.value === String(k) ? '' : k; draw(); }); });
    [['n', 'No driver found'], ['d', 'Cancelled by driver'], ['u', 'Cancelled by customer']].forEach(function (x) { var r = row($('#dLost'), x[1]); r.dataset.m = x[0]; LR.push(r); });

    function set(id, text, small, good) { $('#' + id).textContent = text; var s = $('#' + id + 's'); s.textContent = small || ''; s.className = good === undefined ? '' : good ? 'up' : 'down'; }
    function draw() {
      var t0 = performance.now(), f = { v: fV.value, d: fD.value, h: fH.value }, on = f.v !== '' || f.d !== '' || f.h !== '', T = sum(f)[0], a = T.c / T.b, A = ALL.c / ALL.b, fare = T.r / T.c, F = ALL.r / ALL.c, lost = T.b - T.c;
      set('k0', num(T.b), on ? pct(T.b / ALL.b) + ' of all' : ''); set('k1', pct(a), on ? (a >= A ? '+' : '−') + Math.abs(100 * (a - A)).toFixed(1) + ' points vs all' : '', on ? a >= A : undefined);
      set('k2', inr(T.r), on ? pct(T.r / ALL.r) + ' of all' : ''); set('k3', inr(fare), on ? (fare >= F ? '+' : '−') + inr(Math.abs(fare - F)) + ' vs all' : ''); set('k4', num(lost), on ? pct(lost / T.b) + ' of these' : '31.5% of all');
      var s = sum({ v: f.v, d: f.d, h: '' }, 'h'), top = 0, k; for (k = 0; k < 24; k++) top = Math.max(top, s[k].b);
      bars.classList.toggle('has', f.h !== '');
      B.forEach(function (b, k) { b.firstChild.style.setProperty('--v', (s[k].b / top).toFixed(3)); b.setAttribute('aria-pressed', String(f.h === String(k))); var t = hour(k) + ', ' + num(s[k].b) + ' bookings, ' + pct(s[k].c / s[k].b) + ' completed'; b.dataset.tip = t; b.setAttribute('aria-label', t); });
      view = s;
      var V = sum({ v: '', d: f.d, h: f.h }, 'v'), most = Math.max.apply(null, Object.keys(V).map(function (k) { return V[k].r; }));
      VR.forEach(function (r, k) { r.cells[1].textContent = inr(V[k].r); r.cells[2].textContent = inr(V[k].r / V[k].c); r.cells[3].firstChild.style.setProperty('--v', (V[k].r / most).toFixed(3)); r.className = f.v === String(k) ? 'on' : ''; });
      var W = sum({ v: f.v, d: '', h: '' }, 'wh'), hot = 0; for (k in W) hot = Math.max(hot, W[k].b);
      H.forEach(function (c, k) { c.style.setProperty('--a', (W[k].b / hot * .95).toFixed(2)); c.dataset.tip = DAYS[k / 24 | 0] + ' ' + hour(k % 24) + ', ' + num(W[k].b) + ' bookings'; c.className = f.h === String(k % 24) && f.d === String(k / 24 | 0) ? 'on' : ''; });
      LR.forEach(function (r) { var x = T[r.dataset.m]; r.cells[1].textContent = num(x); r.cells[2].textContent = pct(x / T.b); r.cells[3].firstChild.style.setProperty('--v', (x / T.b / .25 > 1 ? 1 : x / T.b / .25).toFixed(3)); });
      $('#fReset').disabled = !on;
      var q = [];
      if (f.v !== '') q.push("vehicle_type = '" + D.v[+f.v] + "'");
      if (f.d === 'wk' || f.d === 'we') q.push("day_type = '" + (f.d === 'wk' ? 'Weekday' : 'Weekend') + "'"); else if (f.d !== '') q.push("weekday = '" + DAYS[+f.d] + "'");
      if (f.h !== '') q.push('hour = ' + f.h);
      SQL = 'SELECT COUNT(*)                            AS bookings,\n       ROUND(100.0 * AVG(is_completed), 1) AS completed_pct,\n       SUM(fare)                           AS revenue,\n       ROUND(AVG(fare), 1)                 AS avg_fare,\n       SUM(NOT is_completed)               AS lost\nFROM v_rides' + (q.length ? '\nWHERE ' + q.join('\n  AND ') : '') + ';';
      $('#sqlText').textContent = SQL;
      $('#sqlRow').innerHTML = [num(T.b), (100 * a).toFixed(1), num(T.r), fare.toFixed(1), num(lost)].map(function (x) { return '<td class="num">' + x + '</td>'; }).join('');
      drawTrend();
      $('#ms').textContent = 'Recalculated in ' + Math.max(.1, performance.now() - t0).toFixed(1) + ' ms, in your browser.';
    }
    function drawTrend() {
      var R = MON.map(function (_, m) { return D.m.reduce(function (a, x, v) { return a + (fV.value === '' || +fV.value === v ? x[m] : 0); }, 0); }), H = 150, top = Math.max.apply(null, R) * 1.12;
      var X = function (m) { return 26 + m / 11 * (tw - 52); }, Y = function (r) { return H - 24 - r / top * (H - 34); }, pts = R.map(function (r, m) { return X(m).toFixed(1) + ' ' + Y(r).toFixed(1); });
      trend.setAttribute('viewBox', '0 0 ' + tw + ' ' + H);
      trend.innerHTML = '<path class="a" d="M' + pts.join('L') + 'L' + X(11) + ' ' + (H - 24) + 'L' + X(0) + ' ' + (H - 24) + 'Z"/><path class="l" d="M' + pts.join('L') + '"/>' + R.map(function (r, m) {
        return '<circle r="4" cx="' + X(m) + '" cy="' + Y(r) + '"/><text x="' + X(m) + '" y="' + (H - 5) + '" text-anchor="middle">' + MON[m] + '</text><rect x="' + (X(m) - tw / 24) + '" y="0" width="' + tw / 12 + '" height="' + H + '" data-tip="' + MON[m] + ' 2025, ' + inr(r) + '"/>'; }).join('');
    }
    new ResizeObserver(function (e) { var w = Math.round(e[0].contentRect.width); if (w && w !== tw) { tw = w; drawTrend(); } }).observe(trend);
    $('#csv').addEventListener('click', function () {
      var t = Object.keys(view).map(function (k) { var x = view[k]; return [k, x.b, x.c, x.r, x.c ? (x.r / x.c).toFixed(1) : ''].join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['hour,bookings,completed,revenue,avg_fare\n' + t + '\n'], { type: 'text/csv' })); a.download = 'rides-by-hour.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    var SQL = '';
    [fV, fD, fH].forEach(function (s) { s.addEventListener('change', draw); });
    bars.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { fH.value = fH.value === b.dataset.h ? '' : b.dataset.h; draw(); } });
    heat.addEventListener('click', function (e) { var k = e.target.dataset.k; if (k === undefined) return; var same = e.target.className === 'on'; fD.value = same ? '' : k / 24 | 0; fH.value = same ? '' : k % 24; draw(); });
    $('#fReset').addEventListener('click', function () { fV.value = fD.value = fH.value = ''; draw(); });
    $('#sqlCopy').addEventListener('click', function () { var b = this; navigator.clipboard.writeText(SQL).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy SQL'; }, 1500); }); });
    draw();
  }).catch(failed(panel)); });

  /* ---------- data cleaning ---------- */
  (function () {
    var rows = $$('#cRows tr'), boxes = $$('[data-fix]'), T = $('#cTotal');
    function draw() {
      var on = {}, sum = 0; boxes.forEach(function (b) { on[b.dataset.fix] = b.checked; });
      rows.forEach(function (r) {
        var has = function (k) { return r.dataset.k.split(' ').indexOf(k) > -1; }, c = r.cells, gone = (has('dupe') && on.dupe) || (has('test') && on.test), asText = has('text') && !on.text;
        r.className = gone ? 'gone' : ''; if (!gone && !asText) sum += +r.dataset.n;          /* a spreadsheet skips numbers stored as text */
        c[0].className = !gone && (has('dupe') || has('test')) ? 'bad' : '';
        [[1, 'date'], [2, 'label']].forEach(function (p) { c[p[0]].textContent = c[p[0]].getAttribute(on.tidy ? 'data-ok' : 'data-raw'); c[p[0]].className = has(p[1]) ? (on.tidy ? 'ok' : 'bad') : ''; });
        c[3].textContent = c[3].getAttribute(has('text') && on.text ? 'data-ok' : 'data-raw'); c[3].className = 'num' + (asText ? ' astext bad' : has('text') ? ' ok' : '');
      });
      var left = boxes.filter(function (b) { return !b.checked; }).length;
      T.className = 'total ' + (sum === 839 ? 'ok' : 'bad'); T.children[1].textContent = inr(sum);
      T.children[2].textContent = sum !== 839 ? 'Wrong, and nothing in the sheet says so.' : left ? 'Correct total. One fix left for reports by date and vehicle.' : 'It adds up now.';
    }
    boxes.forEach(function (b) { b.checked = false; b.addEventListener('change', draw); }); draw();
  })();

  /* ---------- flight prices ---------- */
  var fly = $('#flyPanel');
  near(fly, function () {
    var C = ['Bangalore', 'Chennai', 'Delhi', 'Hyderabad', 'Kolkata', 'Mumbai'], BAND = { B: [.806, 1.216], E: [.767, 1.325] }, NICE = { 'GO FIRST': 'Go First', Indigo: 'IndiGo' };
    var from = $('#aFrom'), to = $('#aTo'), cab = $('#aCab'), stop = $('#aStop'), days = $('#aDays'), list = $('#aList'), svg = $('#aCurve'), air = 'Indigo', data = null, width = 600;
    C.forEach(function (c, i) { from.add(new Option(c, i)); to.add(new Option(c, i)); }); from.value = 2; to.value = 5;
    var name = function (a) { return NICE[a] || a; }, time = function (m) { return (m / 60 | 0) + ' h ' + (m % 60) + ' min'; };
    var cache = {};
    function city() { var c = C[+from.value].toLowerCase(); return (cache[c] || (cache[c] = get('fares-' + c + '.json'))).then(function (d) { if (C[+from.value].toLowerCase() === c) { data = d; trip(); } }).catch(failed(fly)); }
    function trip() {                                              /* offer only the stops that exist for this trip */
      Array.from(to.options).forEach(function (o, i) { o.disabled = i === +from.value; });
      var T = data[cab.value + '|' + to.value] || {}, was = stop.value, have = [0, 1, 2].filter(function (s) { return Object.keys(T).some(function (a) { return T[a][s]; }); });
      stop.innerHTML = ''; have.forEach(function (s) { stop.add(new Option(['Non-stop', '1 stop', '2 or more'][s], s)); }); if (have.indexOf(+was) > -1 && was !== '') stop.value = was; draw();
    }
    function draw() {
      var T = data[cab.value + '|' + to.value], s = stop.value, d = +days.value, A = Object.keys(T).filter(function (a) { return T[a][s]; }).map(function (a) { return { a: a, m: T[a][s][0], p: T[a][s][d] }; }).sort(function (x, y) { return x.p - y.p; });
      if (!A.some(function (x) { return x.a === air; })) air = A[0].a;
      var R = T[air][s].slice(1), v = R[d - 1], b = BAND[cab.value], low = R.indexOf(Math.min.apply(null, R)), most = A[A.length - 1].p;
      $('#aDaysO').textContent = d; days.setAttribute('aria-valuetext', d + (d === 1 ? ' day' : ' days'));
      $('#aName').textContent = name(air) + ', ' + C[+from.value] + ' to ' + C[+to.value]; $('#aPrice').textContent = inr(v);
      $('#aSay').textContent = '8 in 10 fares like this fall between ' + inr(v * b[0]) + ' and ' + inr(v * b[1]) + '. ' + (v > R[low] * 1.05 ? 'The lowest prediction is ' + inr(R[low]) + ', when booked ' + (low + 1) + ' days ahead.' : 'This is close to the lowest price the model predicts.');
      list.innerHTML = ''; A.forEach(function (x) {
        var tr = document.createElement('tr'), bt = document.createElement('button'); if (x.a === air) tr.className = 'on';
        tr.innerHTML = '<td></td><td>' + time(x.m) + '</td><td>' + inr(x.p) + '</td><td class="w"><i style="--v:' + (x.p / most).toFixed(3) + '"></i></td>'; bt.type = 'button'; bt.textContent = name(x.a); bt.setAttribute('aria-pressed', String(x.a === air));
        bt.addEventListener('click', function () { air = x.a; draw(); var f = $$('button', list).filter(function (q) { return q.getAttribute('aria-pressed') === 'true'; })[0]; if (f) f.focus(); }); tr.cells[0].appendChild(bt); list.appendChild(tr);
      });
      var H = 130, top = Math.max.apply(null, R) * 1.1, X = function (q) { return 6 + (49 - q) / 48 * (width - 12); }, Y = function (q) { return H - 22 - q / top * (H - 34); };
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + H);
      var shape = R.map(function (q, i) { return X(i + 1).toFixed(1) + ' ' + Y(q).toFixed(1); }).join('L');
      svg.innerHTML = '<path class="a" d="M' + shape + 'L' + X(49) + ' ' + (H - 22) + 'L' + X(1) + ' ' + (H - 22) + 'Z"/><line x1="0" x2="' + width + '" y1="' + (H - 22) + '" y2="' + (H - 22) + '"/><path d="' + R.map(function (q, i) { return (i ? 'L' : 'M') + X(i + 1).toFixed(1) + ' ' + Y(q).toFixed(1); }).join('') + '"/><circle r="6" cx="' + X(d) + '" cy="' + Y(v) + '"/><text x="6" y="' + (H - 4) + '">49 days before</text><text x="' + (width - 6) + '" y="' + (H - 4) + '" text-anchor="end">1 day before</text>';
    }
    from.addEventListener('change', function () { if (to.value === from.value) to.value = from.value === '5' ? 2 : 5; city(); });
    [to, cab].forEach(function (x) { x.addEventListener('change', trip); }); stop.addEventListener('change', draw);
    var waiting = false; days.addEventListener('input', function () { if (!waiting && data) { waiting = true; requestAnimationFrame(function () { waiting = false; draw(); }); } });
    new ResizeObserver(function (e) { var w = Math.round(e[0].contentRect.width); if (w && w !== width) { width = w; if (data) draw(); } }).observe(svg);
    city();
  });
})();
