/* The scout on the track: pose, cables, gas and speed lines. */
((J) => {
  'use strict';

  const { clamp, lerp, smooth, rng } = J.maths;
  const { g, ink, line, oval, puff } = J.pen;
  const { figure } = J.people;
  const { ANCHORS } = J.track;
  const { dip } = J.sea;

  // Off the track: the nearest thing ahead to hook, above you.
  const hookFor = (x, y, d) => ANCHORS.filter((a) => (a[0] - x) * d > 60 && (a[0] - x) * d < 700 && a[1] < y - 60).sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0];

  const rope = { key: null, at: 0 };
  const scout = (S, t) => {
    // off: how far from the track you still are, flying back to it after a fight
    const off = S.off, far = off ? Math.hypot(off.x, off.y) : 0, blend = off ? smooth(off.age / 0.35) : 1;
    const X = S.x + (off ? off.x : 0), vx = S.v + (off ? off.vx : 0), vy = S.track.slope * S.v + (off ? off.vy : 0);
    const T = S.track, d = S.dir, speed = clamp((off ? Math.hypot(vx, vy) : Math.abs(vx)) / 620);
    const slope = off ? clamp(vy / Math.max(120, Math.abs(vx)), -1.5, 1.5) * d : T.slope;
    const air = lerp(off ? off.air : 0, Math.max(T.mode === 'swing' ? 1 - T.stand : 0, smooth((far - 25) / 70)), blend);
    const bob = T.mode === 'boat' ? Math.sin(t * 1.3) * 4 : 0;
    const running = air < 0.3 && T.mode !== 'boat' ? clamp(Math.abs(vx) / 160) : 0;
    const phase = X * 0.052;
    const flying = air * (0.22 + speed * 0.85 + clamp(slope * d, -0.7, 0.7) * 0.45) + running * 0.16 + air * (1 - speed) * Math.sin(t * 1.5) * 0.08;
    const rot = lerp(off ? off.rot : 0, flying, blend);
    const Y = T.y + bob + (off ? off.y : 0), hip = 46;
    const anchor = far > 40 ? hookFor(X, Y, d) : T.anchor;

    // Cables. Always hooked to something while in the air; only the shot itself is timed.
    if (air > 0.12 && anchor) {
      const key = anchor[0];
      if (rope.key !== key) { rope.key = key; rope.at = t; }
      const reach = S.calm ? 1 : smooth((t - rope.at) / 0.16);
      const hx = X, hy = Y - hip - 6;
      for (const [ox, oy, side] of [[0, 0, 9], [key === 7664 ? 0 : 8, 46, -7]]) {
        const ax = anchor[0] + ox, ay = anchor[1] + oy, ex = lerp(hx, ax, reach), ey = lerp(hy, ay, reach);
        for (const [lw, c] of [[4.5, 'rgba(15,15,15,.55)'], [1.8, '#eef0ea']]) { g.beginPath(); g.moveTo(hx + side, hy); g.quadraticCurveTo((hx + ex) / 2, (hy + ey) / 2 + (1 - speed) * 10, ex, ey); ink(lw, c); }
        if (reach > 0.97) { oval(ax, ay, 5, 5, '#d7dad4'); ink(3); }
      }
      // gas
      if (speed > 0.15) for (let i = 0; i < 12; i++) { const p = (i / 12 + t * 1.7) % 1; puff(X - d * (16 + p * 130 * speed), Y - hip + 8 + slope * -d * p * 90 + Math.sin(i * 5) * 5, 8 + p * 24, '#ffffff', 0.42 * (1 - p) * speed * air); }
    } else rope.key = null;

    dip(X, Y, t, () => figure({ X, Y, d, rot, running, phase, air, speed, t, boat: T.mode === 'boat', blade: true, cloak: true, hood: true }));
  };

  const speedLines = (S, t) => {
    const a = clamp((Math.abs(S.v) - 430) / 500) * 0.5; if (a < 0.02) return;
    const tick = Math.floor(t * 22), r = rng(tick + 3);
    for (let i = 0; i < 15; i++) { const y = r() < 0.5 ? r() * 250 : 600 + r() * 300, x = S.l + r() * S.w, w = 120 + r() * 360; line(x, y, x + w, y - S.track.slope * 12, 1.5 + r() * 2.5, `rgba(255,255,250,${a * (0.3 + r() * 0.6)})`); }
  };

  J.scout = { scout, speedLines };
})(window.Journey ??= {});
