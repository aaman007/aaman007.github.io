/* Draws a fighting titan from its skeleton. Surfaces are placed by angle
   around the body, so muscles, face and armour turn with it. */
((J) => {
  'use strict';

  const { TAU, clamp, lerp } = J.maths;
  const { g, INK, ink, fill, line, oval, puff } = J.pen;
  const { KINDS } = J.titan;
  const { pose } = J.body;

  // [height above the hips, depth, breadth, forward offset]
  const TORSO = [[-14, 36, 47, 0], [14, 34, 44, 0], [46, 33, 45, 3], [84, 41, 62, 6], [122, 48, 78, 9], [148, 40, 82, 2], [164, 24, 44, -4], [178, 19, 25, -3]];

  // Head outlines: [side view, front view]. x points where the titan faces.
  const SKULL = [[[0, 46], [0, 46]], [[22, 41], [19, 41]], [[32, 26], [28, 25]], [[33, 12], [29, 11]], [[30, 5], [29, 4]], [[42, -8], [29, -7]], [[33, -12], [28, -13]], [[34, -21], [26, -21]], [[31, -27], [23, -29]], [[31, -39], [11, -41]], [[15, -42], [-11, -41]], [[-3, -29], [-23, -29]], [[-13, -16], [-28, -14]], [[-31, -10], [-30, -2]], [[-36, 12], [-29, 16]], [[-27, 36], [-18, 40]]];
  const HAIR = {
    attack: [[[6, 55], [4, 55]], [[30, 45], [24, 48]], [[41, 26], [35, 26]], [[31, 15], [30, 4]], [[27, 27], [22, 20]], [[17, 14], [12, 26]], [[12, 26], [2, 14]], [[2, 4], [-9, 26]], [[-4, 18], [-19, 12]], [[-11, -8], [-27, 2]], [[-22, -14], [-33, -14]], [[-38, -6], [-38, 4]], [[-46, 16], [-37, 28]], [[-34, 42], [-25, 48]], [[-14, 54], [-10, 55]]],
    armored: [[[4, 52], [2, 52]], [[26, 45], [23, 45]], [[34, 27], [31, 25]], [[27, 25], [24, 20]], [[8, 27], [8, 25]], [[-8, 18], [-10, 25]], [[-14, 2], [-25, 18]], [[-33, 0], [-32, 8]], [[-40, 18], [-32, 30]], [[-27, 44], [-18, 47]]],
    beast: [[[4, 55], [2, 55]], [[26, 47], [24, 46]], [[36, 27], [34, 22]], [[26, 24], [26, 14]], [[10, 25], [8, 28]], [[2, 8], [-10, 28]], [[-4, -18], [-27, 14]], [[-26, -26], [-34, -6]], [[-42, -8], [-37, 16]], [[-42, 22], [-31, 38]], [[-26, 46], [-16, 50]]],
    jaw: [[[6, 58], [4, 57]], [[31, 47], [28, 47]], [[43, 24], [39, 22]], [[33, 10], [34, -4]], [[25, 28], [22, 24]], [[10, 20], [6, 30]], [[0, 2], [-9, 22]], [[-6, -30], [-27, 18]], [[-18, -24], [-34, -6]], [[-32, -46], [-42, -20]], [[-42, -18], [-44, 8]], [[-48, 12], [-39, 32]], [[-34, 44], [-24, 49]]],
  };
  const JAW_MASK = [[[30, 2], [26, 1]], [[41, -10], [28, -8]], [[38, -24], [26, -22]], [[34, -42], [12, -46]], [[14, -46], [-12, -46]], [[-5, -30], [-26, -22]], [[-9, -10], [-28, -8]], [[10, -6], [-24, 1]], [[18, -2], [0, -6]]];
  const BEARD = [[[34, -12], [25, -8]], [[38, -28], [24, -26]], [[36, -50], [10, -54]], [[20, -58], [0, -62]], [[6, -44], [-10, -54]], [[-8, -26], [-24, -26]], [[-4, -8], [-25, -8]], [[16, -14], [0, -14]]];

  const trace = (pts, close = true) => { g.beginPath(); pts.forEach((p) => g.lineTo(p.x, p.y)); if (close) g.closePath(); };
  // a closed curve through the middles of the sides
  const curve = (pts) => {
    g.beginPath();
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      if (i) g.quadraticCurveTo(p.x, p.y, mx, my); else g.moveTo(mx, my);
    });
    const p = pts[0], q = pts[1]; g.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); g.closePath();
  };

  // `held` draws whatever the near hand is closed around.
  const draw = (T, held) => {
    const B = pose(T), k = T.k, K = KINDS[T.kind], { kind } = T, c = Math.cos(T.yaw), s = Math.sin(T.yaw), dir = B.dir;
    const fur = kind === 'beast', raw = kind === 'colossal', edge = 5;
    const shape = (color, w = edge) => { fill(color); ink(w); };
    const stroke = (a, m, b, w, color) => { g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(m.x, m.y, b.x, b.y); ink(w, color); };
    const mid = (a, b, u = 0.5) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) });

    // ---- a limb bone that swells like muscle: front and back bulge differently
    const bone = (a, b, w1, w2, front, back, skin, shade) => {
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = (dy / l) * dir * k, ny = (-dx / l) * dir * k, m = mid(a, b, 0.34);
      const path = () => {
        g.beginPath(); g.moveTo(a.x + nx * w1, a.y + ny * w1);
        g.quadraticCurveTo(m.x + nx * front, m.y + ny * front, b.x + nx * w2, b.y + ny * w2);
        g.lineTo(b.x - nx * w2, b.y - ny * w2);
        g.quadraticCurveTo(m.x - nx * back, m.y - ny * back, a.x - nx * w1, a.y - ny * w1); g.closePath();
      };
      path(); shape(skin);
      g.save(); path(); g.clip();
      g.beginPath(); g.moveTo(a.x - nx * w1 * 2, a.y - ny * w1 * 2); g.lineTo(a.x - nx * w1 * 0.2, a.y - ny * w1 * 0.2);
      g.quadraticCurveTo(m.x - nx * back * 0.15, m.y - ny * back * 0.15, b.x - nx * w2 * 0.2, b.y - ny * w2 * 0.2); g.lineTo(b.x - nx * back * 2, b.y - ny * back * 2); g.closePath(); fill(shade);
      const strands = raw ? [-0.6, -0.2, 0.25, 0.65] : [0.35];
      for (const q of strands) stroke({ x: a.x + nx * w1 * q, y: a.y + ny * w1 * q }, { x: m.x + nx * front * q * 1.3, y: m.y + ny * front * q * 1.3 }, { x: b.x + nx * w2 * q, y: b.y + ny * w2 * q }, 3, raw && q > 0 ? K.light : K.shade);
      g.restore();
      path(); ink(edge);
    };
    const slab = (a, b, u1, u2, w1, w2, color) => { // an armour plate along a bone
      const p = mid(a, b, u1), q = mid(a, b, u2), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = ((b.y - a.y) / l) * dir * k, ny = (-(b.x - a.x) / l) * dir * k;
      trace([{ x: p.x + nx * w1, y: p.y + ny * w1 }, { x: q.x + nx * w2, y: q.y + ny * w2 }, { x: q.x - nx * w2 * 0.35, y: q.y - ny * w2 * 0.35 }, { x: p.x - nx * w1 * 0.35, y: p.y - ny * w1 * 0.35 }]); shape(color, 4);
    };

    const leg = (L) => {
      const skin = L.far ? K.shade : K.skin, shade = L.far ? 'rgba(20,8,4,.25)' : K.shade, a = L.ankle;
      const heel = a.x - dir * 15 * k * Math.abs(c), toe = a.x + (dir * (26 + 24 * Math.abs(c))) * k * (0.4 + 0.6 * Math.abs(c)), y = a.y + 20 * k;
      g.beginPath(); g.moveTo(a.x - 12 * k, a.y - 6 * k); g.lineTo(a.x + 12 * k, a.y - 6 * k); g.quadraticCurveTo(lerp(a.x, toe, 0.7), a.y + 2 * k, toe, y - 7 * k); g.lineTo(toe, y); g.lineTo(heel - dir * 4 * k, y); g.quadraticCurveTo(heel - dir * 8 * k, a.y + 8 * k, a.x - 12 * k, a.y - 6 * k); g.closePath(); shape(skin);
      bone(L.top, L.knee, 31, 18, 42, 36, skin, shade);
      bone(L.knee, L.ankle, 18, 11, 19, 33, skin, shade);
      oval(L.knee.x + dir * 4 * k, L.knee.y, 13 * k, 14 * k, skin); ink(3, K.shade);
      if (kind === 'armored') { slab(L.top, L.knee, 0.22, 0.78, 33, 24, L.far ? K.plate2 : K.plate); slab(L.knee, L.ankle, 0.14, 0.86, 22, 14, L.far ? K.plate2 : K.plate); oval(L.knee.x + dir * 7 * k, L.knee.y, 14 * k, 15 * k, K.plate2); ink(4); }
      if (fur) tufts(L.knee, L.ankle, 24);
    };
    const tufts = (a, b, w) => {
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = (-(b.y - a.y) / l) * dir * k, ny = ((b.x - a.x) / l) * dir * k;
      for (let i = 0; i < 4; i++) { const p = mid(a, b, 0.12 + i * 0.2), q = mid(a, b, 0.3 + i * 0.2); trace([{ x: p.x + nx * w * 0.5, y: p.y + ny * w * 0.5 }, { x: q.x + nx * w, y: q.y + ny * w }, { x: q.x + nx * w * 0.4, y: q.y + ny * w * 0.4 }]); fill(K.hair); }
    };

    const arm = (A) => {
      const skin = A.far ? K.shade : K.skin, shade = A.far ? 'rgba(20,8,4,.25)' : K.shade, h = A.hand;
      bone(A.shoulder, A.elbow, 23, 15, 27, 27, skin, shade);
      bone(A.elbow, h, 17, 10, 23, 21, skin, shade);
      // fingers curl round whatever the hand holds, and open on the way to it
      const reachArm = T.hands[A === B.arms[1] ? 1 : 0], open = reachArm && T.mode === 'reach', shut = T.mode === 'hold' && reachArm;
      const a0 = Math.atan2(h.y - A.elbow.y, h.x - A.elbow.x), claw = fur || kind === 'jaw';
      for (let i = 0; i < 4; i++) {
        const q = a0 + (open ? -0.62 + i * 0.4 : -0.3 + i * 0.2), l = (open ? 33 : 22) * k, bend = shut ? 1.5 * dir : open ? 0.35 * dir : 0.7 * dir;
        const m = { x: h.x + Math.cos(q) * l, y: h.y + Math.sin(q) * l }, e = { x: m.x + Math.cos(q + bend) * l * 0.6, y: m.y + Math.sin(q + bend) * l * 0.6 };
        for (const [w, col] of [[15 * k, INK], [8.5 * k, skin]]) { g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(m.x, m.y); g.lineTo(e.x, e.y); ink(w, col); }
        if (claw) { const v = q + bend; trace([{ x: e.x - Math.sin(v) * 5 * k, y: e.y + Math.cos(v) * 5 * k }, { x: e.x + Math.cos(v) * 17 * k, y: e.y + Math.sin(v) * 17 * k }, { x: e.x + Math.sin(v) * 5 * k, y: e.y - Math.cos(v) * 5 * k }]); fill(K.plate || '#2a2019'); ink(2.5); }
      }
      oval(h.x, h.y, 14 * k, 13 * k, skin);
      oval(A.shoulder.x, A.shoulder.y, 31 * k, 30 * k, skin); ink(edge);
      stroke({ x: A.shoulder.x - dir * 14 * k, y: A.shoulder.y - 12 * k }, { x: A.shoulder.x + dir * 2 * k, y: A.shoulder.y - 4 * k }, { x: A.shoulder.x + dir * 2 * k, y: A.shoulder.y + 20 * k }, 3, K.shade);
      if (raw) for (const q of [-12, 2, 14]) stroke({ x: A.shoulder.x + q * k, y: A.shoulder.y - 22 * k }, { x: A.shoulder.x + q * 1.4 * k, y: A.shoulder.y }, { x: A.shoulder.x + q * k, y: A.shoulder.y + 22 * k }, 3, q > 5 ? K.light : K.shade);
      if (fur) tufts(A.elbow, h, 26);
      if (kind === 'armored') {
        slab(A.elbow, h, 0.12, 0.84, 21, 14, A.far ? K.plate2 : K.plate);
        const S = A.shoulder; trace([{ x: S.x - 34 * k, y: S.y + 4 * k }, { x: S.x - 26 * k, y: S.y - 27 * k }, { x: S.x + 4 * k, y: S.y - 38 * k }, { x: S.x + 30 * k, y: S.y - 24 * k }, { x: S.x + 35 * k, y: S.y + 6 * k }, { x: S.x, y: S.y + 15 * k }]); shape(A.far ? K.plate2 : K.plate, 4);
        line(S.x - 29 * k, S.y - 10 * k, S.x + 31 * k, S.y - 8 * k, 3);
      }
    };

    // ---- torso: points on its surface by angle (0 is the chest) and height
    const at = (u) => { // interpolate the body profile
      let i = TORSO.findIndex((r) => u <= r[0]); if (i <= 0) i = 1;
      const a = TORSO[i - 1], b = TORSO[i], q = clamp((u - a[0]) / (b[0] - a[0]));
      return [lerp(a[1], b[1], q), lerp(a[2], b[2], q), lerp(a[3], b[3], q)];
    };
    const twist = (u) => T.yaw + T.twist * clamp(u / 140);
    const surf = (az, u, r = 1) => {
      const [d, b, f] = at(u), y = twist(u), F = d * Math.cos(az) * r + f, L = b * Math.sin(az) * r, p = B.onSpine(u), q = (F * Math.cos(y) - L * Math.sin(y)) * k;
      return { x: p.x + B.across.x * q, y: p.y + B.across.y * q, z: d * Math.cos(az) * Math.sin(y) + L * Math.cos(y) };
    };
    const rim = (u, side) => { // silhouette at a height
      const [d, b, f] = at(u), y = twist(u), p = B.onSpine(u), q = (Math.hypot(d * Math.cos(y), b * Math.sin(y)) * side + f * Math.cos(y)) * k;
      return { x: p.x + B.across.x * q, y: p.y + B.across.y * q };
    };
    const torsoPath = () => curve([...TORSO.map((r) => rim(r[0], 1)), ...TORSO.slice().reverse().map((r) => rim(r[0], -1))]);
    const patch = (pts, color, w = 3) => { const v = pts.map(([az, u]) => surf(az, u)); if (v.filter((p) => p.z > -4).length < v.length * 0.6) return; curve(v); fill(color); ink(w); };
    const along = (pts, w, color) => { g.beginPath(); let on = false; for (const [az, u] of pts) { const p = surf(az, u); if (p.z < 0) { on = false; continue; } if (on) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); on = true; } ink(w, color); };

    const torso = () => {
      torsoPath(); shape(K.skin);
      g.save(); torsoPath(); g.clip();
      // shadow down the back
      curve([rim(-30, -dir * 1.3), surf(-dir * 2.2, 10), surf(dir > 0 ? 1.25 : -1.25, 60), surf(dir > 0 ? 1.45 : -1.45, 120), surf(dir > 0 ? 1.5 : -1.5, 180), rim(190, -dir * 2), rim(80, -dir * 2)]); fill(K.shade);
      const chest = fur ? K.chest : K.light;
      for (const m of [-1, 1]) {
        patch([[m * 0.06, 138], [m * 0.6, 143], [m * 1.12, 134], [m * 1.2, 112], [m * 0.75, 98], [m * 0.1, 103]], m * c > 0 ? (fur ? K.chest : K.skin) : chest, 3.5);
        for (let i = 0; i < 3; i++) patch([[m * 0.06, 90 - i * 25], [m * 0.5, 90 - i * 25], [m * 0.56, 70 - i * 25], [m * 0.06, 69 - i * 25]], m * c > 0 ? (fur ? K.chest : K.skin) : chest, 3);
        for (let i = 0; i < 4; i++) along([[m * 1.35, 98 - i * 15], [m * 1.05, 90 - i * 15], [m * 0.78, 80 - i * 15]], 3, K.shade);
        if (raw) for (let i = 0; i < 5; i++) along([[m * 0.1, 136 - i * 7], [m * 0.6, 140 - i * 8], [m * 1.15, 130 - i * 4]], 2.6, i % 2 ? K.shade : '#eb9a66');
      }
      if (kind === 'armored') {
        for (const m of [-1, 1]) patch([[m * 0.04, 142], [m * 0.6, 148], [m * 1.2, 138], [m * 1.25, 106], [m * 0.7, 94], [m * 0.05, 98]], m * c > 0 ? K.plate2 : K.plate, 4);
        patch([[-0.6, 88], [0.6, 88], [0.5, 40], [0, 22], [-0.5, 40]], K.plate, 4); for (const u of [72, 54]) along([[-0.55, u], [0, u - 3], [0.55, u]], 3, INK);
      }
      g.restore(); torsoPath(); ink(edge);
      if (fur) for (let i = 0; i < 6; i++) { const p = rim(150 - i * 24, -dir), q = rim(130 - i * 24, -dir); trace([p, { x: q.x - dir * 15 * k, y: q.y + 6 * k }, q]); fill(K.hair); }
    };

    // sinew round the hips
    const waist = () => {
      const low = -46, a = rim(16, 1), b = rim(16, -1), p = B.onSpine(low), w = (Math.hypot(44 * c, 56 * s)) * k;
      g.beginPath(); g.moveTo(b.x, b.y); g.quadraticCurveTo(B.hip.x, B.hip.y - 6 * k, a.x, a.y); g.quadraticCurveTo(a.x + 8 * k, B.hip.y, p.x + w, B.hip.y + 44 * k);
      for (let i = 1; i <= 6; i++) g.lineTo(lerp(p.x + w, p.x - w, i / 6), B.hip.y + (i % 2 ? 36 : 47) * k);
      g.quadraticCurveTo(b.x - 8 * k, B.hip.y, b.x, b.y); g.closePath(); shape(K.wrap, 4);
      for (let i = 1; i < 6; i++) stroke(mid(b, a, i / 6), { x: lerp(p.x - w, p.x + w, i / 6), y: B.hip.y + 10 * k }, { x: lerp(p.x - w, p.x + w, i / 6), y: B.hip.y + 34 * k }, 2.6, raw ? K.skin : 'rgba(0,0,0,.35)');
    };

    // ---- head
    const head = () => {
      const y = T.yaw + T.twist * 0.7, m = Math.pow(Math.abs(Math.cos(y)), 1.3), side = Math.cos(y) >= 0 ? 1 : -1, tilt = (T.lean * 0.45 + T.nod) * side;
      const R = (px, py) => ({ x: B.head.x + (px * Math.cos(tilt) + py * Math.sin(tilt)) * k * 1.12, y: B.head.y + (px * Math.sin(tilt) - py * Math.cos(tilt)) * k * 1.12 });
      const blend = (list) => list.map(([a, b]) => R(lerp(b[0], a[0], m) * side, lerp(b[1], a[1], m)));
      const face = (az, u, r = 31) => { const q = r * Math.cos(az) * Math.cos(y) - r * 0.92 * Math.sin(az) * Math.sin(y); return { ...R(q, u), z: Math.cos(az) * Math.sin(y) + Math.sin(az) * Math.cos(y) }; };
      const band = (az1, az2, u1, u2, r) => { const p = []; for (let i = 0; i <= 8; i++) { const q = face(lerp(az1, az2, i / 8), u1, r); if (q.z > -0.12) p.push(q); } for (let i = 8; i >= 0; i--) { const q = face(lerp(az1, az2, i / 8), u2, r); if (q.z > -0.12) p.push(q); } return p; };

      if (kind === 'jaw' || kind === 'attack') { // hair behind the neck, kept short of the weak spot
        curve([R(-30 * side * m - 4, 20), R((-46 * m - 30 * (1 - m)) * side, -8), R((-38 * m - 34 * (1 - m)) * side, -30), R(-18 * side * m, -26), R(30 * (1 - m) * side, -30), R(20 * side, 10)]); shape(K.hair, 4);
      }
      trace(blend(SKULL)); shape(K.skin, 4.5);
      g.save(); trace(blend(SKULL)); g.clip();
      curve([R(-44 * side, 60), R(-8 * side, 52), R(-12 * side * m - 14 * side, 10), R(-2 * side * m - 12 * side, -50), R(-50 * side, -50)]); fill(K.shade);
      if (raw) for (let i = -4; i <= 4; i++) { const a = face(i * 0.32, 44, 12), b = face(i * 0.3, 18, 32); if (b.z > 0) stroke(a, face(i * 0.32, 34, 28), b, 2.6, i % 2 ? K.shade : K.light); }
      if (fur) { const p = face(0.1, -2, 22); oval(p.x, p.y, 23 * k, 25 * k, K.chest); }
      g.restore();

      if (kind === 'armored') for (const q of [-1, 1]) { const p = band(q * 0.3, q * 1.35, 8, -30, 33); if (p.length > 5) { trace(p); shape(q * c > 0 ? K.plate2 : K.plate, 3.5); } }
      for (const q of [-1, 1]) { // eyes, deep under the brow
        const e = face(q * 0.5, 8, 31); if (e.z < 0.08) continue;
        const w = 4 + 8 * clamp(e.z);
        oval(e.x, e.y, w * k, 7.5 * k, '#140c0a');
        if (T.mode === 'dying') { line(e.x - w * k * 0.7, e.y, e.x + w * k * 0.7, e.y, 3); continue; }
        const angry = T.mode === 'reach' || T.mode === 'stomp' || T.mode === 'hurl';
        puff(e.x, e.y, (angry ? 30 : 17) * k, K.eye, angry ? 1 : 0.7); oval(e.x + dir * 1.5 * k, e.y, 3.8 * k, 3.3 * k, K.eye); oval(e.x + dir * 1.5 * k, e.y, 1.6 * k, 1.6 * k, '#ffffff');
      }
      g.beginPath(); let on = false; for (let az = -1.2; az <= 1.21; az += 0.15) { const p = face(az, 15 + Math.abs(az) * 5 - (Math.abs(az) < 0.2 ? 3 : 0), 33); if (p.z < 0) { on = false; continue; } if (on) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); on = true; } ink(5.5 * k, raw ? K.shade : fur ? K.hair : INK);

      const gape = T.mode === 'hold' ? 12 : (T.mode === 'bolt' && T.clock < 0.8) || (T.mode === 'wake' && T.clock < 1) ? 14 : T.mode === 'reach' ? 5 : 0;
      if (kind === 'attack' || raw) {
        const p = band(-0.95, 0.95, -15, -27 - gape, 33); if (p.length > 4) { trace(p); fill('#1a0806'); ink(3.5); }
        for (const [u1, u2] of [[-15, -21], [-21 - gape, -27 - gape]]) { const q = band(-0.9, 0.9, u1, u2, 33); if (q.length > 4) { trace(q); fill('#eee2c4'); ink(2.2); } for (let az = -0.8; az < 0.85; az += 0.2) { const a = face(az, u1, 33), b = face(az, u2, 33); if (a.z > 0) line(a.x, a.y, b.x, b.y, 1.8); } }
      } else if (kind === 'armored') { const a = face(-0.35, -22, 34), b = face(0.4, -22, 34); if (a.z > 0 && b.z > 0) line(a.x, a.y, b.x, b.y, 3.5); }
      if (kind === 'jaw') {
        trace(blend(JAW_MASK)); shape(K.plate, 3.5);
        g.beginPath(); let go = false; for (let i = 0; i <= 12; i++) { const p = face(-1 + i / 6, (i % 2 ? -24 : -16), 36); if (p.z < 0) continue; if (go) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); go = true; } ink(3);
      }
      if (fur) { curve(blend(BEARD)); shape(K.hair, 3.5); const a = face(-0.3, -20, 35), b = face(0.35, -20, 35); if (a.z > 0) line(a.x, a.y, b.x, b.y, 3, gape ? '#1a0806' : K.chest); }
      if (HAIR[kind]) { trace(blend(HAIR[kind])); shape(K.hair, 3.5); }
      const ear = face(side > 0 ? 1.55 : -1.55, 2, 27);
      if (!raw && kind !== 'armored') { const p = { x: ear.x - side * 22 * k, y: ear.y - 20 * k }; trace([{ x: ear.x + side * 5 * k, y: ear.y - 9 * k }, p, { x: ear.x + side * 2 * k, y: ear.y + 13 * k }]); shape(K.skin, 3.5); }
    };

    // ---- back to front
    const far = 1 - B.near;
    arm(B.arms[far]); leg(B.legs[far]); leg(B.legs[B.near]); waist(); torso();
    if (T.plate) { // the armoured neck guard, until you crack it
      const n = B.nape; trace([{ x: n.x - dir * 16 * k, y: n.y + 26 * k }, { x: n.x - dir * 18 * k, y: n.y - 16 * k }, { x: n.x + dir * 10 * k, y: n.y - 24 * k }, { x: n.x + dir * 14 * k, y: n.y + 22 * k }]); shape(K.plate, 4);
    }
    head(); if (held) held(); arm(B.arms[B.near]);
  };

  const shadow = (x, y, w, a, tilt = 0) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(tilt); oval(0, 0, w, w * 0.13, '#120d0a'); g.restore(); };

  J.rig = { draw, shadow };
})(window.Journey ??= {});
