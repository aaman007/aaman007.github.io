/* Giant trees and foliage. */
((J) => {
  'use strict';

  const { TAU, rng } = J.maths;
  const { g, ink, fill, oval } = J.pen;

  const giantTree = (x, w, seed) => {
    const r = rng(seed);
    const path = () => { g.beginPath(); g.moveTo(x - w * 0.44, -20); g.bezierCurveTo(x - w * 0.5, 300, x - w * 0.52, 600, x - w * 0.6, 690); g.quadraticCurveTo(x - w * 0.75, 780, x - w * 1.2, 812); g.lineTo(x + w * 1.2, 812); g.quadraticCurveTo(x + w * 0.75, 780, x + w * 0.6, 690); g.bezierCurveTo(x + w * 0.52, 600, x + w * 0.5, 300, x + w * 0.44, -20); g.closePath(); };
    path(); fill('#6a5238');
    g.save(); path(); g.clip();
    g.beginPath(); g.moveTo(x - w * 1.3, -20); g.lineTo(x - w * 0.12, -20); g.bezierCurveTo(x - w * 0.2, 400, x - w * 0.1, 700, x - w * 0.35, 820); g.lineTo(x - w * 1.3, 820); fill('#49382a');
    for (let i = 0; i < 26; i++) {
      const bx = x + (r() - 0.5) * w, y0 = r() * 760, l = 60 + r() * 200;
      g.beginPath(); g.moveTo(bx, y0); g.quadraticCurveTo(bx + (r() - 0.5) * 22, y0 + l / 2, bx + (r() - 0.5) * 10, y0 + l); ink(2 + r() * 3, r() > 0.75 ? '#8d7450' : '#2a1f16');
    }
    g.restore();
    path(); ink(6);
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = 560 + r() * 190; oval(x + s * w * 0.5, y, 22, 9, '#6f8f4a'); ink(3); }
  };

  const clump = (x, y, c, r) => {
    const n = 22, tw = r() * 6;
    for (let i = 0; i <= n; i++) {
      const a = tw + (i / n) * TAU, q = c * (i % 2 ? 0.8 : 1) * (i === n ? 1 : 0.94 + r() * 0.14);
      if (i) g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86); else g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86);
    }
  };
  const leaves = (x, y, n, seed, c1, c2) => {
    const r = rng(seed), blobs = Array.from({ length: n }, () => [x + (r() - 0.5) * n * 26, y + (r() - 0.5) * 80, 32 + r() * 36]);
    const layer = (f, dx, dy, sd) => { const q = rng(sd); g.beginPath(); for (const [a, b, c] of blobs) clump(a + c * dx, b + c * dy, c * f, q); };
    layer(1.06, 0, 0, seed + 1); ink(8); fill(c1);
    layer(0.66, 0.1, -0.22, seed + 2); fill(c2);
    layer(0.3, 0.28, -0.4, seed + 3); fill('rgba(235,240,150,.28)');
  };

  J.plants = { giantTree, leaves };
})(window.Journey ??= {});
