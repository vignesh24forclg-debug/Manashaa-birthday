/* Manasha – A Little World of Her Own
   Vanilla JS. No libraries, no network requests, no tracking. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var welcome = $('#welcome');
  var magazine = $('#magazine');
  var finale = $('#finale');
  var pages = $$('.page');
  var dots = $$('.dot');
  var prevBtn = $('#prevBtn');
  var nextBtn = $('#nextBtn');
  var fsBtn = $('#fsBtn');
  var current = 0;
  var turning = false;
  var TURN_MS = reduceMotion ? 10 : 700;

  /* ---------- Floating hearts ---------- */
  function makeHearts() {
    var wrap = $('#hearts');
    if (!wrap || reduceMotion) return;
    var colors = ['#f7a8c2', '#f27aa3', '#ffd95e', '#fbc9db', '#e8628c'];
    var count = window.innerWidth < 600 ? 12 : 20;
    for (var i = 0; i < count; i++) {
      var h = document.createElement('span');
      h.className = 'float-heart';
      h.style.left = Math.random() * 100 + '%';
      h.style.setProperty('--s', (14 + Math.random() * 22).toFixed(0) + 'px');
      h.style.setProperty('--c', colors[i % colors.length]);
      h.style.setProperty('--d', (11 + Math.random() * 10).toFixed(1) + 's');
      h.style.setProperty('--delay', (-Math.random() * 16).toFixed(1) + 's');
      h.style.setProperty('--x', (Math.random() * 60 - 30).toFixed(0) + 'px');
      h.innerHTML = '<svg viewBox="0 0 24 22" aria-hidden="true"><use href="#heart"/></svg>';
      wrap.appendChild(h);
    }
  }

  /* ---------- View switching ---------- */
  function show(view) {
    [welcome, magazine, finale].forEach(function (v) {
      v.classList.toggle('is-active', v === view);
    });
    if (view === finale) { startConfetti(); }
    else { stopConfetti(); }
  }

  /* ---------- Magazine ---------- */
  function updateControls() {
    dots.forEach(function (d, i) {
      var on = i === current;
      d.classList.toggle('is-on', on);
      d.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    prevBtn.disabled = current === 0;
    if (current === pages.length - 1) {
      nextBtn.innerHTML = 'Surprise \uD83C\uDF81';
      nextBtn.setAttribute('aria-label', 'Open your birthday surprise');
    } else {
      nextBtn.innerHTML = 'Next &#8594;';
      nextBtn.setAttribute('aria-label', 'Next page');
    }
  }

  function goTo(index) {
    if (turning || index === current || index < 0 || index > pages.length - 1) return;
    var forward = index > current;
    var out = pages[current];
    var inn = pages[index];
    turning = true;

    inn.scrollTop = 0;
    $('.sheet', inn).scrollTop = 0;

    out.classList.remove('is-current');
    out.classList.add('leaving', forward ? 'leave-next' : 'leave-prev');
    inn.classList.add('entering', forward ? 'enter-next' : 'enter-prev');

    current = index;
    updateControls();

    setTimeout(function () {
      out.classList.remove('leaving', 'leave-next', 'leave-prev');
      inn.classList.remove('entering', 'enter-next', 'enter-prev');
      inn.classList.add('is-current');
      turning = false;
    }, TURN_MS + 30);
  }

  function next() {
    if (current === pages.length - 1) { show(finale); return; }
    goTo(current + 1);
  }
  function prev() { goTo(current - 1); }

  function openMagazine(startAt) {
    show(magazine);
    if (typeof startAt === 'number' && startAt !== current) {
      // jump without animation
      pages.forEach(function (p, i) { p.classList.toggle('is-current', i === startAt); });
      current = startAt;
      updateControls();
    }
  }

  /* ---------- Full screen ---------- */
  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function toggleFullscreen() {
    var el = document.documentElement;
    var request = el.requestFullscreen || el.webkitRequestFullscreen;
    var exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (request) {
      if (!isFullscreen()) {
        var p = request.call(el);
        if (p && p.catch) p.catch(function () { document.body.classList.toggle('immersive'); });
      } else {
        exit.call(document);
      }
    } else {
      // iPhone Safari has no element fullscreen: use a distraction-free view instead
      document.body.classList.toggle('immersive');
    }
  }
  function onFsChange() {
    document.body.classList.toggle('immersive', isFullscreen());
  }

  /* ---------- Confetti ---------- */
  var canvas = $('#confetti');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var particles = [];
  var raf = null;
  var lastBurst = 0;
  var confettiColors = ['#f27aa3', '#e8628c', '#f9b4cb', '#ffd95e', '#fff3bf', '#ffffff', '#f4b73c'];

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function heartPath(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.35);
    c.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.4);
    c.bezierCurveTo(x - s, y + s * 0.8, x, y + s * 1.05, x, y + s * 1.3);
    c.bezierCurveTo(x, y + s * 1.05, x + s, y + s * 0.8, x + s, y + s * 0.4);
    c.bezierCurveTo(x + s, y, x, y, x, y + s * 0.35);
    c.closePath();
  }

  function burst(n, originX, originY, spread) {
    var w = window.innerWidth;
    for (var i = 0; i < n; i++) {
      var angle = (-Math.PI / 2) + (Math.random() - 0.5) * spread;
      var speed = 6 + Math.random() * 9;
      particles.push({
        x: originX !== undefined ? originX : Math.random() * w,
        y: originY !== undefined ? originY : -10,
        vx: originX !== undefined ? Math.cos(angle) * speed : (Math.random() - 0.5) * 3,
        vy: originX !== undefined ? Math.sin(angle) * speed : 2 + Math.random() * 3,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        color: confettiColors[(Math.random() * confettiColors.length) | 0],
        shape: Math.random() < 0.25 ? 'heart' : (Math.random() < 0.5 ? 'rect' : 'circle'),
        life: 0
      });
    }
  }

  function tick(now) {
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    var h = window.innerHeight;

    // keep gentle confetti raining for a few seconds after start
    if (now - lastBurst < 6000 && particles.length < 160 && Math.random() < 0.5) {
      burst(2);
    }

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.vy += 0.12;               // gravity
      p.vx *= 0.99;               // air drag
      p.x += p.vx + Math.sin((p.life + i) * 0.05) * 0.6;
      p.y += p.vy * 0.75;
      p.rot += p.vr;
      p.life++;
      if (p.y > h + 30) { particles.splice(i, 1); continue; }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.shape === 'circle') {
        ctx.beginPath(); ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2); ctx.fill();
      } else {
        heartPath(ctx, 0, -p.size / 2, p.size / 2.4); ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length || now - lastBurst < 6000) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function startConfetti() {
    if (!ctx || reduceMotion) return;
    sizeCanvas();
    lastBurst = performance.now();
    var w = window.innerWidth, h = window.innerHeight;
    burst(70, w * 0.15, h * 0.85, 1.3);
    burst(70, w * 0.85, h * 0.85, 1.3);
    burst(50, w * 0.5, h * 0.6, 1.8);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function stopConfetti() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    particles = [];
    if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  /* ---------- Events ---------- */
  $('#enterBtn').addEventListener('click', function () { openMagazine(0); });
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  dots.forEach(function (d) {
    d.addEventListener('click', function () { goTo(parseInt(d.getAttribute('data-go'), 10)); });
  });
  fsBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  $('#againBtn').addEventListener('click', startConfetti);
  $('#rereadBtn').addEventListener('click', function () { openMagazine(0); });

  // keyboard
  document.addEventListener('keydown', function (e) {
    if (!magazine.classList.contains('is-active')) return;
    if (e.key === 'ArrowRight') { next(); }
    else if (e.key === 'ArrowLeft') { prev(); }
  });

  // swipe (touch)
  var tx = 0, ty = 0, tracking = false;
  var book = $('#book');
  book.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    tx = e.touches[0].clientX; ty = e.touches[0].clientY; tracking = true;
  }, { passive: true });
  book.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) next(); else prev();
    }
  }, { passive: true });

  window.addEventListener('resize', function () {
    if (finale.classList.contains('is-active')) sizeCanvas();
  });

  /* ---------- Init ---------- */
  makeHearts();
  updateControls();
})();
        
