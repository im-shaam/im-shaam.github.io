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
   PLAYZO ULTRA-SMOOTH 60-120FPS GAMING FX ENGINE
   Zero shadowBlur, pre-rendered glow sprites, zero DOM spark churn, GPU only
   ========================================================================== */
(function () {
  if (window.__pzFxLoaded) return;
  window.__pzFxLoaded = true;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var isMobile = window.innerWidth <= 768;

  var PALETTE = ['#00F0FF', '#FFD700', '#A855F7', '#10B981', '#FFFFFF'];

  // Shared canvas FX queue (burst sparks, shockwave rings, cursor trail)
  var fxSparks = [];
  var fxRings = [];
  var MAX_SPARKS = isMobile ? 40 : 90;
  var MAX_RINGS = 8;

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function spawnBurst(x, y, count, speed) {
    if (reducedMotion) return;
    count = count || 10;
    speed = speed || 3.6;
    for (var i = 0; i < count; i++) {
      if (fxSparks.length >= MAX_SPARKS) fxSparks.shift();
      var angle = (Math.PI * 2 * i) / count + rand(-0.25, 0.25);
      var spd = rand(speed * 0.45, speed);
      fxSparks.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 1,
        decay: rand(0.028, 0.048),
        size: rand(2.2, 4.2),
        colorIdx: Math.floor(Math.random() * PALETTE.length)
      });
    }
    if (fxRings.length >= MAX_RINGS) fxRings.shift();
    fxRings.push({
      x: x,
      y: y,
      r: 8,
      maxR: 72,
      life: 0.78,
      color: Math.random() > 0.4 ? '0,240,255' : '255,215,0'
    });
  }

  /* 1. Inject Lightweight Backdrop, GPU Scroll Progress Bar & Warp-to-Top HUD */
  function injectChrome() {
    if (reducedMotion) return;

    if (!document.querySelector('.pz-fx-backdrop')) {
      var backdrop = document.createElement('div');
      backdrop.className = 'pz-fx-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.innerHTML =
        '<div class="pz-fx-aurora pz-fx-aurora-1"></div>' +
        '<div class="pz-fx-aurora pz-fx-aurora-2"></div>' +
        '<canvas id="pz-fx-canvas"></canvas>' +
        '<div class="pz-fx-grid-floor"></div>' +
        '<div class="pz-fx-scanlines"></div>';
      document.body.insertBefore(backdrop, document.body.firstChild);
    }

    var progressBar = document.querySelector('.pz-scroll-progress');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'pz-scroll-progress';
      progressBar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(progressBar);
    }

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

      warpBtn.addEventListener('click', function () {
        var r = warpBtn.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 12, 4.2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    var fillCircle = warpBtn.querySelector('.pz-warp-fill');
    var circumference = 2 * Math.PI * 22;
    if (fillCircle) {
      fillCircle.style.strokeDasharray = circumference;
      fillCircle.style.strokeDashoffset = circumference;
    }

    var nav = document.querySelector('.pz-nav');
    var scrollTicking = false;
    var navScrolled = false;
    var warpVisible = false;

    function updateScrollUI() {
      scrollTicking = false;
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      var docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(1, Math.max(0, scrollTop / docHeight));

      if (progressBar) {
        progressBar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
      }
      if (fillCircle) {
        fillCircle.style.strokeDashoffset = (circumference * (1 - pct)).toFixed(1);
      }
      var shouldShowWarp = scrollTop > 320;
      if (shouldShowWarp !== warpVisible && warpBtn) {
        warpVisible = shouldShowWarp;
        warpBtn.classList.toggle('visible', warpVisible);
      }
      var shouldScrollNav = scrollTop > 28;
      if (shouldScrollNav !== navScrolled && nav) {
        navScrolled = shouldScrollNav;
        nav.classList.toggle('pz-nav-scrolled', navScrolled);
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

  /* 2. Ultra-Fast Pre-Rendered Sprite Canvas (ZERO shadowBlur!) */
  function initCanvas() {
    if (reducedMotion) return;
    var canvas = document.getElementById('pz-fx-canvas');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d', { alpha: true });
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    var count = isMobile ? 22 : 38;
    var connectDist = isMobile ? 88 : 118;
    var connectDistSq = connectDist * connectDist;
    var mouse = { x: -9999, y: -9999, active: false };
    var lastTrail = 0;
    var rafId = null;
    var resizeTimer = null;

    // Pre-render soft glowing orb sprites once (hardware-blitted in nanoseconds!)
    var sprites = PALETTE.map(function (hex) {
      var off = document.createElement('canvas');
      off.width = 24;
      off.height = 24;
      var octx = off.getContext('2d');
      var grad = octx.createRadialGradient(12, 12, 0.5, 12, 12, 11);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, hex);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, 24, 24);
      return off;
    });

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var particles = [];
    resize();
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: rand(-0.36, 0.36),
        vy: rand(-0.46, -0.12),
        size: rand(11, 20),
        colorIdx: i % PALETTE.length,
        alpha: rand(0.45, 0.92),
        phase: rand(0, Math.PI * 2),
        phaseSpeed: rand(0.018, 0.04)
      });
    }

    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    }, { passive: true });

    if (isFinePointer) {
      window.addEventListener('pointermove', function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;

        var now = performance.now();
        if (now - lastTrail > 42 && fxSparks.length < MAX_SPARKS) {
          lastTrail = now;
          fxSparks.push({
            x: e.clientX,
            y: e.clientY,
            vx: rand(-0.45, 0.45),
            vy: rand(-0.9, -0.25),
            life: 0.85,
            decay: 0.045,
            size: rand(2, 3.4),
            colorIdx: Math.random() > 0.45 ? 0 : 1
          });
        }
      }, { passive: true });

      document.addEventListener('pointerleave', function () {
        mouse.active = false;
      }, { passive: true });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Update & draw ambient constellation lines in one batched path
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.14)';
      ctx.beginPath();
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.phase += p.phaseSpeed;
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -16) { p.y = height + 14; p.x = Math.random() * width; }
        if (p.x < -16) p.x = width + 14;
        if (p.x > width + 16) p.x = -14;

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          if (dx * dx + dy * dy < connectDistSq) {
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
          }
        }
      }
      ctx.stroke();

      // Mouse energy lines (batched)
      if (mouse.active) {
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.28)';
        ctx.beginPath();
        for (var m = 0; m < particles.length; m++) {
          var mp = particles[m];
          var mdx = mp.x - mouse.x;
          var mdy = mp.y - mouse.y;
          if (mdx * mdx + mdy * mdy < 145 * 145) {
            ctx.moveTo(mp.x, mp.y);
            ctx.lineTo(mouse.x, mouse.y);
          }
        }
        ctx.stroke();
      }

      // Draw pre-rendered glow orbs
      for (var k = 0; k < particles.length; k++) {
        var pt = particles[k];
        ctx.globalAlpha = pt.alpha * (0.72 + 0.28 * Math.sin(pt.phase));
        var hs = pt.size * 0.5;
        ctx.drawImage(sprites[pt.colorIdx], pt.x - hs, pt.y - hs, pt.size, pt.size);
      }

      // Draw click shockwave rings
      if (fxRings.length) {
        ctx.lineWidth = 2;
        for (var r = fxRings.length - 1; r >= 0; r--) {
          var ring = fxRings[r];
          ring.r += (ring.maxR - ring.r) * 0.14;
          ring.life -= 0.032;
          if (ring.life <= 0) {
            fxRings.splice(r, 1);
            continue;
          }
          ctx.globalAlpha = ring.life;
          ctx.strokeStyle = 'rgba(' + ring.color + ', 1)';
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw burst & cursor sparks (pre-rendered sprite blit!)
      if (fxSparks.length) {
        for (var s = fxSparks.length - 1; s >= 0; s--) {
          var sp = fxSparks[s];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.96;
          sp.vy *= 0.96;
          sp.life -= sp.decay;
          if (sp.life <= 0) {
            fxSparks.splice(s, 1);
            continue;
          }
          ctx.globalAlpha = sp.life;
          var ss = sp.size * 4.2;
          ctx.drawImage(sprites[sp.colorIdx], sp.x - ss * 0.5, sp.y - ss * 0.5, ss, ss);
        }
      }

      ctx.globalAlpha = 1;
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

  /* 3. Hero Logo 3D Orbital Portal + Opening Spark Burst */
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

    if (!reducedMotion) {
      window.setTimeout(function () {
        var r = portal.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 16, 4.6);
        }
      }, 360);
    }
  }

  /* 4. Lightweight Scroll-Reveal Choreography */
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
      '.pz-author-box'
    ];

    var nodes = document.querySelectorAll(selectors.join(','));
    if (!nodes.length) return;

    function markRevealed(el) {
      if (el.classList.contains('pz-revealed')) return;
      el.classList.add('pz-revealed');
      var delayMs = parseInt(el.style.getPropertyValue('--pz-delay') || '0', 10) || 0;
      window.setTimeout(function () {
        el.classList.add('pz-reveal-done');
      }, delayMs + 580);
    }

    var gridCounters = new WeakMap();
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      el.classList.add('pz-reveal-init');

      if (el.matches('.pz-card, .pz-related-card, .pz-fact')) {
        var parent = el.parentNode;
        var idx = gridCounters.get(parent) || 0;
        gridCounters.set(parent, idx + 1);
        el.style.setProperty('--pz-delay', ((idx % 4) * 55) + 'ms');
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
        if (entries[i].isIntersecting) {
          markRevealed(entries[i].target);
          io.unobserve(entries[i].target);
        }
      }
    }, {
      rootMargin: '0px 0px -24px 0px',
      threshold: 0.04
    });

    for (var m = 0; m < nodes.length; m++) {
      var rect = nodes[m].getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.08 && rect.bottom > -20) {
        markRevealed(nodes[m]);
      } else {
        io.observe(nodes[m]);
      }
    }

    // Ensure filtered/searched cards on no-wifi-games.html show immediately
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

  /* 5. rAF-Throttled 3D Card Tilt + Spotlight Sheen (Desktop Fine Pointer) */
  function initCardTilt() {
    if (!isFinePointer || reducedMotion) return;
    var cards = document.querySelectorAll('.pz-card, .pz-related-card');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        var ticking = false;
        var lastEvent = null;

        card.addEventListener('pointerenter', function () {
          card.classList.add('pz-tilting');
        });
        card.addEventListener('pointermove', function (e) {
          lastEvent = e;
          if (ticking) return;
          ticking = true;
          window.requestAnimationFrame(function () {
            ticking = false;
            if (!lastEvent || !card.classList.contains('pz-tilting')) return;
            var rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var x = lastEvent.clientX - rect.left;
            var y = lastEvent.clientY - rect.top;
            var rx = (0.5 - y / rect.height) * 9;
            var ry = (x / rect.width - 0.5) * 10;
            card.style.setProperty('--mx', x.toFixed(0) + 'px');
            card.style.setProperty('--my', y.toFixed(0) + 'px');
            card.style.transform =
              'perspective(800px) translate3d(0, -5px, 0) rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)';
          });
        }, { passive: true });
        card.addEventListener('pointerleave', function () {
          card.classList.remove('pz-tilting');
          lastEvent = null;
          card.style.transform = '';
        });
      })(cards[i]);
    }
  }

  /* 6. Canvas Burst & Shockwave on Button Clicks (Zero DOM Churn!) */
  function initButtons() {
    var selector = '.pz-btn, .pz-btn-danger, .pz-filter-btn, .pz-cta-nav';
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest(selector) : null;
      if (!btn || reducedMotion) return;
      spawnBurst(e.clientX, e.clientY, 10, 3.6);
    }, { passive: true });
  }

  function boot() {
    injectChrome();
    initHeroPortal();
    initCanvas();
    initScrollReveals();
    initCardTilt();
    initButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
