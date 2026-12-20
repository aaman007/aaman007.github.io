/* How you move in a fight: gas to push, cables to pull and swing, gravity
   when you let go. No drawing here. */
((J) => {
  'use strict';

  const { clamp } = J.maths;
  const THRUST = 1850, DRAG = 2.9, GRAVITY = 900, FEET = 55;

  const create = (x, y) => ({
    x, y, vx: 0, vy: 0, dir: 1, safe: 1.2, slash: 0, cool: 0,
    rope: null,       // { x, y, len, at, titan } what the cables are hooked to
    target: null,     // what a strike is flying at
    grounded: false, held: false, wet: false, run: 0,
  });

  // The best thing to hook: in the direction you push, above you if possible.
  const findHook = (p, hooks, ix, iy) => {
    let best = null, score = 0.15;
    for (const h of hooks) {
      const dx = h.x - p.x, dy = h.y - p.y, d = Math.hypot(dx, dy);
      if (d < 90 || d > 900) continue;
      const ahead = (dx * ix + dy * iy) / d, above = -dy / d, s = ahead + above * 0.5 - d / 1600;
      if (s > score) { score = s; best = h; }
    }
    return best;
  };

  const step = (p, F, dt, input) => {
    for (const key of ['safe', 'slash', 'cool']) p[key] = Math.max(0, p[key] - dt);
    if (p.held) { p.rope = null; p.grounded = false; return; } // a hand has you

    const wasWet = p.wet, under = F.sea ? p.y + FEET - F.sea : 0; // how far the feet are below the surface
    p.wet = under > 0;
    if (p.wet !== wasWet && Math.abs(p.vy) > 160) F.emit('splash', p.x, F.sea, 0);

    const push = Math.hypot(input.x, input.y) > 0.15, floor = F.floor(p.x) - FEET;
    if (p.target) {
      // a strike pulls you straight in
      const q = p.target(), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
      p.vx = (dx / d) * 1500; p.vy = (dy / d) * 1500;
      p.rope = { x: q.x, y: q.y, len: d, at: p.rope?.at ?? F.time };
      if (d < 46) { p.target = null; p.rope = null; F.land(q); }
      else if (!p.slash) p.target = null;
    } else {
      if (push) {
        const turned = !p.rope || p.rope.ix * input.x + p.rope.iy * input.y < 0.5, stale = p.rope && Math.hypot(p.rope.x - p.x, p.rope.y - p.y) < 80;
        if (turned || stale) {
          const h = findHook(p, F.hooks(), input.x, input.y);
          p.rope = h ? { x: h.x, y: h.y, follow: h.follow, at: F.time } : null;
          if (p.rope) Object.assign(p.rope, { ix: input.x, iy: input.y });
        }
        p.vx += input.x * THRUST * dt; p.vy += input.y * THRUST * dt;
        if (p.rope) p.rope.len = 0;
      }
      if (p.rope?.follow) Object.assign(p.rope, p.rope.follow());
      const carried = push && p.rope ? 0.12 : push ? 0.4 : 1;
      if (p.wet) { // float waist-deep, and swim slowly
        p.vx *= Math.exp(-dt * 4);
        if (!push || input.y > -0.3) { p.vy += (62 - under) * 14 * dt; p.vy *= Math.exp(-dt * 3); } // gas lifts you out
        if (!push) p.rope = null;
      } else p.vy += GRAVITY * carried * dt;
      const drag = Math.exp(-dt * (push ? DRAG : 0.55));
      p.vx *= drag; p.vy *= push ? drag : Math.exp(-dt * 0.3);
      // not pushing: hang from the cable and swing
      if (!push && p.rope) {
        const dx = p.x - p.rope.x, dy = p.y - p.rope.y, d = Math.hypot(dx, dy) || 1;
        if (dy < 30) p.rope = null;
        else {
          if (!p.rope.len) p.rope.len = Math.max(90, d);
          if (d > p.rope.len) {
            const ux = dx / d, uy = dy / d, out = p.vx * ux + p.vy * uy;
            p.x = p.rope.x + ux * p.rope.len; p.y = p.rope.y + uy * p.rope.len;
            if (out > 0) { p.vx -= ux * out; p.vy -= uy * out; }
          }
        }
      }
    }

    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < F.left + 50 || p.x > F.right - 50) { p.x = clamp(p.x, F.left + 50, F.right - 50); p.vx *= -0.2; }
    // walls and titans are solid
    const shove = (over, ux, uy) => {
      const d = Math.min(over, 1100 * dt), into = p.vx * ux + p.vy * uy;
      p.x += ux * d; p.y += uy * d;
      if (into < 0) { p.vx -= ux * into; p.vy -= uy * into; }
    };
    if (p.x < F.lo + 34) shove(F.lo + 34 - p.x, 1, 0);
    if (p.x > F.hi - 34) shove(p.x - F.hi + 34, -1, 0);
    if (!p.target) for (const s of F.solids()) {
      const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy) || 1;
      if (d < s.r + 30) shove(s.r + 30 - d, dx / d, dy / d);
    }
    if (p.y < 165) { p.y = 165; p.vy = Math.max(0, p.vy); }
    if (F.sea) {
      p.y = Math.min(p.y, F.sea + 40);
      const side = p.x - F.ship; // the hull is solid
      if (!p.target && Math.abs(side) < 235 && p.y + FEET > F.deck + 45) { p.x += (Math.sign(side) || 1) * Math.min(235 - Math.abs(side), 700 * dt); if (p.vx * side < 0) p.vx = 0; }
    }
    p.grounded = p.y >= floor - 1;
    if (p.grounded) {
      if (p.vy > 420) F.emit('puff', p.x, floor + FEET, 0);
      p.y = floor; p.vy = Math.min(0, p.vy); p.rope = null;
      if (!push) p.vx *= Math.exp(-dt * 9);
      p.run += Math.abs(p.vx) * dt * 0.052;
    }
    if (Math.abs(p.vx) > 50) p.dir = p.vx > 0 ? 1 : -1;
  };

  J.flyer = { create, step, FEET };
})(window.Journey ??= {});
