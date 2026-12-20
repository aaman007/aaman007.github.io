/* Layers that several backdrops reuse. */
((J) => {
  'use strict';

  const { rng } = J.maths;
  const { g, poly, fill, box, line, puff } = J.pen;

  // sx(wx, p): screen x of something centred on world x `wx` at depth p.
  const farWall = (S, top, color, dark, p) => {
    box(S.l, top, S.w, 620, color);
    const gap = 190, off = -((S.x * p) % gap);
    g.globalAlpha *= 0.55;
    for (let r = 0; r < 8; r++) line(S.l, top + 40 + r * 48, S.l + S.w, top + 40 + r * 48, 2, dark);
    g.globalAlpha /= 0.55;
    for (let x = S.l + off - gap; x < S.l + S.w + gap; x += gap) box(x, top + 10, 34, 620, dark);
    box(S.l, top - 12, S.w, 26, dark);
    for (let x = S.l + off - gap; x < S.l + S.w + gap; x += 38) box(x, top - 24, 20, 14, dark);
  };

  const roofs = (S, base, p, seed, color, lit, hMax = 150) => {
    const step = 92, first = Math.floor((S.x * p + S.l - S.f) / step) - 2, count = Math.ceil(S.w / step) + 4;
    for (let i = first; i < first + count; i++) {
      const r = rng(seed + i * 17 + 5000), x = S.f + i * step - S.x * p;
      const w = 80 + r() * 50, h = 60 + r() * hMax, peak = 34 + r() * 46, tower = r() > 0.8;
      if (tower) poly([x + 14, base, x + 14, base - h - 90, x + 32, base - h - 190, x + 50, base - h - 90, x + 50, base]);
      else poly([x, base, x, base - h, x + w * 0.3, base - h - peak, x + w * 0.7, base - h - peak, x + w, base - h, x + w, base]);
      fill(color);
      if (lit) for (let k = 0; k < 3; k++) if (r() > 0.4) box(x + 16 + k * 22, base - h + 18 + r() * 30, 8, 12, lit);
    }
  };

  const hills = (S, base, amp, p, seed, color) => {
    g.beginPath(); g.moveTo(S.l, 900);
    for (let x = S.l; x <= S.l + S.w + 20; x += 20) {
      const k = (x - S.f + S.x * p + seed) / 100;
      g.lineTo(x, base - amp * (0.5 + 0.3 * Math.sin(k * 0.55) + 0.2 * Math.sin(k * 1.27 + 1) + 0.08 * Math.sin(k * 3.1)));
    }
    g.lineTo(S.l + S.w + 20, 900); g.closePath(); fill(color);
  };

  const clouds = (S, y, n, p, seed, color, a, t) => {
    const r = rng(seed), span = S.w + 700;
    for (let i = 0; i < n; i++) {
      const bx = r() * span, by = y + (r() - 0.5) * 150, k = 0.6 + r() * 0.9;
      const x = S.l - 350 + ((((bx - S.x * p - t * 4) % span) + span) % span);
      for (let j = 0; j < 7; j++) puff(x + (j - 3) * 52 * k, by - Math.sin((j / 6) * Math.PI) * 32 * k + r() * 14, (58 + r() * 46) * k, color, a);
    }
  };

  // Distant titans: only about in Play mode, fading in and out with it.
  const lurking = (S, paint) => {
    if (S.threat <= 0) return;
    g.save(); g.globalAlpha *= J.maths.smooth(S.threat); paint(); g.restore();
  };

  J.layers = { farWall, roofs, hills, clouds, lurking };
})(window.Journey ??= {});
