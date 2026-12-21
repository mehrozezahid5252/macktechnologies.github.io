// MACK Technologies — navigation and small helpers
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.getAttribute('data-open') === 'true';
      nav.setAttribute('data-open', String(!open));
      toggle.setAttribute('aria-expanded', String(!open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.matchMedia('(max-width: 1100px)').matches) {
        nav.setAttribute('data-open', 'false');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var menus = document.querySelectorAll('.has-menu');
  menus.forEach(function (item) {
    var btn = item.querySelector('button');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = item.getAttribute('data-open') === 'true';
      item.setAttribute('data-open', String(!open));
      btn.setAttribute('aria-expanded', String(!open));
    });
  });
  document.addEventListener('click', function (e) {
    menus.forEach(function (item) {
      if (!item.contains(e.target)) {
        item.setAttribute('data-open', 'false');
        item.querySelector('button').setAttribute('aria-expanded', 'false');
      }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    menus.forEach(function (item) {
      if (item.getAttribute('data-open') === 'true') {
        item.setAttribute('data-open', 'false');
        var b = item.querySelector('button');
        b.setAttribute('aria-expanded', 'false');
        b.focus();
      }
    });
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

// Hero technology spotlight: rotates every 7s, pauses on hover/focus, manual controls
(function () {
  var root = document.querySelector('[data-spotlight]');
  if (!root) return;
  var slides = root.querySelectorAll('.slide');
  var dots = root.querySelectorAll('.spot-dots button');
  var i = 0, timer = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', String(k === i)); });
  }
  function start() { if (!reduce && !timer) timer = setInterval(function () { show(i + 1); }, 7000); }
  function stop() { clearInterval(timer); timer = null; }
  root.querySelector('[data-prev]').addEventListener('click', function () { stop(); show(i - 1); });
  root.querySelector('[data-next]').addEventListener('click', function () { stop(); show(i + 1); });
  dots.forEach(function (d, k) { d.addEventListener('click', function () { stop(); show(k); }); });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  show(0); start();
})();

// Business size tabs (WAI-ARIA tabs pattern)
(function () {
  var list = document.querySelector('[role="tablist"]');
  if (!list) return;
  var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
  function select(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(k + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(k - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); select(n); n.focus(); }
    });
  });
})();

// Enquiry type: adjust the message prompt and make it optional for callbacks
(function () {
  var radios = document.querySelectorAll('input[name="enquiry_type"]');
  var msg = document.getElementById('message');
  var req = document.getElementById('message-req');
  if (!radios.length || !msg) return;
  var prompts = {
    'Quick question': 'What would you like to know?',
    'Request a callback': 'Best time to call, and what it is about (optional)',
    'Get a quote': 'What you need, number of staff or sites, and any timing'
  };
  radios.forEach(function (r) {
    r.addEventListener('change', function () {
      msg.placeholder = prompts[r.value] || '';
      var optional = r.value === 'Request a callback';
      msg.required = !optional;
      if (req) req.textContent = optional ? '(optional)' : '(required)';
    });
  });
})();

// ===== v2 motion layer =====
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header shadow / shrink on scroll + article reading progress
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.read-progress');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Scroll reveal — applied automatically so every page gets it
  var sel = '.section-head, .tech-card, .service-row, .stat, .faq details, .threat-card, .post-card, .deliver-item, .step, .related a, .check-list li, .split > *, .tabpanel, .process, .layer-detail, .rings, .threat .wrap > *, .contact-grid > *, .cta-band .wrap > *, .about-copy, .toc';
  var els = document.querySelectorAll(sel);
  if ('IntersectionObserver' in window && !reduce) {
    var groups = new Map();
    els.forEach(function (el) {
      el.classList.add('reveal');
      var p = el.parentElement; var n = groups.get(p) || 0; groups.set(p, n + 1);
      el.style.setProperty('--d', Math.min(n, 6) * 0.08 + 's');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  // Count-up numbers: <strong data-count="500" data-suffix="+">
  var nums = document.querySelectorAll('[data-count]');
  function run(el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var suf = el.getAttribute('data-suffix') || '', pre = el.getAttribute('data-prefix') || '', t0 = null, dur = 1600;
    function step(t) { if (!t0) t0 = t; var k = Math.min((t - t0) / dur, 1); k = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + (end * k).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suf; if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } }); }, { threshold: .6 });
    nums.forEach(function (n) { cio.observe(n); });
  }

  // Process timeline bar
  document.querySelectorAll('.process').forEach(function (p) {
    if (!('IntersectionObserver' in window)) return p.classList.add('is-in');
    new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { p.classList.add('is-in'); o.disconnect(); } }, { threshold: .4 }).observe(p);
  });

  // Cursor spotlight on cards
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.tech-card, .threat-card, .post-card');
    if (!c) return; var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  // Hero rotating word
  var rot = document.querySelector('.rotator');
  if (rot && !reduce) {
    var words = rot.querySelectorAll('span'), i = 0;
    setInterval(function () {
      words[i].classList.remove('is-on'); words[i].classList.add('is-off');
      var prev = words[i]; setTimeout(function () { prev.classList.remove('is-off'); }, 500);
      i = (i + 1) % words.length; words[i].classList.add('is-on');
    }, 2600);
  }

  // Hero network canvas
  var cv = document.querySelector('.hero-canvas');
  if (cv && !reduce && cv.getContext) {
    var ctx = cv.getContext('2d'), pts = [], W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), mouse = { x: -999, y: -999 };
    function size() { W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, W * H / 16000)); pts = [];
      for (var k = 0; k < n; k++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }); }
    size(); window.addEventListener('resize', size);
    cv.parentElement.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    var visible = true;
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
    (function tick() {
      requestAnimationFrame(tick); if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (var a = 0; a < pts.length; a++) { var p = pts[a]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        ctx.fillStyle = dm < 140 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.5)';
        ctx.beginPath(); ctx.arc(p.x, p.y, dm < 140 ? 2.2 : 1.4, 0, 6.283); ctx.fill();
        for (var b = a + 1; b < pts.length; b++) { var q = pts[b], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 * (1 - d / 130)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
        if (dm < 160) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 * (1 - dm / 160)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
    })();
  }

  // Layered defence: rings + mobile tabs drive one detail panel
  var dataEl = document.getElementById('layers-data');
  if (dataEl) {
    var layers = JSON.parse(dataEl.textContent), detail = document.querySelector('.layer-detail');
    var btns = document.querySelectorAll('[data-layer]');
    function showLayer(k) {
      var L = layers[k];
      detail.innerHTML = '<p class="num">Layer ' + (k + 1) + ' of ' + layers.length + '</p><h3>' + L.t + '</h3><p>' + L.d + '</p><ul>' + L.i.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
      detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
      btns.forEach(function (b) { var on = +b.getAttribute('data-layer') === k; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    }
    btns.forEach(function (b) { var k = +b.getAttribute('data-layer');
      b.addEventListener('click', function () { showLayer(k); }); b.addEventListener('mouseenter', function () { showLayer(k); }); });
    showLayer(0);
  }

  // Blog filter
  var fb = document.querySelector('.filter-bar');
  if (fb) fb.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    fb.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    var c = b.getAttribute('data-filter');
    document.querySelectorAll('.post-card').forEach(function (p) { p.hidden = c !== 'all' && p.getAttribute('data-cat') !== c; });
  });

  // Article table of contents highlight
  var toc = document.querySelectorAll('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var tio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) {
      toc.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); }); } }); }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.article h2[id]').forEach(function (h) { tio.observe(h); });
  }
})();
