/* How a titan moves and thinks. Each step it picks an action, the action sets
   goals for the pose, and the body eases towards them. Feet stay planted: the
   body can only travel by taking steps. No drawing here. */
((J) => {
  'use strict';

  const { clamp, lerp, smooth } = J.maths;
  const { HIP, yawFor, facing, pose } = J.body;

  const towards = (v, goal, rate, dt) => v + (goal - v) * (1 - Math.exp(-rate * dt));

  // pace: walking speed. patience: seconds before it turns round on you.
  const TEMPER = {
    attack: { k: 1.1, pace: 1, patience: 1.25 },
    jaw: { k: 0.96, pace: 1.6, patience: 0.95 },
    beast: { k: 1.14, pace: 0.85, patience: 1.35, throws: true },
    armored: { k: 1.14, pace: 0.8, patience: 1.4, plated: true },
    colossal: { k: 1.28, pace: 0.6, patience: 1.7, steams: true },
  };

  const slopeAt = (T) => Math.atan((T.ground(T.x + 60) - T.ground(T.x - 60)) / 120); // positive: downhill to the right

  const create = (kind, { x, y, ground = () => y, dir, arrival, hard }) => {
    const { k } = TEMPER[kind];
    return {
      kind, k, x, y: ground(x), ground, temper: TEMPER[kind], hard,
      yaw: yawFor(dir), goalYaw: yawFor(dir),
      hip: arrival === 'bolt' ? 70 : HIP, lean: arrival === 'bolt' ? 0.9 : 0, twist: 0, nod: 0, limp: 0,
      feet: [{ x: x - 30 * k, lift: 0 }, { x: x + 30 * k, lift: 0 }], hands: [null, null],
      hold: [null, null], grip: [0, 0], // where each hand really is heading, and how firmly
      stepping: null, age: 0, mode: arrival, clock: arrival === 'bolt' ? 2.3 : 0,
      behind: 0, alarm: 0, guard: 0, steamed: 0, plate: !!TEMPER[kind].plated, struggle: 0, gone: 0,
    };
  };

  // ---------------------------------------------------------------- walking
  const stance = (T, i) => {
    const l = i ? 1 : -1;
    return T.x + (-l * 34 * Math.sin(T.yaw) + (i ? 12 : -12) * Math.cos(T.yaw)) * T.k;
  };

  const walk = (T, want, dt, F) => {
    const stride = 86 * T.k, time = (0.62 - 0.06 * T.hard) / Math.sqrt(T.temper.pace);
    if (T.stepping) {
      const S = T.stepping, f = T.feet[S.i];
      S.t = Math.min(1, S.t + dt / time);
      f.x = lerp(S.from, S.to, smooth(S.t));
      f.lift = Math.sin(S.t * Math.PI) * 30 * T.k;
      if (S.t === 1) { f.lift = 0; T.stepping = null; F.emit('step', f.x, T.ground(f.x), 3.2 * T.k); }
    } else {
      const off = [0, 1].map((i) => stance(T, i) + want * stride - T.feet[i].x);
      const i = Math.abs(off[0]) > Math.abs(off[1]) ? 0 : 1;
      if (Math.abs(off[i]) > 26 * T.k) T.stepping = { i, from: T.feet[i].x, to: clamp(T.feet[i].x + clamp(off[i], -stride * 1.9, stride * 1.9), F.lo + 80 * T.k, F.hi - 80 * T.k), t: 0 };
    }
    // the weight follows the feet
    T.x = towards(T.x, (T.feet[0].x + T.feet[1].x) / 2, 5, dt);
  };

  // ---------------------------------------------------------------- actions
  const setMode = (T, mode, clock) => { T.guard = 0; T.mode = mode; T.clock = clock; T.full = clock; };

  const begin = {
    reach: (T, B) => { setMode(T, 'reach', 1.4 - 0.2 * T.hard); T.arm = B.near; T.aim = null; T.missed = false; },
    stomp: (T, B) => { setMode(T, 'stomp', 1.15); T.leg = B.near; T.stepping = null; T.slammed = false; },
    hurl: (T, B) => { setMode(T, 'hurl', 1.7); T.arm = B.near; T.threw = false; },
  };

  const decide = (T, B, F) => {
    const p = F.p, away = Math.abs(p.x - T.x), front = Math.sign(p.x - T.x) === facing(T);
    if (!front || F.over) return;
    const s = B.arms[B.near].shoulder, low = p.y > T.y - 190 * T.k;
    if (low && away < 165 * T.k) return begin.stomp(T, B);
    if (Math.hypot(p.x - s.x, p.y - s.y) < 285 * T.k) return begin.reach(T, B);
    if (T.temper.throws && away > 330) begin.hurl(T, B);
  };

  // Stay near its neck and it covers the spot with a hand.
  const guardNeck = (T, B, F, dt) => {
    const p = F.p, close = (p.x - B.neck.x) * -B.dir > -12 && Math.hypot(p.x - B.nape.x, p.y - B.nape.y) < 330;
    if (T.guard > 0) {
      T.guard -= dt; T.alarm = -0.9; // a moment before it can do it again
      T.hands[B.near] = T.guard > 0 ? { x: B.nape.x - B.dir * 6 * T.k, y: B.nape.y } : null;
    } else {
      T.alarm = close ? T.alarm + dt : Math.min(0, T.alarm + dt);
      if (T.alarm > 0.34 - 0.12 * T.hard) T.guard = 1.5;
    }
  };

  const goals = { hip: HIP, lean: 0.04, twist: 0, nod: 0, rate: 5 };

  // One step of the current action. Returns the pose to ease towards.
  const act = (T, B, F, dt) => {
    const p = F.p, dir = facing(T), look = clamp((p.y - B.head.y) / 420, -0.5, 0.5);
    const done = T.clock <= 0;
    switch (T.mode) {
      case 'bolt': // it rises out of the steam
        if (T.clock < 0.75 && !T.roared) { T.roared = true; F.emit('roar', B.head.x, B.head.y, 6); }
        if (done) setMode(T, 'stalk', 0.5);
        if (T.clock > 1.5) return { hip: 70, lean: 0.9, nod: 0.5, rate: 6 };
        return T.clock > 0.75 ? { lean: 0.15, rate: 4 } : { hip: HIP - 10, lean: -0.16, nod: -0.35, rate: 7 };

      case 'wake': // one that was standing here notices you
        if (T.clock < 1 && !T.roared) { T.roared = true; F.emit('roar', B.head.x, B.head.y, 6); }
        if (done) setMode(T, 'stalk', 0.4);
        return T.clock > 1 ? { lean: 0.16, nod: 0.3, rate: 5 } : { lean: -0.16, nod: -0.35, hip: HIP - 10, rate: 7 };

      case 'stalk': case 'walk': {
        const gap = Math.abs(p.x - T.x);
        const front = Math.sign(p.x - T.x) === dir;
        T.behind = front ? 0 : T.behind + dt;
        if (T.behind > T.temper.patience - 0.3 * T.hard) { T.goalYaw = yawFor(-dir); T.behind = 0; }
        guardNeck(T, B, F, dt);
        const want = T.mode === 'walk' ? dir : front && gap > (p.y > T.y - 260 * T.k ? 135 : 190) * T.k ? dir : 0;
        walk(T, want, dt, F);
        if (T.mode === 'walk' && T.x > F.left + 150 && T.x < F.right - 150) setMode(T, 'stalk', 0.3);
        if (T.mode === 'stalk' && done && T.guard <= 0 && Math.abs(T.yaw - T.goalYaw) < 0.3) decide(T, B, F);
        // it glances back before it turns
        return { nod: look * 0.6, lean: want ? 0.1 : 0.03, twist: front ? 0 : 0.25, rate: 5 };
      }

      case 'reach': {
        const q = 1 - T.clock / T.full, s = B.arms[T.arm].shoulder;
        if (q < 0.42) { // draws the arm back: this is your warning
          T.aim = { x: p.x + p.vx * 0.24, y: p.y + p.vy * 0.24 };
          T.hands[T.arm] = { x: s.x - dir * 70 * T.k, y: s.y - 70 * T.k };
          return { lean: -0.14, twist: -0.5, nod: look, hip: HIP - 8, rate: 8 };
        }
        if (q < 0.72) {
          T.hands[T.arm] = T.aim;
          const h = B.arms[T.arm].hand;
          if (!T.missed && Math.hypot(h.x - p.x, h.y - p.y) < 64 && F.catchable()) { setMode(T, 'hold', 2); T.struggle = 0; F.caught(); }
          return { lean: 0.42, twist: 0.45, nod: look, hip: HIP - 22, rate: 12 };
        }
        if (!T.missed) T.missed = true;
        T.hands[T.arm] = null;
        if (done) setMode(T, 'stalk', 0.75 - 0.3 * T.hard);
        return { lean: 0.2, hip: HIP - 8, rate: 4 };
      }

      case 'hold': // brings you up to its face; strike to get loose
        T.hands[T.arm] = { x: B.head.x + dir * 92 * T.k + Math.sin(T.age * 34) * T.struggle * 3, y: B.head.y + 26 * T.k };
        if (T.struggle >= 4) { F.freed(); setMode(T, 'stagger', 1.5); T.hands[T.arm] = null; }
        else if (done) { F.hurt(dir); setMode(T, 'stalk', 1.1); T.hands[T.arm] = null; }
        return { lean: -0.05, nod: 0.12, rate: 6 };

      case 'stomp': {
        const q = 1 - T.clock / T.full, f = T.feet[T.leg];
        if (q < 0.5) f.lift = smooth(q / 0.5) * 120 * T.k;
        else f.lift = Math.max(0, f.lift - dt * 1500);
        if (!f.lift && q > 0.5 && !T.slammed) { T.slammed = true; F.emit('slam', f.x, T.ground(f.x), 10); F.blast(f.x, T.ground(f.x), 210 * T.k, 130); }
        if (done) setMode(T, 'stalk', 0.6);
        return q < 0.5 ? { lean: -0.1, nod: 0.5, rate: 6 } : { lean: 0.22, nod: 0.5, hip: HIP - 26, rate: 14 };
      }

      case 'hurl': {
        const q = 1 - T.clock / T.full, s = B.arms[T.arm].shoulder;
        if (q < 0.35) { T.hands[T.arm] = { x: T.x + dir * 90 * T.k, y: T.y - 20 * T.k }; return { hip: 130, lean: 0.75, nod: 0.2, rate: 7 }; }
        if (q < 0.62) { T.hands[T.arm] = { x: s.x - dir * 130 * T.k, y: s.y - 120 * T.k }; T.rock = true; return { lean: -0.25, twist: -0.6, rate: 7 }; }
        T.hands[T.arm] = q < 0.8 ? { x: s.x + dir * 220 * T.k, y: s.y - 10 * T.k } : null;
        if (!T.threw && q > 0.67) { T.threw = true; T.rock = false; F.throwRock(B.arms[T.arm].hand); }
        if (done) setMode(T, 'stalk', 1);
        return { lean: 0.4, twist: 0.5, rate: 13 };
      }

      case 'stagger':
        if (done) setMode(T, 'stalk', 0.3);
        return { lean: -0.22, nod: -0.3, hip: HIP - 20, twist: Math.sin(T.age * 5) * 0.2, rate: 5 };

      case 'kneel': { // a cut ankle: one knee down until it heals
        const f = T.feet[T.leg];
        if (T.clock > 0.5) f.x = towards(f.x, T.x - dir * 96 * T.k, 8, dt);
        if (done) setMode(T, 'stalk', 0.5);
        T.hands[T.arm] = T.clock > 0.5 ? { x: T.x + dir * 120 * T.k, y: T.y - 14 * T.k } : null;
        return T.clock > 0.5 ? { hip: 104, lean: 0.5, nod: 0.1, rate: 7 } : { hip: HIP - 20, lean: 0.2, rate: 4 };
      }

      case 'dying': { // goes slack, drops to its knees, falls on its face
        const q = T.full - T.clock;
        T.hands = [null, null]; T.limp = 1;
        if (q < 0.4) return { lean: -0.12, nod: -0.5, rate: 8 };
        for (const i of [0, 1]) { T.feet[i].lift = 0; T.feet[i].x = towards(T.feet[i].x, T.x - dir * ((T.drop ? 205 : 96) + i * 16) * T.k, 6, dt); }
        const room = clamp(T.x, F.lo + (dir < 0 ? 340 : 230) * T.k, F.hi - (dir > 0 ? 340 : 230) * T.k);
        T.x = towards(T.x, room, 4, dt); // never falls into a wall
        if (q < 1) return { hip: 104, lean: 0.12, nod: 0.5, rate: 7 };
        T.goalYaw = dir > 0 ? 0.2 : Math.PI - 0.2;
        T.drop = Math.min(1, (T.drop || 0) + dt * 2.2); // falls faster and faster
        T.lean = Math.max(T.lean, lerp(0.12, 1.5 + slopeAt(T) * dir, T.drop * T.drop)); T.hip = lerp(T.hip, lerp(104, 44, T.drop * T.drop), 0.3);
        if (T.drop === 1 && !T.landed) { T.landed = q; F.emit('slam', T.x + dir * 150 * T.k, T.ground(T.x + dir * 150 * T.k), 13); }
        if (T.landed) T.gone = clamp((q - T.landed - 0.35) / 1.7);
        return { hip: T.hip, lean: T.lean, nod: 0.1, rate: 20 };
      }
    }
    return {};
  };

  const step = (T, F, dt) => {
    T.age += dt; T.clock -= dt; T.y = T.ground(T.x);
    const want = { ...goals, ...act(T, pose(T), F, dt) };
    for (const key of ['hip', 'lean', 'twist', 'nod']) T[key] = towards(T[key], want[key], want.rate, dt);
    for (const i of [0, 1]) {
      const to = T.hands[i];
      if (to && (!T.hold[i] || T.grip[i] < 0.05)) T.hold[i] = { ...to };
      if (to) { T.hold[i].x = towards(T.hold[i].x, to.x, 17, dt); T.hold[i].y = towards(T.hold[i].y, to.y, 17, dt); }
      T.grip[i] = towards(T.grip[i], to ? 1 : 0, to ? 15 : 6, dt);
    }
    // legs only reach so far: long strides lower the hips
    const spread = Math.max(...T.feet.map((f) => Math.abs(f.x - T.x))) / T.k;
    T.hip = Math.min(T.hip, 26 + Math.sqrt(Math.max(900, 214 * 214 - spread * spread)));
    // turns at a steady rate, through the front
    T.yaw += clamp(T.goalYaw - T.yaw, -dt * 2.9, dt * 2.9);
    if (T.temper.steams && T.mode !== 'dying') F.steamFrom(T, dt);
  };

  const cutAnkle = (T, i) => { T.leg = i; T.arm = pose(T).near; T.hands = [null, null]; T.rock = false; T.stepping = null; T.feet.forEach((f) => { f.lift = 0; }); setMode(T, 'kneel', 2.8 - 0.6 * T.hard); };
  const stagger = (T, time) => { T.hands = [null, null]; T.rock = false; T.feet.forEach((f) => { f.lift = 0; }); T.stepping = null; setMode(T, 'stagger', time); };
  const kill = (T) => { T.rock = false; T.stepping = null; setMode(T, 'dying', 5); };

  J.titanMind = { create, stance, slopeAt, step, cutAnkle, stagger, kill };
})(window.Journey ??= {});
