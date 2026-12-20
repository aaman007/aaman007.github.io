/* Play mode: titans guard each stop. This file keeps the rules: who arrives,
   what a strike hits, lives, and when the fight is over. No drawing, no DOM. */
((J) => {
  'use strict';

  const { clamp } = J.maths;
  const { STOPS, WALLS, ANCHORS, trackAt } = J.track;
  const { pose, facing } = J.body;
  const mind = J.titanMind, flyer = J.flyer;

  const GAP = 620;        // how far before a stop the titans wait
  const REACH = 270;      // how far away a strike can start
  const FOES = [[], ['attack'], ['beast'], ['armored', 'jaw'], ['colossal'], ['colossal'], ['beast', 'attack'], ['jaw', 'armored'], ['beast', 'colossal']];
  const GROUND = [0, 838, 832, 838, 850, 905, 775];

  // Where titans stand. The last stops are out on the hill, so it depends on x.
  const groundAt = (stop, x) => (stop < 7 ? GROUND[stop] : (x < 12750 ? 740 : trackAt(x).y) + 38);
  const WET = { slam: 'surge', step: 'splash', puff: 'splash', bolt: 'bolt' }; // what those look like on water

  // The clear ground between the great walls, on the side of the stop you are heading for.
  const clearing = (stop, cam) => {
    let lo = -Infinity, hi = Infinity;
    for (const [a, b] of WALLS) {
      const before = cam <= a || (cam < b && STOPS[stop] < cam);
      if (before) hi = Math.min(hi, a); else lo = Math.max(lo, b);
    }
    return { lo, hi };
  };

  // cam: world x of the camera focus. left/right: visible world edges.
  // first: the titan already standing in view, if there is one.
  const begin = (stop, cam, y, left, right, first = null) => {
    const sea = stop === 5 ? 792 : 0, ship = clamp(cam, 8900, 10500), deck = 692;
    const F = {
      sea, ship, deck, ...clearing(stop, cam),
      stop, cam, left, right, time: 0, hearts: 3, wave: 0, waves: FOES[stop].length, over: null, overAt: 0, note: 'start',
      p: flyer.create(cam, clamp(y - flyer.FEET, 140, 690)), t: first, resident: first ? first.resident : -1, fallen: [], rocks: [], events: [], shake: 0, slow: 0, next: 0.6,
      hard: (stop - 1) / 7,

      emit: (type, x, y2, shake) => {
        if (sea && y2 > sea - 20 && WET[type]) { type = WET[type]; y2 = sea; }
        F.events.push({ type, x, y: y2, at: F.time }); F.shake = Math.max(F.shake, shake);
      },
      // at sea only the deck is solid, and only from above
      floor: (x) => (sea ? (Math.abs(x - ship) < 205 && F.p.y + flyer.FEET < deck + 45 ? deck : Infinity) : groundAt(stop, x) - 14),
      hooks: () => {
        const list = ANCHORS.filter(([x]) => x > F.left - 80 && x < F.right + 80).map(([x, y2]) => ({ x, y: y2 }));
        if (sea) list.push({ x: ship - 118, y: 270 }, { x: ship + 64, y: 222 }); // the masts
        if (F.t && F.t.mode !== 'dying' && F.t.age > 1.4) for (const i of [0, 1]) { const T = F.t, follow = () => pose(T).arms[i].shoulder; list.push({ ...follow(), follow }); }
        return list;
      },

      // its chest and head are solid: go over it, round it or between its legs
      solids: () => {
        const T = F.t; if (!T || ['bolt', 'dying'].includes(T.mode)) return [];
        const B = pose(T), chest = B.onSpine(100);
        const list = [{ ...chest, r: 58 * T.k }], r = 40 * T.k;
        if (B.head.y - r > 235) list.push({ ...B.head, r }); // only if there is sky left to fly over it
        return list;
      },

      // --- what a titan can do to you
      catchable: () => !F.p.safe && !F.p.target && !F.over,
      caught: () => { // costs a life, and another if you do not get loose
        if (F.hearts === 1) { F.hurt(facing(F.t)); return; }
        F.hearts -= 1; F.p.held = true; F.p.target = null; F.note = 'caught'; F.emit('catch', F.p.x, F.p.y, 5);
      },
      freed: () => { Object.assign(F.p, { held: false, safe: 1.3, vy: -420, vx: -facing(F.t) * 260 }); F.note = 'freed'; F.emit('cut', F.p.x, F.p.y, 5); },
      hurt: (dir) => {
        const p = F.p;
        Object.assign(p, { held: false, target: null, rope: null, safe: 1.6, vx: dir * 760, vy: -320 });
        F.hearts -= 1; F.note = F.hearts ? 'hit' : 'lost'; F.emit('thud', p.x, p.y, 8);
        if (!F.hearts) { F.over = 'lost'; F.overAt = F.time; }
      },
      blast: (x, y2, rx, ry) => { if (F.catchable() && Math.abs(F.p.x - x) < rx && F.p.y > y2 - ry) F.hurt(Math.sign(F.p.x - x) || 1); },
      throwRock: (from) => {
        const p = F.p, time = clamp(Math.hypot(p.x - from.x, p.y - from.y) / 820, 0.45, 1.1), fall = 500;
        F.rocks.push({ x: from.x, y: from.y, vx: (p.x - from.x) / time, vy: (p.y - from.y) / time - (fall * time) / 2, fall, at: F.time });
      },
      steamFrom: (T, dt) => { // stay near the colossal's neck too long and it blows you off
        const n = pose(T).neck, close = Math.hypot(n.x - F.p.x, n.y - F.p.y) < 210;
        T.steamed = clamp(T.steamed + (close ? dt : -dt * 0.7), 0, 2);
        if (T.steamed < 1.5 || F.p.target || F.p.held) return;
        T.steamed = 0; F.note = 'steam'; F.emit('steam', n.x, n.y, 4);
        F.p.vx = (Math.sign(F.p.x - n.x) || 1) * 900; F.p.vy = -240; F.p.rope = null;
      },

      // --- a strike that arrives
      land: (q) => {
        const T = F.t, p = F.p;
        p.safe = Math.max(p.safe, 0.9); p.vx *= 0.45; p.vy = -330; F.slow = 0.1;
        if (!T) return;
        if (q.part === 'ankle') { mind.cutAnkle(T, q.i); F.note = 'kneel'; F.emit('cut', q.x, q.y, 6); return; }
        if (T.guard > 0) { F.note = 'guarded'; F.emit('thud', q.x, q.y, 5); p.vx = -facing(T) * 520; return; }
        if (T.plate) { T.plate = false; mind.stagger(T, 1.8); F.note = 'cracked'; F.emit('crack', q.x, q.y, 7); return; }
        F.emit('cut', q.x, q.y, 8); mind.kill(T); F.slow = 0.16;
        F.fallen.push(T); F.t = null; F.wave += 1; F.next = 1.9;
        F.note = F.wave < F.waves ? 'down' : 'won';
        if (F.wave >= F.waves) { F.over = 'won'; F.overAt = F.time + 0.9; }
      },
    };
    if (first) first.hard = F.hard;
    return F;
  };

  // Its ankles are under water at sea, so there you cut the leg just above the surface.
  const lowCut = (F, B, i) => {
    const { knee, ankle } = B.legs[i];
    if (!F.sea) return ankle;
    const y = Math.min(F.sea - 22, ankle.y), q = clamp((y - knee.y) / (ankle.y - knee.y || 1));
    return { x: knee.x + (ankle.x - knee.x) * q, y };
  };

  // Everything a strike could hit, with whether it is open right now.
  const weakSpots = (F) => {
    const T = F.t; if (!T || ['bolt', 'walk', 'wake'].includes(T.mode)) return [];
    const B = pose(T), p = F.p, down = T.mode === 'kneel' || T.mode === 'stagger';
    const open = down || T.guard <= 0 && (p.x - B.neck.x) * -B.dir > -12;
    const spots = [{ part: 'nape', ...B.nape, open, find: () => ({ part: 'nape', ...pose(T).nape }) }];
    if (T.mode !== 'kneel') [0, 1].forEach((i) => spots.push({ part: 'ankle', i, ...lowCut(F, B, i), open: true, find: () => ({ part: 'ankle', i, ...lowCut(F, pose(T), i) }) }));
    for (const s of spots) s.d = Math.hypot(s.x - p.x, s.y - p.y);
    return spots;
  };
  const aim = (F) => {
    const near = weakSpots(F).filter((s) => s.open && s.d < REACH).sort((a, b) => a.d - b.d);
    return near.find((s) => s.part === 'nape') || near[0] || null;
  };

  const strike = (F) => {
    const p = F.p;
    if (F.over) return;
    if (p.held) { F.t.struggle += 1; F.shake = Math.max(F.shake, 3); return; }
    if (p.cool > 0) return;
    p.slash = 0.32; p.cool = 0.42;
    const s = aim(F);
    if (s) { p.target = s.find; return; }
    const neck = weakSpots(F)[0];
    if (neck) F.note = neck.d >= REACH ? 'far' : F.t.guard > 0 ? 'guarded' : 'front';
  };

  const arrive = (F) => {
    const kind = FOES[F.stop][F.wave], ground = (x) => groundAt(F.stop, x), at = { ground, y: 0, hard: F.hard };
    const fits = (dir) => (dir > 0 ? F.lo < F.left - 320 : F.hi > F.right + 320); // no wall in the way
    let dir = F.p.x > (F.left + F.right) / 2 ? 1 : -1;
    if (!fits(dir)) dir = -dir;
    if (F.wave % 2 && fits(dir)) { // the second one walks in, if it can from the side you are not on
      F.t = mind.create(kind, { ...at, x: dir > 0 ? F.left - 190 : F.right + 190, dir, arrival: 'walk' });
    } else {
      const ahead = F.p.x < (F.left + F.right) / 2 ? 1 : -1, x = clamp(F.p.x + ahead * 430, Math.max(F.left, F.lo) + 190, Math.min(F.right, F.hi) - 190);
      F.t = mind.create(kind, { ...at, x, dir: -ahead, arrival: 'bolt' });
      F.emit('bolt', x, ground(x), 12);
    }
  };

  // What carries on after a fight too: dust settles, the beaten finish falling,
  // and one you skipped fades into steam.
  const settle = (F, dt) => {
    F.time += dt;
    F.shake *= Math.exp(-dt * 7);
    F.events = F.events.filter((e) => F.time - e.at < 2.5);
    for (const T of F.fallen) mind.step(T, F, dt);
    F.fallen = F.fallen.filter((T) => T.gone < 1);
    if (F.ended && F.t) { F.t.gone += dt / 0.7; if (F.t.gone >= 1) F.t = null; }
    return F.t || F.fallen.length || F.events.length;
  };
  const leave = (F) => {
    F.ended = true; F.rocks = []; F.p.held = false;
    if (F.t) F.emit('steam', F.t.x, F.t.y - 260 * F.t.k, 0);
  };

  const tick = (F, dt, input) => {
    settle(F, dt);
    flyer.step(F.p, F, dt, F.over === 'lost' ? { x: 0, y: 0 } : input);
    for (const r of F.rocks) {
      r.vy += r.fall * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      if (F.catchable() && Math.hypot(r.x - F.p.x, r.y - F.p.y) < 50) { r.done = true; F.emit('crack', r.x, r.y, 6); F.hurt(Math.sign(r.vx)); }
      else if (r.y > groundAt(F.stop, r.x)) { r.done = true; F.emit('slam', r.x, groundAt(F.stop, r.x), 5); }
    }
    F.rocks = F.rocks.filter((r) => !r.done);

    if (F.t) {
      mind.step(F.t, F, dt);
      if (F.p.held && F.t) { const h = pose(F.t).arms[F.t.arm].hand; F.p.x = h.x; F.p.y = h.y; }
    } else if (!F.over) { F.next -= dt; if (F.next <= 0) arrive(F); }
  };

  // input: { x: -1..1, y: -1..1 }
  const step = (F, dt, input) => {
    if (F.slow > 0) { F.slow -= dt; dt *= 0.12; } // a beat of slow motion when a blade lands
    for (let left = dt; left > 1e-5; left -= 1 / 60) tick(F, Math.min(left, 1 / 60), input);
  };

  J.fight = { GAP, REACH, begin, step, settle, leave, strike, aim, weakSpots };
})(window.Journey ??= {});
