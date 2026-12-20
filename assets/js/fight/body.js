/* A titan's skeleton. Turns a few pose values into joint positions, so the
   fight logic and the drawing always agree on where a hand or a neck is.

   The body is laid out in 3D (forward, sideways, up) and turned by `yaw`:
   0 faces right, half a turn faces left, a quarter turn faces the viewer.
   Lengths are in body units; `k` scales them to the world. */
((J) => {
  'use strict';

  const { clamp } = J.maths;

  const THIGH = 108, SHIN = 108, UPPER_ARM = 92, FOREARM = 92;
  const HIP = 232;                       // standing height of the hips
  const REST = 0.62;                     // how far a standing titan is turned to the viewer

  const yawFor = (dir) => (dir > 0 ? REST : Math.PI - REST);
  const facing = (T) => (Math.cos(T.yaw) >= 0 ? 1 : -1);
  const armLength = (T) => (T.kind === 'beast' ? 1.3 : 1);

  // Two bones from a to b. `bend` is which way, and how much, the joint sticks out.
  const joint = (a, b, l1, l2, bend) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.5);
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * bend;
    const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
    return { x: a.x + ux * along + uy * out, y: a.y + uy * along - ux * out };
  };

  const reachTo = (from, to, max) => {
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1, r = Math.min(d, max);
    return { x: from.x + (dx / d) * r, y: from.y + (dy / d) * r };
  };

  const pose = (T) => {
    const k = T.k, c = Math.cos(T.yaw), s = Math.sin(T.yaw), dir = facing(T);
    const hip = { x: T.x, y: T.y - T.hip * k };

    // spine: up, tipping forward by `lean`
    const sx = Math.sin(T.lean) * c, sy = -Math.cos(T.lean), sl = Math.hypot(sx, sy) || 1;
    const up = { x: sx, y: sy }, across = { x: -sy / sl, y: sx / sl };
    const onSpine = (u) => ({ x: hip.x + up.x * u * k, y: hip.y + up.y * u * k });
    const neck = onSpine(168);
    const tip = T.lean * 0.45 + T.nod, head = { x: neck.x + (Math.sin(tip) * 44 + 8) * c * k, y: neck.y - Math.cos(tip) * 44 * k };
    const nape = { x: neck.x - c * 22 * k - up.x * 4 * k, y: neck.y - 8 * k };

    const turn = T.yaw + T.twist, near = dir > 0 ? 1 : 0; // index of the limb closest to the viewer
    const arms = [-1, 1].map((l, i) => {
      const at = onSpine(146), side = -l * 80 * Math.sin(turn);
      const fwd = l * 34 * -Math.sin(T.twist) * c;
      const shoulder = { x: at.x + (across.x * (side + fwd)) * k, y: at.y + (across.y * (side + fwd)) * k };
      const len = armLength(T) * k, max = (UPPER_ARM + FOREARM) * len - 1;
      const stride = clamp(((T.feet[1 - i].x - T.feet[i].x) * dir) / (150 * k), -1, 1);
      const hang = T.limp > 0.5
        ? { x: shoulder.x + up.x * 120 * k + c * 30 * k, y: Math.min(T.ground(shoulder.x) - 12 * k, shoulder.y + 150 * k) }
        : { x: shoulder.x + (c * (2 + stride * 62) - l * s * 24) * k, y: shoulder.y + (180 - Math.abs(stride) * 20) * len };
      const w = T.grip[i], held = T.hold[i] || hang;
      const hand = reachTo(shoulder, { x: hang.x + (held.x - hang.x) * w, y: hang.y + (held.y - hang.y) * w }, max);
      return { shoulder, hand, elbow: joint(shoulder, hand, UPPER_ARM * len, FOREARM * len, -dir * (0.35 + 0.65 * Math.abs(c))), far: i !== near };
    });

    const legs = [-1, 1].map((l, i) => {
      const f = T.feet[i], depth = l * c * 7 * k;
      const top = { x: hip.x - l * 30 * s * k, y: hip.y + 6 * k };
      const ankle = reachTo(top, { x: f.x, y: T.ground(f.x) - 20 * k - f.lift + depth }, (THIGH + SHIN) * k - 1);
      return { top, ankle, knee: joint(top, ankle, THIGH * k, SHIN * k, dir * (0.25 + 0.75 * Math.abs(c))), far: i !== near };
    });

    return { hip, neck, head, nape, arms, legs, near, up, across, onSpine, dir, turn };
  };

  J.body = { HIP, REST, yawFor, facing, pose };
})(window.Journey ??= {});
