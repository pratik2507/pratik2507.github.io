/* ============================================================
   Pratik Chouhan — portfolio
   Plain JS, no dependencies.
   1. sticky header border
   2. mobile nav
   3. active nav link on scroll
   4. reveal-on-scroll
   5. projects carousel (drag, swipe, arrows, buttons)
   6. footer year
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. sticky header ---------- */
  var head = document.getElementById('siteHead');
  if (head) {
    var onScroll = function () {
      head.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 2. mobile nav ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
  }

  /* ---------- 3. active nav link ---------- */
  var links = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var targets = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (targets.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { spy.observe(t); });
  }

  /* ---------- 4. reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) {
    /* nothing to do */
  } else if (reduce || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  }

  /* ---------- 5. carousel ---------- */
  var car = document.getElementById('car');
  var track = document.getElementById('track');

  if (car && track) {
    var slides = Array.prototype.slice.call(track.children);
    var countEl = document.getElementById('count');
    var prevBtn = document.getElementById('prev');
    var nextBtn = document.getElementById('next');
    var total = slides.length;
    var index = 0;

    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    /* which slide is nearest the centre of the viewport */
    var currentIndex = function () {
      var mid = car.scrollLeft + car.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      slides.forEach(function (s, i) {
        var c = s.offsetLeft + s.offsetWidth / 2;
        var d = Math.abs(c - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };

    /* when every card already fits on screen there is nothing to scroll,
       so drop the carousel chrome instead of showing dead controls */
    var scrollable = function () {
      return car.scrollWidth - car.clientWidth > 4;
    };

    var sync = function () {
      var live = scrollable();
      car.classList.toggle('is-static', !live);
      if (car.hasAttribute('tabindex') && !live) car.removeAttribute('tabindex');
      if (!car.hasAttribute('tabindex') && live) car.setAttribute('tabindex', '0');

      if (!live) {
        index = 0;
        if (countEl) countEl.textContent = pad(1) + ' / ' + pad(total);
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        return;
      }

      index = currentIndex();
      if (countEl) countEl.textContent = pad(index + 1) + ' / ' + pad(total);
      if (prevBtn) prevBtn.disabled = car.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = car.scrollLeft >= car.scrollWidth - car.clientWidth - 2;
    };

    var goTo = function (i) {
      i = Math.max(0, Math.min(total - 1, i));
      var s = slides[i];
      if (!s) return;
      var left = s.offsetLeft - (car.clientWidth - s.offsetWidth) / 2;
      car.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
    };

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(currentIndex() - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(currentIndex() + 1); });

    /* arrow keys when the carousel has focus */
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex() + 1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(currentIndex() - 1); }
    });

    /* drag with mouse / pen (touch already scrolls natively) */
    var dragging = false, startX = 0, startScroll = 0, moved = 0;

    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || !scrollable()) return;
      dragging = true; moved = 0;
      startX = e.clientX;
      startScroll = car.scrollLeft;
      car.setPointerCapture(e.pointerId);
    });

    car.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !car.classList.contains('is-drag')) car.classList.add('is-drag');
      moved = Math.abs(dx);
      car.scrollLeft = startScroll - dx;
    });

    var endDrag = function (e) {
      if (!dragging) return;
      dragging = false;
      car.classList.remove('is-drag');
      if (e && e.pointerId != null && car.hasPointerCapture(e.pointerId)) {
        car.releasePointerCapture(e.pointerId);
      }
      if (moved > 30) goTo(currentIndex());
      else sync();
    };

    car.addEventListener('pointerup', endDrag);
    car.addEventListener('pointercancel', endDrag);
    car.addEventListener('dragstart', function (e) { e.preventDefault(); });

    /* keep the counter honest while scrolling */
    var tick;
    car.addEventListener('scroll', function () {
      clearTimeout(tick);
      tick = setTimeout(sync, 70);
    }, { passive: true });

    window.addEventListener('resize', sync);
    sync();
  }

  /* ---------- 6. footer year ---------- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
