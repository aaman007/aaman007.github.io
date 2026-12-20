/* The canvas and the drawing helpers every scene shares. */
((J) => {
  'use strict';

  const { TAU, clamp, rng, rgba } = J.maths;

  const g = document.getElementById('world').getContext('2d');
  const INK = '#15120e';

  const poly = (pts, close = true) => {
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    if (close) g.closePath();
  };
  const ink = (w = 4, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const fill = (c) => { g.fillStyle = c; g.fill(); };
  const box = (x, y, w, h, c, o = 0) => { g.beginPath(); g.rect(x, y, w, h); if (c) fill(c); if (o) ink(o); };
  const line = (x1, y1, x2, y2, w, c) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); ink(w, c); };
  const oval = (x, y, rx, ry, c, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); if (c) fill(c); };
  const at = (x, y, fn, sx = 1, sy = sx) => { g.save(); g.translate(x, y); g.scale(sx, sy); fn(); g.restore(); };

  const puffs = {};
  const puff = (x, y, r, color, a) => {
    if (a <= 0.004) return;
    if (!puffs[color]) {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const p = c.getContext('2d');
      const gr = p.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, rgba(color, 0.9)); gr.addColorStop(0.45, rgba(color, 0.5)); gr.addColorStop(1, rgba(color, 0));
      p.fillStyle = gr; p.fillRect(0, 0, 128, 128);
      puffs[color] = c;
    }
    const keep = g.globalAlpha;
    g.globalAlpha = keep * clamp(a);
    g.drawImage(puffs[color], x - r, y - r, r * 2, r * 2);
    g.globalAlpha = keep;
  };

  const birds = (cx, cy, n, spread, t, color, size = 1) => {
    const r = rng(n * 31 + 7);
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * spread + Math.sin(t * 0.3 + i) * 16;
      const y = cy + (r() - 0.5) * spread * 0.35 + Math.sin(t * 0.7 + i * 2) * 8;
      const f = Math.sin(t * (4 + r() * 2) + i) * 6, w = (9 + r() * 7) * size;
      g.beginPath();
      g.moveTo(x - w, y - f);
      g.quadraticCurveTo(x - w * 0.4, y - 5 * size, x, y);
      g.quadraticCurveTo(x + w * 0.4, y - 5 * size, x + w, y - f);
      ink(2.4 * size, color);
    }
  };

  // My own crest: a shield with a peaked A.
  const crest = (s, c1, c2) => {
    g.save(); g.scale(s, s);
    g.beginPath(); g.moveTo(-30, -36); g.lineTo(30, -36); g.lineTo(30, 0); g.quadraticCurveTo(28, 28, 0, 42); g.quadraticCurveTo(-28, 28, -30, 0); g.closePath();
    fill(c1); ink(5, c2);
    poly([-20, 14, 0, -26, 20, 14, 10, 14, 0, -7, -10, 14]); fill(c2);
    poly([-8, 14, 0, 0, 8, 14, 0, 28]); fill(c2);
    g.restore();
  };

  const steam = (cx, cy, w, h, n, t, color, a) => {
    const r = rng(n * 13);
    for (let i = 0; i < n; i++) {
      const p = (t * (0.05 + r() * 0.05) + r()) % 1;
      puff(cx + (r() - 0.5) * w + Math.sin(p * 5 + i) * 24, cy - p * h, 50 + p * 120, color, a * Math.sin(p * Math.PI));
    }
  };

  J.pen = { g, INK, poly, ink, fill, box, line, oval, at, puff, steam, birds, crest };
})(window.Journey ??= {});
