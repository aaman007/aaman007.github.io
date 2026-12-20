/* Titans that stand along the track in Play mode. Each waits just beyond the
   point where a fight begins, so it comes for you before you can pass it. */
((J) => {
  'use strict';

  const { clamp, lerp, smooth } = J.maths;
  const { g, steam } = J.pen;
  const { HIP, REST, pose } = J.body;
  const { create, stance } = J.titanMind;
  const { draw, shadow } = J.rig;

  const HOMES = [
    ['attack', 1990, 838], ['beast', 3805, 832], ['armored', 5680, 838],
    ['colossal', 7170, 850], ['beast', 11290, 775],
  ];
  const residents = HOMES.map(([kind, x, y], i) => Object.assign(create(kind, { x, y, dir: 1, arrival: 'stalk', hard: 0 }), { home: x, seed: i * 2.1 }));

  // Pose one for where you are. A pure function of position and time, like the rest of the scenery.
  const settle = (T, x, y, t) => {
    const dx = x - T.home, sway = Math.sin(t * 0.8 + T.seed);
    T.x = T.home + sway * 4;
    T.yaw = T.goalYaw = lerp(Math.PI - REST, REST, smooth((dx + 170) / 340)); // turns to follow you
    T.feet.forEach((f, i) => { f.x = T.home + (stance(T, i) - T.x); f.lift = 0; });
    T.hip = HIP - 6 + sway * 3; T.lean = 0.05 + sway * 0.015; T.twist = sway * 0.05;
    const B = pose(T), near = smooth((470 - Math.abs(dx)) / 260) * Math.abs(Math.cos(T.yaw));
    T.nod = clamp((y - B.head.y) / 700, -0.35, 0.4);
    T.grip = [0, 0];
    T.grip[B.near] = near * 0.85; T.hold[B.near] = { x, y: y + 60 }; // and reaches, if you come close
    T.age = t;
    return T;
  };

  // threat: 0 outside Play mode, 1 in it. gone: those beaten, or out fighting you right now.
  const drawResidents = (S, t) => {
    if (S.threat <= 0) return;
    g.save(); g.globalAlpha = smooth(S.threat);
    residents.forEach((T, i) => {
      if (S.gone.has(i) || T.home < S.wl - 330 || T.home > S.wr + 330) return;
      settle(T, S.x, S.track.y, t);
      shadow(T.x, T.y + 2, 130 * T.k, 0.38);
      draw(T);
      steam(T.x, T.y - 330 * T.k, 170, 190, 4, t + T.seed, '#fff6e4', 0.14);
    });
    g.restore();
  };

  // The closest one in view still standing, or -1.
  const nearestIn = (left, right, x, gone) => residents.reduce((best, T, i) => (
    !gone.has(i) && T.home > left + 60 && T.home < right - 60 && (best < 0 || Math.abs(T.home - x) < Math.abs(residents[best].home - x)) ? i : best), -1);

  // A copy that can walk off and fight, in exactly the pose it has now.
  const wake = (i, hard) => {
    const T = residents[i];
    return { ...T, hard, resident: i, feet: T.feet.map((f) => ({ ...f })), hands: [null, null], hold: T.hold.map((h) => h && { ...h }), grip: [...T.grip], mode: 'wake', clock: 1.5, full: 1.5, age: 2 };
  };

  // Everyone standing between two stops.
  const between = (a, b) => residents.flatMap((T, i) => (T.home > a && T.home < b ? [i] : []));

  J.residents = { homes: residents.map((T) => T.home), between, drawResidents, nearestIn, wake };
})(window.Journey ??= {});
