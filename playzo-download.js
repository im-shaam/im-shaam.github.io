(function () {
  var PKG = 'com.playzo.app';
  var CAMPAIGN = 'pcampaignid=web_share';
  var WEB_URL = 'https://play.google.com/store/apps/details?id=' + PKG + '&' + CAMPAIGN;
  var MARKET_URL = 'market://details?id=' + PKG + '&' + CAMPAIGN;
  var INTENT_URL =
    'intent://details?id=' + PKG + '&' + CAMPAIGN +
    '#Intent;scheme=market;package=com.android.vending;' +
    'S.browser_fallback_url=' + encodeURIComponent(WEB_URL) + ';end';

  function isAndroid() {
    return /android/i.test(navigator.userAgent || '');
  }

  function isChromeLikeAndroid() {
    var ua = navigator.userAgent || '';
    var isInApp = /FBAN|FBAV|Instagram|Line\/|Twitter|TikTok|BytedanceWebview|wv\)/i.test(ua);
    return /android/i.test(ua) && !isInApp && (/chrome/i.test(ua) || /edga/i.test(ua) || /samsungbrowser/i.test(ua));
  }

  function openPlayStore(e) {
    if (!isAndroid()) {
      return;
    }
    if (e) {
      e.preventDefault();
    }
    if (isChromeLikeAndroid()) {
      window.location.href = INTENT_URL;
      return;
    }
    var fallbackTimer = window.setTimeout(function () {
      if (!document.hidden) {
        window.location.href = WEB_URL;
      }
    }, 1200);
    window.addEventListener('pagehide', function () {
      window.clearTimeout(fallbackTimer);
    }, { once: true });
    window.location.href = MARKET_URL;
  }

  function bindLinks() {
    var links = document.querySelectorAll('a[data-playzo-download="true"]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', openPlayStore);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindLinks);
  } else {
    bindLinks();
  }
})();

/* ==========================================================================
   PLAYZO NEXT-GEN GAMING WORLD FX & ANIMATION ENGINE
   Runs automatically on every page (home, 50-games hub, guides, all games)
   ========================================================================== */
(function () {
  if (window.__pzFxLoaded) return;
  window.__pzFxLoaded = true;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var isMobile = window.innerWidth <= 768;

  var COLORS = ['#00F0FF', '#FFD700', '#A855F7', '#10B981', '#FFFFFF'];

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* 1. Burst Sparks Helper */
  function spawnBurst(x, y, count, radius) {
    if (reducedMotion) return;
    count = count || 12;
    radius = radius || 76;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var spark = document.createElement('span');
      spark.className = 'pz-burst-spark';
      var angle = (Math.PI * 2 * i) / count + rand(-0.25, 0.25);
      var dist = rand(radius * 0.42, radius);
      var tx = Math.cos(angle) * dist;
      var ty = Math.sin(angle) * dist;
      var color = pick(COLORS);
      var size = rand(4, 7.5);
      spark.style.left = x + 'px';
      spark.style.top = y + 'px';
      spark.style.width = size + 'px';
      spark.style.height = size + 'px';
      spark.style.background = color;
      spark.style.color = color;
      spark.style.setProperty('--tx', tx.toFixed(1) + 'px');
      spark.style.setProperty('--ty', ty.toFixed(1) + 'px');
      spark.addEventListener('animationend', function () {
        if (this.parentNode) this.parentNode.removeChild(this);
      });
      frag.appendChild(spark);
    }
    document.body.appendChild(frag);
  }

  /* 2. Inject Cyber-Arcade Backdrop, Scroll Progress Bar, & Warp-to-Top HUD */
  function injectChrome() {
    if (reducedMotion) return;

    // Backdrop with Aurora Orbs + Canvas Starfield + 3D Floor Grid + Scanlines
    if (!document.querySelector('.pz-fx-backdrop')) {
      var backdrop = document.createElement('div');
      backdrop.className = 'pz-fx-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.innerHTML =
        '<div class="pz-fx-aurora pz-fx-aurora-1"></div>' +
        '<div class="pz-fx-aurora pz-fx-aurora-2"></div>' +
        '<div class="pz-fx-aurora pz-fx-aurora-3"></div>' +
        '<canvas id="pz-fx-canvas"></canvas>' +
        '<div class="pz-fx-grid-floor"></div>' +
        '<div class="pz-fx-scanlines"></div>';
      document.body.insertBefore(backdrop, document.body.firstChild);
    }

    // Neon Scroll Progress Laser Bar
    var progressBar = document.querySelector('.pz-scroll-progress');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'pz-scroll-progress';
      progressBar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(progressBar);
    }

    // Warp-to-Top Floating Button with Circular Progress Ring
    var warpBtn = document.querySelector('.pz-warp-top');
    if (!warpBtn) {
      warpBtn = document.createElement('button');
      warpBtn.type = 'button';
      warpBtn.className = 'pz-warp-top';
      warpBtn.setAttribute('aria-label', 'Back to top');
      warpBtn.innerHTML =
        '<svg class="pz-warp-ring" viewBox="0 0 50 50" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="pzWarpGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
              '<stop offset="0%" stop-color="#FFD700"/>' +
              '<stop offset="50%" stop-color="#00F0FF"/>' +
              '<stop offset="100%" stop-color="#A855F7"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<circle class="pz-warp-track" cx="25" cy="25" r="22"/>' +
          '<circle class="pz-warp-fill" cx="25" cy="25" r="22"/>' +
        '</svg>' +
        '<span class="pz-warp-arrow">&#8593;</span>';
      document.body.appendChild(warpBtn);

      warpBtn.addEventListener('click', function (e) {
        var r = warpBtn.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 14, 80);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Scroll Progress + Sticky Nav Morph + Subtle Parallax
    var fillCircle = warpBtn.querySelector('.pz-warp-fill');
    var circumference = 2 * Math.PI * 22;
    if (fillCircle) {
      fillCircle.style.strokeDasharray = circumference;
      fillCircle.style.strokeDashoffset = circumference;
    }

    var nav = document.querySelector('.pz-nav');
    var aurora1 = document.querySelector('.pz-fx-aurora-1');
    var aurora2 = document.querySelector('.pz-fx-aurora-2');
    var scrollTicking = false;

    function updateScrollUI() {
      scrollTicking = false;
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      var docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(1, Math.max(0, scrollTop / docHeight));

      if (progressBar) {
        progressBar.style.width = (pct * 100).toFixed(2) + '%';
      }
      if (fillCircle) {
        fillCircle.style.strokeDashoffset = (circumference * (1 - pct)).toFixed(2);
      }
      if (warpBtn) {
        if (scrollTop > 320) warpBtn.classList.add('visible');
        else warpBtn.classList.remove('visible');
      }
      if (nav) {
        if (scrollTop > 28) nav.classList.add('pz-nav-scrolled');
        else nav.classList.remove('pz-nav-scrolled');
      }
      if (!isMobile) {
        if (aurora1) aurora1.style.marginTop = (-scrollTop * 0.06).toFixed(1) + 'px';
        if (aurora2) aurora2.style.marginTop = (scrollTop * 0.04).toFixed(1) + 'px';
      }
    }

    window.addEventListener('scroll', function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    }, { passive: true });
    updateScrollUI();
  }

  /* 3. Interactive Neon Constellation & Particle Starfield Canvas */
  function initCanvas() {
    if (reducedMotion) return;
    var canvas = document.getElementById('pz-fx-canvas');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var count = isMobile ? 34 : 68;
    var connectDist = isMobile ? 95 : 138;
    var mouse = { x: -9999, y: -9999, active: false };
    var rafId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle() {
      var palette = ['#00F0FF', '#FFD700', '#A855F7', '#10B981', '#E2E8F0'];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: rand(-0.42, 0.42),
        vy: rand(-0.55, -0.14),
        r: rand(1.1, 2.8),
        color: pick(palette),
        alpha: rand(0.32, 0.88),
        pulse: rand(0, Math.PI * 2),
        pulseSpeed: rand(0.02, 0.05)
      };
    }

    resize();
    for (var i = 0; i < count; i++) {
      particles.push(createParticle());
    }

    window.addEventListener('resize', resize, { passive: true });
    if (isFinePointer) {
      window.addEventListener('mousemove', function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      }, { passive: true });
      window.addEventListener('mouseleave', function () {
        mouse.active = false;
      }, { passive: true });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.pulse += p.pulseSpeed;
        p.x += p.vx;
        p.y += p.vy;

        // Subtle mouse energy field deflection
        if (mouse.active) {
          var dx = p.x - mouse.x;
          var dy = p.y - mouse.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < 135 && d > 0.1) {
            var force = (135 - d) / 135;
            p.x += (dx / d) * force * 2.1;
            p.y += (dy / d) * force * 2.1;
          }
        }

        // Wrap around viewport
        if (p.y < -12) { p.y = height + 10; p.x = Math.random() * width; }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        // Connections
        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var ddx = p.x - q.x;
          var ddy = p.y - q.y;
          var distSq = ddx * ddx + ddy * ddy;
          if (distSq < connectDist * connectDist) {
            var dist = Math.sqrt(distSq);
            var lineAlpha = (1 - dist / connectDist) * 0.22;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(0, 240, 255, ' + lineAlpha.toFixed(3) + ')';
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Connect to mouse pointer
        if (mouse.active) {
          var mdx = p.x - mouse.x;
          var mdy = p.y - mouse.y;
          var mDistSq = mdx * mdx + mdy * mdy;
          if (mDistSq < 155 * 155) {
            var mAlpha = (1 - Math.sqrt(mDistSq) / 155) * 0.42;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = 'rgba(255, 215, 0, ' + mAlpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Glowing dot
        var glowAlpha = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));
        ctx.save();
        ctx.globalAlpha = glowAlpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    });

    rafId = window.requestAnimationFrame(draw);
  }

  /* 4. Hero Logo 3D Orbital Portal + Opening Spark Burst */
  function initHeroPortal() {
    var logo = document.querySelector('.pz-hero > .pz-hero-logo');
    if (!logo || logo.parentNode.classList.contains('pz-hero-logo-portal')) return;

    var portal = document.createElement('div');
    portal.className = 'pz-hero-logo-portal';
    var glow = document.createElement('div');
    glow.className = 'pz-hero-portal-glow';
    glow.setAttribute('aria-hidden', 'true');

    logo.parentNode.insertBefore(portal, logo);
    portal.appendChild(glow);
    portal.appendChild(logo);

    // Cinematic opening shock burst around hero logo!
    if (!reducedMotion) {
      window.setTimeout(function () {
        var r = portal.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 18, 128);
        }
      }, 420);
    }
  }

  /* 5. Scroll-Triggered Reveal Choreography */
  function initScrollReveals() {
    document.documentElement.classList.add('pz-fx-ready');

    var selectors = [
      '.pz-section-title',
      '.pz-section-sub',
      '.pz-card',
      '.pz-related-card',
      '.pz-cta-banner',
      '.pz-cta-mid',
      '.pz-vip',
      '.pz-doc',
      '.pz-info-box',
      '.pz-tip-box',
      '.pz-danger-box',
      '.pz-fact',
      '.pz-pc-box',
      '.pz-author-box',
      '.pz-table-wrap'
    ];

    var nodes = document.querySelectorAll(selectors.join(','));
    if (!nodes.length) return;

    function markRevealed(el) {
      if (el.classList.contains('pz-revealed')) return;
      el.classList.add('pz-revealed');
      // Release stagger transition so hover 3D tilt reacts immediately
      var delayStr = el.style.getPropertyValue('--pz-delay') || '0ms';
      var delayMs = parseInt(delayStr, 10) || 0;
      window.setTimeout(function () {
        el.classList.add('pz-reveal-done');
      }, delayMs + 760);
    }

    var gridCounters = new WeakMap();
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      el.classList.add('pz-reveal-init');

      if (el.matches('.pz-card, .pz-related-card, .pz-fact')) {
        el.classList.add('pz-reveal-tilt');
        var parent = el.parentNode;
        var idx = gridCounters.get(parent) || 0;
        gridCounters.set(parent, idx + 1);
        el.style.setProperty('--pz-delay', ((idx % 6) * 65) + 'ms');
      } else if (el.matches('.pz-info-box, .pz-tip-box')) {
        el.classList.add('pz-reveal-from-left');
      }
    }

    if (!('IntersectionObserver' in window) || reducedMotion) {
      for (var k = 0; k < nodes.length; k++) markRevealed(nodes[k]);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (entry.isIntersecting) {
          markRevealed(entry.target);
          io.unobserve(entry.target);
        }
      }
    }, {
      rootMargin: '0px 0px -36px 0px',
      threshold: 0.06
    });

    for (var m = 0; m < nodes.length; m++) {
      var rect = nodes[m].getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05 && rect.bottom > -20) {
        markRevealed(nodes[m]);
      } else {
        io.observe(nodes[m]);
      }
    }

    // Safety net for search/filter on no-wifi-games.html so shown cards never stay hidden
    var gameGrid = document.getElementById('gameGrid');
    if (gameGrid && 'MutationObserver' in window) {
      var mo = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var target = mutations[i].target;
          if (target.classList && target.classList.contains('pz-card') && target.style.display !== 'none') {
            markRevealed(target);
          }
        }
      });
      mo.observe(gameGrid, { attributes: true, attributeFilter: ['style'], subtree: true });
    }
  }

  /* 6. Interactive 3D Holographic Card Tilt + Spotlight Sheen */
  function initCardTilt() {
    if (!isFinePointer || reducedMotion) return;
    var cards = document.querySelectorAll('.pz-card, .pz-related-card');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener('pointerenter', function () {
          card.classList.add('pz-tilting');
        });
        card.addEventListener('pointermove', function (e) {
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          var px = x / rect.width;
          var py = y / rect.height;
          var rx = (0.5 - py) * 11;
          var ry = (px - 0.5) * 13;
          card.style.setProperty('--mx', x.toFixed(1) + 'px');
          card.style.setProperty('--my', y.toFixed(1) + 'px');
          card.style.transform =
            'perspective(900px) translateY(-6px) scale(1.02) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
        });
        card.addEventListener('pointerleave', function () {
          card.classList.remove('pz-tilting');
          card.style.transform = '';
        });
      })(cards[i]);
    }
  }

  /* 7. Magnetic Hover Feel + Press Ripple + Neon Burst on Buttons */
  function initButtons() {
    var selector = '.pz-btn, .pz-btn-danger, .pz-filter-btn, .pz-cta-nav';
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest(selector) : null;
      if (!btn || reducedMotion) return;

      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height) * 2.2;
      var ripple = document.createElement('span');
      ripple.className = 'pz-ripple';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left) + 'px';
      ripple.style.top = (e.clientY - rect.top) + 'px';
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', function () {
        if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
      });

      spawnBurst(e.clientX, e.clientY, 10, 62);
    });

    if (!isFinePointer || reducedMotion) return;
    var magnetic = document.querySelectorAll('.pz-btn, .pz-cta-nav');
    for (var i = 0; i < magnetic.length; i++) {
      (function (el) {
        el.addEventListener('pointermove', function (e) {
          var rect = el.getBoundingClientRect();
          var dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
          var dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
          el.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + (dy - 3).toFixed(1) + 'px, 0) scale(1.03)';
        });
        el.addEventListener('pointerleave', function () {
          el.style.transform = '';
        });
      })(magnetic[i]);
    }
  }

  /* 8. Subtle Neon Cursor Sparkle Trail (Desktop Fine Pointer Only) */
  function initCursorTrail() {
    if (!isFinePointer || reducedMotion) return;
    var last = 0;
    document.addEventListener('pointermove', function (e) {
      var now = performance.now();
      if (now - last < 58) return;
      last = now;

      var spark = document.createElement('span');
      spark.className = 'pz-cursor-spark';
      var color = Math.random() > 0.45 ? '#00F0FF' : '#FFD700';
      var size = rand(3.5, 6);
      spark.style.left = e.clientX + 'px';
      spark.style.top = e.clientY + 'px';
      spark.style.width = size + 'px';
      spark.style.height = size + 'px';
      spark.style.background = color;
      spark.style.color = color;
      spark.addEventListener('animationend', function () {
        if (spark.parentNode) spark.parentNode.removeChild(spark);
      });
      document.body.appendChild(spark);
    }, { passive: true });
  }

  function boot() {
    injectChrome();
    initHeroPortal();
    initCanvas();
    initScrollReveals();
    initCardTilt();
    initButtons();
    initCursorTrail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
