/* ============================================================
   Pratik Chouhan — portfolio
   Plain JS, no dependencies.

   1. theme (light / dark, persisted)
   2. sticky header + scroll progress
   3. mobile nav
   4. active nav link
   5. reveal on scroll + stat counters
   6. hero name letter stagger
   7. projects carousel
   8. command palette (Cmd/Ctrl + K)
   9. live demand dashboard (SVG, sample data)
  10. copy-email button, Indore clock, footer year
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BASE = document.body.getAttribute('data-base') || '';
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 1. theme ---------- */
  var THEME_KEY = 'pc-theme';

  function setTheme(mode, save) {
    document.documentElement.setAttribute('data-theme', mode);
    var btn = $('#themeBtn');
    if (btn) btn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    if (save) { try { localStorage.setItem(THEME_KEY, mode); } catch (e) {} }
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function toggleTheme() { setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); }

  var themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  /* follow the OS only while the visitor has made no explicit choice */
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var onScheme = function (e) {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) {}
    if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
  };
  if (mq.addEventListener) mq.addEventListener('change', onScheme);
  else if (mq.addListener) mq.addListener(onScheme);

  /* ---------- 2. header + progress ---------- */
  var head = $('#siteHead');
  var bar = $('#progress');

  function onScroll() {
    var y = window.scrollY;
    if (head) head.classList.toggle('is-stuck', y > 8);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- 3. mobile nav ---------- */
  var burger = $('#burger');
  var nav = $('#nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 4. active nav link ---------- */
  var navLinks = nav ? $$('a[href*="#"]', nav) : [];
  var targets = navLinks
    .map(function (a) {
      var id = a.getAttribute('href').split('#')[1];
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (targets.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href').split('#')[1] === entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { spy.observe(t); });
  }

  /* ---------- 5. reveal + counters ---------- */
  function countUp(el) {
    var raw = el.getAttribute('data-count');
    if (!raw) return;
    var target = parseFloat(raw);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce || !isFinite(target)) { el.textContent = raw + suffix; return; }

    var dur = 1100, t0 = null;
    var dec = (raw.split('.')[1] || '').length;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = raw + suffix;
    }
    requestAnimationFrame(step);
  }

  var reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
    $$('[data-count]').forEach(countUp);
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        $$('[data-count]', entry.target).forEach(countUp);
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });

    /* stats sit outside .reveal in the hero — run them on their own */
    var statBox = $('.stats');
    if (statBox) {
      var io2 = new IntersectionObserver(function (es, ob) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          $$('[data-count]', e.target).forEach(countUp);
          ob.unobserve(e.target);
        });
      }, { threshold: 0.3 });
      io2.observe(statBox);
    }
  }

  /* ---------- 6. hero letter stagger ---------- */
  var heroName = $('#heroName');
  if (heroName && !reduce) {
    var html = '';
    var i = 0;
    Array.prototype.forEach.call(heroName.childNodes, function (node) {
      if (node.nodeType === 3) {
        node.textContent.split('').forEach(function (ch) {
          if (ch === ' ') { html += ' '; return; }
          html += '<span class="ltr" style="animation-delay:' + (i * 28) + 'ms">' + ch + '</span>';
          i++;
        });
      } else if (node.nodeName === 'BR') {
        html += '<br>';
      }
    });
    heroName.innerHTML = html;
  }

  /* ---------- 7. carousel ---------- */
  var car = $('#car');
  var track = $('#track');

  if (car && track) {
    var slides = Array.prototype.slice.call(track.children);
    var countEl = $('#count'), prevBtn = $('#prev'), nextBtn = $('#next');
    var total = slides.length;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var scrollable = function () { return car.scrollWidth - car.clientWidth > 4; };

    function currentIndex() {
      var mid = car.scrollLeft + car.clientWidth / 2, best = 0, bestD = Infinity;
      slides.forEach(function (s, k) {
        var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (d < bestD) { bestD = d; best = k; }
      });
      return best;
    }

    function sync() {
      var live = scrollable();
      car.classList.toggle('is-static', !live);
      if (live) car.setAttribute('tabindex', '0'); else car.removeAttribute('tabindex');
      if (!live) {
        if (countEl) countEl.textContent = pad(1) + ' / ' + pad(total);
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        return;
      }
      if (countEl) countEl.textContent = pad(currentIndex() + 1) + ' / ' + pad(total);
      if (prevBtn) prevBtn.disabled = car.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = car.scrollLeft >= car.scrollWidth - car.clientWidth - 2;
    }

    function goTo(k) {
      k = Math.max(0, Math.min(total - 1, k));
      var s = slides[k];
      if (!s) return;
      car.scrollTo({ left: s.offsetLeft - (car.clientWidth - s.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(currentIndex() - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(currentIndex() + 1); });

    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex() - 1); }
    });

    var dragging = false, startX = 0, startScroll = 0, moved = 0;
    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || !scrollable()) return;
      dragging = true; moved = 0; startX = e.clientX; startScroll = car.scrollLeft;
      car.setPointerCapture(e.pointerId);
    });
    car.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) car.classList.add('is-drag');
      moved = Math.abs(dx);
      car.scrollLeft = startScroll - dx;
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      car.classList.remove('is-drag');
      if (e && e.pointerId != null && car.hasPointerCapture(e.pointerId)) car.releasePointerCapture(e.pointerId);
      if (moved > 30) goTo(currentIndex()); else sync();
    }
    car.addEventListener('pointerup', endDrag);
    car.addEventListener('pointercancel', endDrag);
    car.addEventListener('dragstart', function (e) { e.preventDefault(); });

    var tick;
    car.addEventListener('scroll', function () { clearTimeout(tick); tick = setTimeout(sync, 70); }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  /* ---------- 8. command palette ---------- */
  var cmdk = $('#cmdk');
  if (cmdk) {
    var input = $('#cmdkInput'), list = $('#cmdkList');
    var sel = 0, shown = [];

    var ITEMS = [
      { g: 'Go to', t: 'About',       k: 'context bio', a: { type: 'hash', v: '#about' } },
      { g: 'Go to', t: 'Experience',  k: 'work history jobs', a: { type: 'hash', v: '#experience' } },
      { g: 'Go to', t: 'Projects',    k: 'work selected', a: { type: 'hash', v: '#work' } },
      { g: 'Go to', t: 'The Lab',     k: 'dashboard chart notes', a: { type: 'hash', v: '#lab' } },
      { g: 'Go to', t: 'Skills',      k: 'education tools', a: { type: 'hash', v: '#skills' } },
      { g: 'Go to', t: 'Contact',     k: 'email reach hire', a: { type: 'hash', v: '#contact' } },

      { g: 'Projects', t: 'Ola ride analytics',        k: 'sql power bi', a: { type: 'url', v: 'projects/ola-analytics.html' } },
      { g: 'Projects', t: 'YouTube pipeline on AWS',   k: 's3 lambda glue', a: { type: 'url', v: 'projects/youtube-pipeline.html' } },
      { g: 'Projects', t: 'Flight price prediction',   k: 'python xgboost', a: { type: 'url', v: 'projects/flight-price.html' } },
      { g: 'Code', t: 'Ola analytics on GitHub', k: 'github code repo', a: { type: 'blank', v: 'https://github.com/pratik2507/ola-ride-analytics' } },
      { g: 'Code', t: 'YouTube pipeline on GitHub', k: 'github code repo', a: { type: 'blank', v: 'https://github.com/pratik2507/youtube-trending-pipeline-aws' } },
      { g: 'Code', t: 'Flight price on GitHub', k: 'github code repo', a: { type: 'blank', v: 'https://github.com/pratik2507/flight-price-prediction' } },

      { g: 'Lab', t: 'Validating a tracker',  k: 'sheets checks', a: { type: 'url', v: 'lab/validating-a-tracker.html' } },
      { g: 'Lab', t: 'Bronze, silver, gold',  k: 'layers aws', a: { type: 'url', v: 'lab/bronze-silver-gold.html' } },
      { g: 'Lab', t: 'Five KPIs, not twenty', k: 'metrics dashboard', a: { type: 'url', v: 'lab/kpi-that-matter.html' } },
      { g: 'Lab', t: 'Now',                   k: 'current', a: { type: 'url', v: 'now.html' } },

      { g: 'Actions', t: 'Copy email address', k: 'mail contact', s: 'chouhanpratik990@gmail.com', a: { type: 'copy', v: 'chouhanpratik990@gmail.com' } },
      { g: 'Actions', t: 'Download résumé',    k: 'cv pdf', a: { type: 'blank', v: 'assets/Pratik_Chouhan_Resume.pdf' } },
      { g: 'Actions', t: 'Toggle theme',       k: 'dark light mode', s: '⇧ D', a: { type: 'theme' } },
      { g: 'Actions', t: 'Open LinkedIn',      k: 'social profile', a: { type: 'blank', v: 'https://www.linkedin.com/in/ipratikchouhan/' } },
      { g: 'Actions', t: 'Open GitHub',        k: 'code repos', a: { type: 'blank', v: 'https://github.com/pratik2507' } }
    ];

    function match(item, q) {
      if (!q) return true;
      return (item.t + ' ' + item.g + ' ' + (item.k || '')).toLowerCase().indexOf(q) > -1;
    }

    function render() {
      var q = input.value.trim().toLowerCase();
      shown = ITEMS.filter(function (it) { return match(it, q); });
      if (sel >= shown.length) sel = Math.max(0, shown.length - 1);

      if (!shown.length) { list.innerHTML = '<p class="cmdk-empty">Nothing matches that.</p>'; return; }

      var html = '', group = null;
      shown.forEach(function (it, k) {
        if (it.g !== group) { group = it.g; html += '<p class="cmdk-group">' + group + '</p>'; }
        html += '<button class="cmdk-item" role="option" data-k="' + k + '"' +
                (k === sel ? ' aria-selected="true"' : '') + '>' +
                '<span class="ic">' + (it.a.type === 'hash' ? '§' : it.a.type === 'copy' ? '⧉' : it.a.type === 'theme' ? '◐' : '↗') + '</span>' +
                '<span>' + it.t + '</span>' +
                (it.s ? '<span class="sub">' + it.s + '</span>' : '') +
                '</button>';
      });
      list.innerHTML = html;
      var active = list.querySelector('[aria-selected="true"]');
      if (active) active.scrollIntoView({ block: 'nearest' });
    }

    function open() {
      cmdk.classList.add('open');
      input.value = ''; sel = 0; render();
      input.focus();
      document.body.style.overflow = 'hidden';
    }
    function close() {
      cmdk.classList.remove('open');
      document.body.style.overflow = '';
    }

    function run(it) {
      if (!it) return;
      var a = it.a;
      if (a.type === 'theme') { toggleTheme(); close(); return; }
      if (a.type === 'copy') {
        copyText(a.v);
        close();
        return;
      }
      if (a.type === 'blank') { window.open(/^https?:/.test(a.v) ? a.v : BASE + a.v, '_blank', 'noopener'); close(); return; }
      if (a.type === 'url') { window.location.href = BASE + a.v; return; }
      if (a.type === 'hash') {
        close();
        if (BASE) { window.location.href = BASE + 'index.html' + a.v; return; }
        var el = document.querySelector(a.v);
        if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }
    }

    input.addEventListener('input', function () { sel = 0; render(); });

    cmdk.addEventListener('click', function (e) {
      if (e.target === cmdk) { close(); return; }
      var btn = e.target.closest('.cmdk-item');
      if (btn) run(shown[+btn.getAttribute('data-k')]);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(shown[sel]); }
    });

    var openBtn = $('#cmdkBtn');
    if (openBtn) openBtn.addEventListener('click', open);

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        cmdk.classList.contains('open') ? close() : open();
        return;
      }
      if (e.key === 'Escape') {
        if (cmdk.classList.contains('open')) { close(); return; }
        if (nav && nav.classList.contains('open')) {
          nav.classList.remove('open');
          if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.focus(); }
        }
      }
      /* shift+D flips the theme, as long as nothing is being typed into */
      if ((e.key === 'D' || e.key === 'd') && e.shiftKey && !e.metaKey && !e.ctrlKey) {
        var tag = (e.target.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && !e.target.isContentEditable) {
          e.preventDefault(); toggleTheme();
        }
      }
    });
  }

  /* ---------- 9. live demand dashboard ---------- */
  var plot = $('#vizPlot');
  if (plot) {
    /* Sample data, shaped like the ride set the Ola case study used:
       a commuter curve with a morning and an evening peak. */
    var RIDES = [12, 7, 4, 3, 3, 6, 18, 42, 78, 96, 71, 58, 55, 61, 66, 74, 88, 112, 104, 79, 56, 41, 29, 19];
    var TYPES = {
      all:   { mult: 1.00, fare: 148, rate: 4.62, label: 'All vehicles' },
      mini:  { mult: 0.44, fare: 112, rate: 4.55, label: 'Mini' },
      sedan: { mult: 0.27, fare: 186, rate: 4.71, label: 'Sedan' },
      suv:   { mult: 0.12, fare: 264, rate: 4.74, label: 'SUV' },
      auto:  { mult: 0.17, fare: 74,  rate: 4.41, label: 'Auto' }
    };

    var metric = 'rides';
    var vtype = 'all';
    var tip = $('#vizTip');

    function series() {
      var t = TYPES[vtype];
      return RIDES.map(function (r, h) {
        var rides = Math.max(1, Math.round(r * t.mult));
        if (metric === 'rides') return rides;
        if (metric === 'revenue') return rides * t.fare;
        /* ratings dip a little in the busiest hours */
        var load = r / 112;
        return +(t.rate - load * 0.22).toFixed(2);
      });
    }

    function fmt(v) {
      if (metric === 'revenue') return v >= 1000 ? '₹' + (v / 1000).toFixed(1) + 'k' : '₹' + v;
      if (metric === 'rating') return v.toFixed(2);
      return String(v);
    }

    function draw() {
      var vals = series();
      /* the SVG scales with its viewBox, so on a narrow screen the labels
         have to be drawn larger in user units to stay readable */
      var small = plot.clientWidth > 0 && plot.clientWidth < 560;
      var fs = small ? 18 : 9;
      var step = small ? 6 : 3;
      var W = 960, H = small ? 300 : 260, padL = small ? 76 : 44, padR = 8, padB = small ? 38 : 26, padT = 10;
      var iw = W - padL - padR, ih = H - padT - padB;
      var lo = metric === 'rating' ? Math.min.apply(null, vals) - 0.15 : 0;
      var hi = Math.max.apply(null, vals);
      var span = (hi - lo) || 1;

      var gw = iw / vals.length;
      var bw = Math.max(4, gw * 0.62);

      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Demand by hour">';

      /* gridlines + y labels */
      for (var g = 0; g <= 4; g++) {
        var yv = lo + (span * g) / 4;
        var y = padT + ih - (ih * g) / 4;
        s += '<line class="grid-line" x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '"/>';
        s += '<text class="axis-txt" style="font-size:' + fs + 'px" x="' + (padL - 8) + '" y="' + (y + fs / 3) + '" text-anchor="end">' + fmt(metric === 'rating' ? yv : Math.round(yv)) + '</text>';
      }

      /* bars */
      vals.forEach(function (v, h) {
        var bh = Math.max(1, ((v - lo) / span) * ih);
        var x = padL + h * gw + (gw - bw) / 2;
        var y = padT + ih - bh;
        s += '<rect class="bar" data-h="' + h + '" data-v="' + v + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) +
             '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '"><title>' +
             (h < 10 ? '0' + h : h) + ':00 — ' + fmt(v) + '</title></rect>';
        if (h % step === 0) {
          s += '<text class="axis-txt" style="font-size:' + fs + 'px" x="' + (padL + h * gw + gw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' +
               (h < 10 ? '0' + h : h) + '</text>';
        }
      });

      s += '</svg>';
      plot.innerHTML = s;
      if (tip) plot.appendChild(tip);

      /* KPIs */
      var t = TYPES[vtype];
      var ridesArr = RIDES.map(function (r) { return Math.max(1, Math.round(r * t.mult)); });
      var totalRides = ridesArr.reduce(function (a, b) { return a + b; }, 0);
      var rev = totalRides * t.fare;
      var peak = RIDES.indexOf(Math.max.apply(null, RIDES));

      setText('#kpiRides', totalRides.toLocaleString('en-IN'));
      setText('#kpiRev', rev >= 100000
        ? '₹' + (rev / 100000).toFixed(2) + 'L'
        : '₹' + rev.toLocaleString('en-IN'));
      setText('#kpiPeak', (peak < 10 ? '0' + peak : peak) + ':00');
      setText('#kpiRate', t.rate.toFixed(2));
    }

    function setText(sel2, v) { var el = $(sel2); if (el) el.textContent = v; }

    /* tooltip follows the hovered bar */
    plot.addEventListener('pointermove', function (e) {
      var b = e.target.closest ? e.target.closest('.bar') : null;
      if (!b || !tip) { if (tip) tip.classList.remove('on'); return; }
      var h = +b.getAttribute('data-h');
      var v = +b.getAttribute('data-v');
      var r = plot.getBoundingClientRect();
      var br = b.getBoundingClientRect();
      tip.textContent = (h < 10 ? '0' + h : h) + ':00 · ' + fmt(v);
      tip.style.left = (br.left - r.left + br.width / 2) + 'px';
      tip.style.top = (br.top - r.top) + 'px';
      tip.classList.add('on');
    });
    plot.addEventListener('pointerleave', function () { if (tip) tip.classList.remove('on'); });

    $$('#vizMetric button').forEach(function (b) {
      b.addEventListener('click', function () {
        metric = b.getAttribute('data-metric');
        $$('#vizMetric button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        draw();
      });
    });
    $$('#vizType button').forEach(function (b) {
      b.addEventListener('click', function () {
        vtype = b.getAttribute('data-type');
        $$('#vizType button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        draw();
      });
    });

    draw();

    /* redraw on resize so the label sizing follows the breakpoint */
    var rt;
    window.addEventListener('resize', function () {
      if (tip) tip.classList.remove('on');
      clearTimeout(rt);
      rt = setTimeout(draw, 160);
    });
  }

  /* ---------- 10. odds and ends ---------- */
  function copyText(text) {
    var done = function () {
      var b = $('#copyBtn');
      if (!b) return;
      var old = b.textContent;
      b.textContent = 'Copied';
      b.classList.add('done');
      setTimeout(function () { b.textContent = old; b.classList.remove('done'); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  var copyBtn = $('#copyBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () { copyText(copyBtn.getAttribute('data-copy')); });
  }

  var clock = $('#clock');
  if (clock) {
    var tickClock = function () {
      try {
        clock.textContent = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
        }).format(new Date()) + ' IST';
      } catch (e) { clock.textContent = ''; }
    };
    tickClock();
    setInterval(tickClock, 30000);
  }

  var yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
