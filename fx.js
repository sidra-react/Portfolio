// Shared motion effects for the About and Projects pages (styles in fx.css)
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Ticker: duplicate the items so the loop is seamless
  document.querySelectorAll('.marquee-track').forEach(function (track) {
    track.innerHTML += track.innerHTML;
  });

  // Stagger index for chips and buttons inside each project
  document.querySelectorAll('.tech, .links').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (el, i) {
      el.style.setProperty('--i', i);
    });
  });

  if (reduce) return;

  // ---------- Page fade-out when moving between pages ----------
  document.querySelectorAll('a[href]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (a.target === '_blank' || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href) || /\.pdf$/i.test(href)) return;
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      document.body.classList.add('page-leave');
      setTimeout(function () { window.location.href = href; }, 280);
    });
  });
  window.addEventListener('pageshow', function () {
    document.body.classList.remove('page-leave');
  });

  // ---------- Particle network in the background ----------
  var bg = document.querySelector('.bg');
  var pointer = { x: -9999, y: -9999 };
  if (bg) {
    var canvas = document.createElement('canvas');
    canvas.className = 'fx-particles';
    bg.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var W, H, dpr, dots = [];
    var LINK = 140;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.max(24, Math.min(80, Math.round(W * H / 16000)));
      while (dots.length < want) {
        dots.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 1.8 + 0.8
        });
      }
      dots.length = want;
    }
    resize();
    window.addEventListener('resize', resize);

    var running = true;
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(frame);
    });

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      // particles drift up a little as the page scrolls
      var shift = (window.scrollY * 0.12) % H;
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < dots.length; i++) {
        a = dots[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0) a.x += W; else if (a.x > W) a.x -= W;
        if (a.y < 0) a.y += H; else if (a.y > H) a.y -= H;
        a.sy = a.y - shift;
        if (a.sy < 0) a.sy += H;
      }
      for (i = 0; i < dots.length; i++) {
        a = dots[i];
        for (j = i + 1; j < dots.length; j++) {
          b = dots[j];
          dx = a.x - b.x;
          dy = a.sy - b.sy;
          d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            ctx.strokeStyle = 'rgba(134,239,172,' + (0.28 * (1 - Math.sqrt(d) / LINK)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.sy);
            ctx.lineTo(b.x, b.sy);
            ctx.stroke();
          }
        }
        // lines reach out to the mouse
        dx = a.x - pointer.x;
        dy = a.sy - pointer.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < 190) {
          ctx.strokeStyle = 'rgba(220,255,232,' + (0.55 * (1 - d / 190)) + ')';
          ctx.beginPath();
          ctx.moveTo(a.x, a.sy);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
          a.x += dx / d * 0.35;
          a.y += dy / d * 0.35;
        }
        ctx.fillStyle = 'rgba(190,255,214,0.75)';
        ctx.beginPath();
        ctx.arc(a.x, a.sy, a.r, 0, 6.2832);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ---------- Glow that trails the mouse ----------
  if (fine) {
    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    var gx = 0, gy = 0, started = false;
    window.addEventListener('pointermove', function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!started) {
        started = true;
        gx = pointer.x;
        gy = pointer.y;
        glow.classList.add('on');
        requestAnimationFrame(follow);
      }
    }, { passive: true });
    document.addEventListener('pointerleave', function () {
      pointer.x = pointer.y = -9999;
    });
    function follow() {
      if (pointer.x > -9000) {
        gx += (pointer.x - gx) * 0.12;
        gy += (pointer.y - gy) * 0.12;
        glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
      }
      requestAnimationFrame(follow);
    }

    // Buttons lean towards the mouse
    document.querySelectorAll('.btn, .filter').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.25 + 'px,' + y * 0.35 + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = '';
      });
    });

    // Small cards tilt in 3D
    document.querySelectorAll('.ai-grid .card, .why-grid .card, .course-list .card, .contact-grid .card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(800px) rotateY(' + x * 9 + 'deg) rotateX(' + -y * 9 + 'deg) translateY(-6px)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  // ---------- Click ripple ----------
  window.addEventListener('pointerdown', function (e) {
    var r = document.createElement('span');
    r.className = 'ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    setTimeout(function () { r.remove(); }, 650);
  }, { passive: true });

  // ---------- Headings decode themselves when they scroll into view ----------
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]#$%&*';
  function scramble(el) {
    if (el._scrambling) return;
    el._scrambling = true;
    var nodes = [];
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (n.parentNode.classList && n.parentNode.classList.contains('num')) continue;
      if (n.nodeValue.trim()) nodes.push({ node: n, text: n.nodeValue });
    }
    var start = performance.now();
    var DURATION = 900;
    el.classList.add('scrambling');
    (function tick(now) {
      var p = Math.min(1, (now - start) / DURATION);
      nodes.forEach(function (item) {
        var done = Math.floor(item.text.length * p);
        var out = item.text.slice(0, done);
        for (var k = done; k < item.text.length; k++) {
          var ch = item.text.charAt(k);
          out += ch === ' ' ? ' ' : GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        }
        item.node.nodeValue = out;
      });
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        el.classList.remove('scrambling');
        el._scrambling = false;
      }
    })(start);
  }

  if ('IntersectionObserver' in window) {
    var titles = document.querySelectorAll('.section-title, .project-title, .card h3');
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) scramble(e.target);
      });
    }, { threshold: 0.6 });
    titles.forEach(function (t) {
      t.setAttribute('aria-label', t.textContent.replace(/^\d+/, '').trim());
      seen.observe(t);
    });
  }

  // ---------- Filter counts tick up ----------
  document.querySelectorAll('.filter .count').forEach(function (el) {
    var target = parseInt(el.textContent, 10) || 0;
    var t0 = performance.now() + 1200;
    el.textContent = '0';
    (function tick(now) {
      var p = Math.max(0, Math.min(1, (now - t0) / 900));
      el.textContent = Math.round(target * p);
      if (p < 1) requestAnimationFrame(tick);
    })(performance.now());
  });
})();
