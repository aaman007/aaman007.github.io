/* The scout, classmates and colleagues. */
((J) => {
  'use strict';

  const { clamp, lerp, rng } = J.maths;
  const { g, INK, poly, ink, fill, box, line, oval, at, crest } = J.pen;
  const { STOPS, trackAt } = J.track;

  const figure = ({ X, Y, d, rot = 0, running = 0, phase = 0, air = 0, speed = 0, t, boat, blade, cloak, hood, skin = '#e3b68e', hair = '#2c2019', long, size = 1.3 }) => {
    g.save(); g.translate(X, Y); g.scale(d * size, size);
    g.translate(0, -42); g.rotate(rot); g.translate(0, 42);
    const O = 3.4, swing = Math.sin(phase) * running;
    const leg = (a, b, c) => { // thigh angle, knee bend
      const kx = Math.sin(a) * 20, ky = -40 + Math.cos(a) * 20, fx = kx + Math.sin(a - b) * 21, fy = ky + Math.cos(a - b) * 21;
      g.beginPath(); g.moveTo(0, -41); g.lineTo(kx, ky); g.lineTo(fx, fy); ink(15, INK); g.beginPath(); g.moveTo(0, -41); g.lineTo(kx, ky); ink(9, c);
      g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); ink(9, '#4a2e1c');
      g.save(); g.translate(fx, fy); g.rotate(-(a - b)); g.beginPath(); g.moveTo(-5, -4); g.lineTo(6, -4); g.lineTo(13, 2); g.lineTo(-5, 2); g.closePath(); fill('#4a2e1c'); ink(O); g.restore();
    };
    const tuck = air * 0.9;
    leg(-swing * 0.75 - tuck * 0.5, running * (0.5 + 0.5 * Math.cos(phase)) + tuck * 0.9, '#c9c2ae');
    // cloak behind
    if (cloak) {
    const wind = clamp(speed * 1.1 + air * 0.25 + (boat ? 0.45 : 0.3) * (1 - air));
    const fl = (k) => Math.sin(t * (5 + speed * 9) - k * 3.2) * (2.5 + wind * 7) * k;
    const tail = (k) => [lerp(-13, -74 * wind - 20, k), lerp(-74, -16 - wind * 44, k) + fl(k)];
    const [x1, y1] = tail(0.5), [x2, y2] = tail(1);
    g.beginPath(); g.moveTo(7, -77); g.lineTo(-7, -78); g.quadraticCurveTo(x1 - 5, y1 - 10, x2, y2 - 6);
    g.lineTo(x2 + 5, y2 + 7); g.lineTo(x2 + 1, y2 + 17); g.quadraticCurveTo(x1 + 8, y1 + 24, lerp(8, -4, wind), -32); g.lineTo(11, -58); g.closePath(); fill('#4f8060'); ink(O);
    g.beginPath(); g.moveTo(x2 + 4, y2 + 11); g.quadraticCurveTo(x1 + 6, y1 + 17, -2, -38); g.lineTo(3, -52); g.quadraticCurveTo(x1 + 4, y1 + 6, x2 + 4, y2 + 11); fill('#33573f');
    }
    // gear box and scabbard
    g.save(); g.translate(-3, -40); g.rotate(0.35 + air * 0.2); box(-26, -6, 32, 12, '#7c8482', 3); line(-20, 0, 0, 0, 2.4, '#c3c9c5'); g.restore();
    leg(swing * 0.75 - tuck * 0.15, running * (0.5 - 0.5 * Math.cos(phase)) + tuck * 0.5, '#ece6d4');
    // torso
    poly([-9, -74, 8, -75, 10, -42, -8, -40]); fill('#a0713f'); ink(O); line(-8, -50, 10, -52, 3, '#4a2e1c'); line(4, -73, 8, -44, 2.4, '#4a2e1c');
    // shoulder cape
    if (cloak) {
    g.beginPath(); g.moveTo(-9, -80); g.lineTo(8, -80); g.quadraticCurveTo(15, -68, 10, -57); g.quadraticCurveTo(-2, -52, -14, -58); g.quadraticCurveTo(-15, -72, -9, -80); fill('#5c9069'); ink(O);
    at(-2, -66, () => crest(0.17, '#ece5d3', '#26382c'));
    } else at(-1, -62, () => crest(0.16, '#ece5d3', '#4a2e1c'));
    // head in a hood
    g.save(); g.translate(0, -78); g.scale(0.9, 0.9); g.translate(0, 78);
    oval(3, -90, 11, 12, skin); ink(O); oval(8.5, -90, 1.5, 2.4, INK);
    if (hood) {
    g.beginPath(); g.moveTo(12, -98); g.quadraticCurveTo(7, -97, 6, -90); g.quadraticCurveTo(4, -82, 8, -77); g.quadraticCurveTo(-8, -74, -12, -84); g.quadraticCurveTo(-17, -96, -7, -103); g.quadraticCurveTo(4, -110, 12, -98); fill('#5c9069'); ink(O);
    g.beginPath(); g.moveTo(12, -97); g.quadraticCurveTo(7, -97, 5, -92); g.quadraticCurveTo(6, -99, 12, -97); fill('#2a2019');
    } else {
      g.beginPath(); g.moveTo(14, -97); g.quadraticCurveTo(5, -99, 1, -91); g.quadraticCurveTo(-2, long ? -70 : -80, -8, long ? -66 : -81); g.quadraticCurveTo(-16, -92, -7, -103); g.quadraticCurveTo(8, -110, 14, -97); g.closePath(); fill(hair); ink(O);
    }
    g.restore();
    // arm and blade
    const aa = lerp(0.35 - swing * 0.6, 1.25, air), hx = 1 + Math.sin(aa) * 25, hy = -70 + Math.cos(aa) * 25;
    if (blade) {
      const ba = lerp(0.9, 2.5 - speed * 0.4, air);
      g.save(); g.translate(hx, hy); g.rotate(-ba + Math.PI / 2); poly([4, -2.6, 50, -2.6, 56, 2.6, 4, 2.6]); fill('#e3e8e6'); ink(2.6); for (let i = 1; i < 5; i++) line(4 + i * 10, -2, 7 + i * 10, 2, 1.4, '#8b9492'); box(-5, -3.4, 10, 7, '#3a3f3e', 2.4); g.restore();
    }
    for (const [lw, c] of [[11, INK], [5.5, '#a0713f']]) { g.beginPath(); g.moveTo(0, -70); g.lineTo(hx, hy); ink(lw, c); }
    oval(hx, hy, 4, 4, skin);
    g.restore();
  };

  // Classmates and colleagues. Numbers are not headcounts.
  const SKIN = ['#d9a273', '#b87d52', '#e8c09c', '#8f5c3b', '#cf9465'], HAIR = ['#211713', '#4b2d1a', '#15120f', '#8a5a2b', '#39241a'];
  const CREW = {
    1: { cadets: true, at: [[2185, 455], [2232, 455], [2362, 455], [2412, 455]] },
    2: { cadets: true, at: [[3998, 474], [4046, 471]] },
    3: { at: [[6036, 505], [6160, 505], [6204, 505]] },
    4: { at: [[7418, 250], [7452, 250], [7552, 250]] },
    6: { at: [[11600, 420], [11645, 420], [11765, 420], [11812, 420]] },
    7: { at: [[13622, 0], [13774, 0]] },
  };
  const crew = (S, t) => {
    for (const k in CREW) {
      const near = Math.abs(S.x - STOPS[k]);
      if (near > 1700) continue;
      CREW[k].at.forEach(([x, y], i) => {
        const q = rng(x), n = Math.floor(q() * 5);
        figure({ X: x, Y: (y || trackAt(x).y) + 1, d: S.x >= x ? 1 : -1, t: t + i * 2.1, rot: Math.sin(t * 0.9 + i * 2) * 0.012, cloak: !CREW[k].cadets, hood: i % 3 === 2 && !CREW[k].cadets, long: q() > 0.5, skin: SKIN[n], hair: HAIR[(n + i) % 5], size: 1.16 + q() * 0.14 });
      });
    }
  };

  J.people = { figure, crew };
})(window.Journey ??= {});
