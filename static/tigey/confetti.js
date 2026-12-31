/* Tigey Meeowy — Lightweight Canvas Confetti Shower Overlay
 * Capped DPR <= 2, <= 48 pieces, pointer-events: none, cleanly stops rAF,
 * and falls back to gentle static sparkle/rainbow glow burst under Reduced Motion.
 */
(function (root) {
  'use strict';

  var COLORS = ['#FF595E', '#FF924C', '#FFCA3A', '#52B788', '#3B95F0', '#9B5DE5', '#FF75A0'];
  var MAX_PIECES = 48;

  var canvas = null;
  var ctx = null;
  var reducedEl = null;
  var rafId = null;
  var pieces = [];
  var running = false;
  var startTime = 0;
  var reducedTimer = null;

  function init(canvasEl, reducedBurstEl) {
    canvas = canvasEl;
    reducedEl = reducedBurstEl;
    if (canvas && canvas.getContext) {
      ctx = canvas.getContext('2d');
    }
    resize();
  }

  function resize() {
    if (!canvas) return;
    var dpr = Math.min(root.devicePixelRatio || 1, 2);
    var w = root.innerWidth || 800;
    var h = root.innerHeight || 600;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function stop() {
    running = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (reducedTimer !== null) {
      clearTimeout(reducedTimer);
      reducedTimer = null;
    }
    pieces = [];
    if (ctx && canvas) {
      ctx.clearRect(0, 0, root.innerWidth || canvas.width, root.innerHeight || canvas.height);
    }
    if (reducedEl) {
      reducedEl.className = 'reduced-burst hidden';
    }
  }

  function burst(reducedMotion) {
    stop();

    if (reducedMotion) {
      if (reducedEl) {
        if (root.TigeyArt && !reducedEl.innerHTML) {
          reducedEl.innerHTML = root.TigeyArt.getIconSvg('reduced_burst');
        }
        reducedEl.className = 'reduced-burst';
        reducedTimer = setTimeout(function () {
          if (reducedEl) reducedEl.className = 'reduced-burst hidden';
          reducedTimer = null;
        }, 2400);
      }
      return;
    }

    if (!canvas || !ctx) return;
    resize();

    var w = root.innerWidth || 800;
    pieces = [];
    for (var i = 0; i < MAX_PIECES; i++) {
      var isRibbon = (i % 3 === 0);
      pieces.push({
        x: Math.random() * w,
        y: -20 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 2.3 + Math.random() * 2.8,
        w: isRibbon ? (7 + Math.random() * 5) : (9 + Math.random() * 6),
        h: isRibbon ? (16 + Math.random() * 8) : (6 + Math.random() * 5),
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.14,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.05 + Math.random() * 0.06,
        color: COLORS[i % COLORS.length]
      });
    }

    running = true;
    startTime = Date.now();
    tick();
  }

  function tick() {
    if (!running || !ctx || !canvas) return;
    var w = root.innerWidth || 800;
    var h = root.innerHeight || 600;
    var elapsed = Date.now() - startTime;

    ctx.clearRect(0, 0, w, h);

    var stillVisible = 0;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i];
      p.wobblePhase += p.wobbleSpeed;
      p.x += p.vx + Math.sin(p.wobblePhase) * 1.1;
      p.y += p.vy;
      p.angle += p.spin;

      if (p.y < h + 30) {
        stillVisible++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        var flipScale = Math.cos(p.wobblePhase * 1.4);
        ctx.scale(1, flipScale === 0 ? 0.1 : flipScale);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    if (stillVisible > 0 && elapsed < 5200) {
      rafId = requestAnimationFrame(tick);
    } else {
      stop();
    }
  }

  function isActive() {
    return running;
  }

  root.TigeyConfetti = {
    init: init,
    resize: resize,
    burst: burst,
    stop: stop,
    isActive: isActive
  };
})(typeof window !== 'undefined' ? window : this);
