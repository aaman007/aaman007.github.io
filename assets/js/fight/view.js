/* Draws a fight: the titans in the scene, and the scout over it. */
((J) => {
  'use strict';

  const { TAU, clamp, lerp, smooth, rng } = J.maths;
  const { g, INK, poly, ink, fill, line, oval, puff, steam } = J.pen;
  const { figure } = J.people;
  const { pose } = J.body;
  const { draw, shadow } = J.rig;
  const { effects } = J.effects;
  const { slopeAt } = J.titanMind;
  const { dip, swell, NEAR } = J.sea;

  const boulder = (x, y, spin) => {
    const r = rng(12), pts = [];
    for (let i = 0; i < 9; i++) { const a = spin + (i / 9) * TAU, q = 30 + r() * 13; pts.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    poly(pts); fill('#8f8371'); ink(5); line(x - 12, y - 8, x + 6, y + 3, 3, '#5d5447');
  };

  const body = (F, p, t, rot) => {
    const speed = clamp(Math.hypot(p.vx, p.vy) / 650), lift = p.wet ? swell(p.x, t) : 0, running = p.grounded ? clamp(Math.abs(p.vx) / 180) : 0;
    const person = () => figure({ X: p.x, Y: p.y + 55 + lift, d: p.dir, rot, running, phase: p.run, air: p.grounded ? 0 : p.wet ? 0.45 : 1, speed, t, blade: true, cloak: true, hood: true });
    if (F.sea && !p.held) dip(p.x, p.y + 55 + lift, t, person); else person();
  };

  // In the scene, so buildings and water can cover them.
  const foes = (S, t, atSea) => { for (const F of [S.after, S.fight]) if (F && !!F.sea === atSea) foesOf(F, t); };
  const foesOf = (F, t) => {
    for (const T of [...F.fallen, F.t]) {
      if (!T || (T.age < 0.3 && T.mode === 'bolt')) continue;
      if (!F.sea) shadow(T.x, T.y + 2, (T.drop ? 260 : 130) * T.k, 0.38 * (1 - clamp(T.gone)), slopeAt(T));
      g.save(); g.globalAlpha = 1 - smooth(clamp(T.gone));
      draw(T, F.p.held && T === F.t ? () => body(F, F.p, t, Math.sin(t * 22) * 0.12) : null);
      if (T.rock) { const h = pose(T).arms[T.arm].hand; boulder(h.x, h.y - 16, 0); }
      g.restore();
      if (T.landed) steam(T.x + pose(T).dir * 130, T.y - 30, 420, 420, 18, t, '#ffffff', 0.85 * Math.sin(clamp(T.gone * 0.9 + 0.12) * Math.PI));
      else steam(T.x, T.y - 330 * T.k, 170, 190, T.temper.steams ? 9 : 4, t, '#fff6e4', 0.14 + T.steamed * 0.35);
    }
    for (const r of F.rocks) boulder(r.x, r.y, (F.time - r.at) * 7);
  };

  const weakPoints = (F, t) => {
    const target = J.fight.aim(F);
    for (const s of J.fight.weakSpots(F)) {
      const hot = target && target.part === s.part && target.i === s.i, beat = 0.5 + 0.5 * Math.sin(t * 10);
      if (hot) {
        puff(s.x, s.y, 46 + beat * 12, '#ffb02e', 0.8);
        for (const [w, c] of [[9, INK], [4.5, '#ffe9a8']]) for (let i = 0; i < 4; i++) { const a = t * 1.5 + (i * TAU) / 4; g.beginPath(); g.arc(s.x, s.y, 25 + beat * 3, a, a + 0.95); ink(w, c); }
      } else if (s.part === 'nape') { poly([s.x, s.y - 9, s.x + 7, s.y, s.x, s.y + 9, s.x - 7, s.y]); fill(s.open ? '#ffe9a8' : '#8c4a3a'); ink(3); }
    }
  };

  // Over the scene, untinted.
  const fighter = (S, t) => {
    const F = S.fight, { p } = F, speed = clamp(Math.hypot(p.vx, p.vy) / 650);
    effects(F, S.calm);
    if (F.over !== 'lost' && !p.held) weakPoints(F, t);
    if (p.held) return; // drawn in the titan's hand

    const floor = F.floor(p.x);
    if (isFinite(floor)) shadow(p.x, floor + 2, 34, 0.35 * clamp(1 - (floor - p.y) / 700));
    if (p.rope) {
      const q = S.calm ? 1 : smooth((F.time - p.rope.at) / 0.11), slack = p.rope.len ? 0 : 10 * (1 - speed);
      for (const side of [9, -7]) {
        const ax = p.rope.x + side * 0.6, ay = p.rope.y + (side > 0 ? 0 : 14), ex = lerp(p.x, ax, q), ey = lerp(p.y, ay, q);
        for (const [w, c] of [[4.5, 'rgba(15,15,15,.55)'], [1.8, '#eef0ea']]) { g.beginPath(); g.moveTo(p.x + side, p.y); g.quadraticCurveTo((p.x + ex) / 2, (p.y + ey) / 2 + slack, ex, ey); ink(w, c); }
        if (q > 0.95) { oval(ax, ay, 5, 5, '#d7dad4'); ink(3); }
      }
    }
    if (speed > 0.25 && !p.grounded) for (let i = 0; i < 10; i++) { const a = (i / 10 + t * 1.7) % 1; puff(p.x - p.vx * 0.2 * a, p.y + 10 - p.vy * 0.2 * a, 8 + a * 22, '#ffffff', 0.4 * (1 - a) * speed); }
    if (p.slash > 0) {
      const a = 1 - p.slash / 0.32;
      g.save(); g.translate(p.x, p.y); g.scale(p.dir, 1);
      for (const [w, c, o] of [[17, 'rgba(255,255,255,.35)', -0.2], [6, '#ffffff', 0]]) { g.beginPath(); g.arc(0, 0, 80, -1.8 + a * 1.6 + o, -0.5 + a * 2.2); ink(w * (1 - a * 0.6), c); }
      g.restore();
    }
    if (p.safe > 0 && F.hearts < 3 && F.over !== 'won' && Math.sin(t * 30) > 0.4) return; // blinks while nothing can touch you
    body(F, p, t, leanOf(p));
  };
  const leanOf = (p) => {
    const speed = clamp(Math.hypot(p.vx, p.vy) / 650), hanging = p.rope && p.rope.len && !p.target;
    return p.target ? 1.15 : p.grounded ? clamp(Math.abs(p.vx) / 900, 0, 0.3) : p.wet ? 0.12 + speed * 1.2 : hanging ? clamp((p.rope.x - p.x) / 420, -0.6, 0.6) * p.dir : 0.15 + speed * 0.7 + clamp(p.vy / 800, -0.5, 0.2);
  };

  // Dust and steam from a fight you have already left.
  const aftermath = (S) => { if (S.after) effects(S.after, S.calm); };

  J.fightView = { foes, fighter, aftermath, leanOf };
})(window.Journey ??= {});
