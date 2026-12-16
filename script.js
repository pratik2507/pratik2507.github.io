/* Shared by every page: theme, menu, search, copy button, clock. No libraries. */
(function () {
  'use strict';
  var root = document.documentElement, BASE = document.body.getAttribute('data-base') || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* theme: follow the system until the visitor chooses */
  var themeBtn = $('#themeBtn');
  function setTheme(mode, save) {
    root.setAttribute('data-theme', mode);
    themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    if (save) { try { localStorage.setItem('pc-theme', mode); } catch (e) {} }
    document.dispatchEvent(new Event('themechange'));
  }
  function toggleTheme() { setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); }
  setTheme(root.getAttribute('data-theme'), false);
  themeBtn.addEventListener('click', toggleTheme);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    var saved = null; try { saved = localStorage.getItem('pc-theme'); } catch (err) {}
    if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
  });

  /* menu on small screens */
  var nav = $('#nav'), burger = $('#burger');
  function menu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });

  /* mark the section being read */
  var links = $$('a[href^="#"]', nav);
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.hash === '#' + e.target.id); });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  links.forEach(function (a) { var t = $(a.hash); if (t) spy.observe(t); });

  /* copy buttons */
  var toast = $('#toast'), toastT;
  function say(msg) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('show'); }, 2200); }
  function copy(text) {
    if (!navigator.clipboard) { say(text); return; }
    navigator.clipboard.writeText(text).then(function () { say('Email copied'); }, function () { say(text); });
  }
  $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { copy(b.getAttribute('data-copy')); }); });

  /* Indore time */
  var clock = $('#clock');
  function tick() { clock.textContent = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(new Date()); }
  tick(); setInterval(tick, 20000);

  /* search */
  var GH = 'https://github.com/pratik2507';
  var ITEMS = [
    ['Projects', 'Ola ride analytics', 'sql excel power bi case study', 'projects/ola-analytics.html'],
    ['Projects', 'YouTube trending pipeline', 'aws s3 lambda glue spark case study', 'projects/youtube-pipeline.html'],
    ['Projects', 'Flight price prediction', 'python xgboost machine learning case study', 'projects/flight-price.html'],
    ['Demos', 'Explore ride demand', 'ola chart hour', 'index.html#ola'],
    ['Demos', 'Follow rows through the pipeline', 'youtube', 'index.html#youtube'],
    ['Demos', 'Predict a flight price', 'fare calculator', 'index.html#flight'],
    ['Code on GitHub', 'Ola ride analytics code', 'github repo', GH + '/ola-ride-analytics'],
    ['Code on GitHub', 'YouTube pipeline code', 'github repo', GH + '/youtube-trending-pipeline-aws'],
    ['Code on GitHub', 'Flight price code', 'github repo', GH + '/flight-price-prediction'],
    ['On this site', 'Experience', 'work jobs farmkart yri', 'index.html#experience'],
    ['On this site', 'Skills', 'tools education', 'index.html#skills'],
    ['On this site', 'About', 'bio photo', 'index.html#about'],
    ['On this site', 'Validating a tracker', 'notes sheets', 'lab/validating-a-tracker.html'],
    ['On this site', 'Bronze, silver, gold', 'notes aws layers', 'lab/bronze-silver-gold.html'],
    ['On this site', 'Five KPIs, not twenty', 'notes dashboard', 'lab/kpi-that-matter.html'],
    ['Contact', 'Copy email address', 'mail', 'copy'],
    ['Contact', 'Open résumé', 'resume cv pdf', 'assets/Pratik_Chouhan_Resume.pdf'],
    ['Contact', 'LinkedIn', 'profile', 'https://www.linkedin.com/in/ipratikchouhan/'],
    ['Contact', 'Switch light or dark theme', 'mode', 'theme']
  ];
  var box = $('#cmdk'), input = $('#cmdkInput'), list = $('#cmdkList'), shown = [], sel = 0, from = null;
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#cmdkKey').textContent = '⌘K';

  function render() {
    var q = input.value.trim().toLowerCase(), group = '';
    shown = ITEMS.filter(function (i) { return i.slice(0, 3).join(' ').toLowerCase().indexOf(q) > -1; });
    sel = Math.max(0, Math.min(sel, shown.length - 1));
    list.innerHTML = shown.length ? '' : '<p class="cmdk-empty">Nothing matches. Try "SQL", "flight" or "résumé".</p>';
    shown.forEach(function (i, k) {
      if (i[0] !== group) { group = i[0]; var g = document.createElement('p'); g.className = 'cmdk-group'; g.textContent = group; list.appendChild(g); }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cmdk-item'; b.textContent = i[1]; b.setAttribute('data-k', k);
      if (k === sel) b.setAttribute('aria-selected', 'true');
      list.appendChild(b);
    });
    var on = $('[aria-selected]', list); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function open() { from = document.activeElement; box.classList.add('open'); input.value = ''; sel = 0; render(); input.focus(); document.body.style.overflow = 'hidden'; }
  function close() { box.classList.remove('open'); document.body.style.overflow = ''; if (from) from.focus(); }
  function go(i) {
    if (!i) return;
    close();
    var v = i[3];
    if (v === 'theme') toggleTheme();
    else if (v === 'copy') copy('chouhanpratik990@gmail.com');
    else if (/^https|\.pdf$/.test(v)) window.open(/^https/.test(v) ? v : BASE + v, '_blank', 'noopener');
    else if (v.indexOf('index.html#') === 0 && $('#sheet')) { var t = $(v.slice(10)); if (t) t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
    else location.href = BASE + v;
  }
  $('#cmdkBtn').addEventListener('click', open);
  input.addEventListener('input', function () { sel = 0; render(); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); var b = e.target.closest('.cmdk-item'); if (b) go(shown[+b.getAttribute('data-k')]); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel++; render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel--; render(); }
    else if (e.key === 'Enter' && e.target === input) { e.preventDefault(); go(shown[sel]); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); box.classList.contains('open') ? close() : open(); }
    else if (e.key === 'Escape') { if (box.classList.contains('open')) close(); else if (nav.classList.contains('open')) { menu(false); burger.focus(); } }
  });
})();
