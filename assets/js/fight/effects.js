/* Dust, steam, lightning and sparks. Each is drawn from an event and its age. */
((J) => {
  'use strict';

  const { TAU, smooth, rng } = J.maths;
  const { g, INK, ink, fill, line, poly, puff } = J.pen;

  // A spray of puffs thrown out from a point.
  const burst = (x, y, age, { n, spread, rise, size, color, life, seed = 1 }) => {
    const r = rng(seed + Math.round(x)), a = age / life; if (a >= 1) return;
    for (let i = 0; i < n; i++) {
      const dx = (r() - 0.5) * 2, up = r(), out = 1 - Math.pow(1 - a, 2.4);
      puff(x + dx * spread * out, y - up * rise * out, size * (0.5 + r() * 0.6) * (0.5 + out), color, 0.75 * (1 - a) * smooth(a * 14));
    }
  };

  const shards = (x, y, age, color, n = 12) => {
    const r = rng(Math.round(x) + 9); if (age > 1) return;
    for (let i = 0; i < n; i++) {
      const vx = (r() - 0.5) * 900, vy = -150 - r() * 480, px = x + vx * age, py = y + vy * age + 900 * age * age, s = 5 + r() * 11, a = age * 9 * (r() - 0.5);
      g.save(); g.globalAlpha *= 1 - smooth((age - 0.5) * 2); g.translate(px, py); g.rotate(a * 3); poly([-s, -s * 0.6, s * 0.8, -s * 0.8, s, s * 0.5, -s * 0.4, s]); fill(color); ink(2.5, INK); g.restore();
    }
  };

  const lightning = (x, y, age) => {
    if (age > 0.6) return;
    const r = rng(Math.floor(age * 16) + 3);
    for (const [spread, w] of [[46, 1], [150, 0.45], [150, 0.45]]) {
      const pts = [x + (r() - 0.5) * 260, -20];
      for (let i = 1; i < 9; i++) pts.push(x + (r() - 0.5) * spread * 2 * (1 - i / 10), (y * i) / 9);
      pts.push(x, y);
      for (const [lw, c] of [[34, 'rgba(255,214,90,.28)'], [13, '#ffe07a'], [5, '#fffdf0']]) { g.globalAlpha = 1 - smooth(age / 0.6); poly(pts, false); ink(lw * w, c); }
    }
    g.globalAlpha = 1;
  };

  const DRAW = {
    step: (e, a) => burst(e.x, e.y, a, { n: 9, spread: 95, rise: 34, size: 34, color: '#cdbb98', life: 0.8 }),
    slam: (e, a) => { burst(e.x, e.y, a, { n: 26, spread: 300, rise: 120, size: 66, color: '#d8c8a6', life: 1.4 }); shards(e.x, e.y, a, '#8c7a60', 9); },
    puff: (e, a) => burst(e.x, e.y, a, { n: 6, spread: 45, rise: 18, size: 18, color: '#e5dcc4', life: 0.5 }),
    bolt: (e, a, calm) => {
      if (!calm) lightning(e.x, e.y, a);
      burst(e.x, e.y - 40, a, { n: 34, spread: 300, rise: 520, size: 130, color: '#fff4dc', life: 2.3 });
      puff(e.x, e.y - 200, 620, '#ffd977', 0.9 * (1 - smooth(a / 0.9)));
    },
    splash: (e, a) => burst(e.x, e.y, a, { n: 18, spread: 85, rise: 120, size: 24, color: '#e6fafb', life: 0.8 }),
    surge: (e, a) => burst(e.x, e.y, a, { n: 34, spread: 330, rise: 210, size: 62, color: '#e6fafb', life: 1.4 }),
    roar: (e, a) => { for (let i = 0; i < 3; i++) { const q = a * 1.6 - i * 0.14; if (q > 0 && q < 1) { g.beginPath(); g.arc(e.x, e.y, 60 + q * 330, 0, TAU); ink(9 * (1 - q), `rgba(255,250,232,${0.5 * (1 - q)})`); } } },
    steam: (e, a) => burst(e.x, e.y, a, { n: 30, spread: 330, rise: 200, size: 105, color: '#ffffff', life: 1.3 }),
    cut: (e, a) => {
      if (a < 0.28) { const q = a / 0.28, l = 150 * (0.4 + q), w = 13 * (1 - q); for (const s of [-0.62, 0.5]) line(e.x - Math.cos(s) * l, e.y - Math.sin(s) * l, e.x + Math.cos(s) * l, e.y + Math.sin(s) * l, w, '#ffffff'); }
      burst(e.x, e.y, a, { n: 16, spread: 105, rise: 165, size: 46, color: '#ffffff', life: 1.2 });
    },
    crack: (e, a) => { shards(e.x, e.y, a, '#e6d4a6', 16); burst(e.x, e.y, a, { n: 8, spread: 90, rise: 60, size: 34, color: '#fff3d2', life: 0.6 }); },
    thud: (e, a) => burst(e.x, e.y, a, { n: 8, spread: 80, rise: 60, size: 30, color: '#ffffff', life: 0.5 }),
  };

  const effects = (F, calm) => { for (const e of F.events) DRAW[e.type]?.(e, F.time - e.at, calm); };

  J.effects = { effects };
})(window.Journey ??= {});
