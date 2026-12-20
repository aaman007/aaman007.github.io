/* The plane you travel over: towns, forest, sea, Dublin and the hill. */
((J) => {
  'use strict';

  const { clamp, lerp, smooth, rng, mix } = J.maths;
  const { g, INK, poly, ink, fill, box, line, oval } = J.pen;
  const { STOPS, WALLS, DOCK_A, DOCK_B, ANCHORS, trackAt } = J.track;
  const { giantTree, leaves } = J.plants;
  const { house, spire, university, terrace, church } = J.buildings;
  const { wallBehind, bigWall } = J.walls;
  const { NEAR, shipAt, water } = J.sea;
  const { flare, banners } = J.signs;
  const { crew } = J.people;
  const { drawResidents } = J.residents;
  const { foes } = J.fightView;

  const groundTop = (x) => (x < 12750 ? 740 : trackAt(x).y); // the last stretch is the track itself

  const mainPlane = (S, t) => {
    const see = (a, b) => b > S.wl - 40 && a < S.wr + 40;
    const span = (a, b, y, c) => {
      if (!see(a, b)) return;
      const l = Math.max(a, S.wl - 10), r = Math.min(b, S.wr + 10);
      box(l, y, r - l, 910 - y, c); line(l, y, r, y, 5);
      for (let row = 0; row < 4; row++) for (let x = Math.floor(l / 64) * 64 + row * 23; x < r - 40; x += 64) { const q = rng(x * 3 + row), yy = y + 18 + row * 23 + q() * 8; if (x > l) line(x, yy, x + 16 + q() * 30, yy, 2.6, 'rgba(15,12,10,.32)'); }
    };

    for (const w of WALLS) if (see(w[0] - 800, w[0])) wallBehind(w, S.light.fog);

    // ---- towns: spires at every cable anchor, houses between
    const town = (a, b, lit, skip) => {
      if (!see(a, b)) return;
      for (const [ax, ay] of ANCHORS) if (ax > a && ax < b && see(ax - 60, ax + 60)) spire(ax, ay, ax, lit);
      for (let x = a + 10, i = 0; x < b - 200; i++) {
        const w = 190 + rng(x * 3 + 1)() * 60;
        if (!skip(x + w / 2) && see(x - 30, x + w + 30)) house(x, x * 3 + 1, { w, lit });
        x += w + 24 + rng(x + 2)() * 40;
      }
    };
    town(-900, 2870, false, (x) => Math.abs(x - 600) < 190 || (x > 1960 && x < 2640));
    if (see(440, 760)) house(465, 12, { w: 270, ridge: 500 });
    if (see(2030, 2600)) university();
    town(5140, 7320, true, (x) => Math.abs(x - 6100) < 215);
    if (see(5920, 6290)) house(5955, 21, { w: 290, ridge: 505, lit: true });
    span(-900, 2880, 800, '#6d5c49'); span(5120, 7340, 800, '#43384a');

    // ---- forest
    if (see(3100, 4900)) {
      for (const [ax] of ANCHORS) if (ax > 3140 && ax < 4860) giantTree(ax, 130, ax);
      for (const x of [3250, 3690, 4560]) giantTree(x, 92, x);
      giantTree(4240, 170, 77);
      // the branch at the stop
      g.beginPath(); g.moveTo(4190, 560); g.quadraticCurveTo(4120, 500, 3960, 462); g.lineTo(3940, 470); g.quadraticCurveTo(4080, 490, 4120, 528); g.quadraticCurveTo(4160, 560, 4180, 620); g.closePath();
      g.beginPath(); g.moveTo(4196, 500); g.quadraticCurveTo(4100, 462, 3930, 474); g.lineTo(3926, 484); g.quadraticCurveTo(4090, 492, 4186, 580); g.closePath(); fill('#6a5238'); ink(5);
      leaves(3925, 468, 6, 8, '#3d6a3e', '#6a9850');
      for (let x = 3150, i = 0; x < 4860; x += 150, i++) if (see(x - 200, x + 200)) leaves(x, 14 + (i % 3) * 12, 9, i + 40, '#2f5a3a', '#4f8347');
      for (const [ax, ay] of ANCHORS) if (ax > 3140 && ax < 4860) { poly([ax + 30, ay + 26, ax + 150, ay - 34, ax + 152, ay - 24, ax + 40, ay + 66]); fill('#5b4631'); ink(4.5); leaves(ax + 150, ay - 34, 5, ax, '#37633b', '#5f9049'); }
    }
    span(3120, 4880, 792, '#3a4f30');
    if (see(3100, 4900)) for (let x = Math.max(3130, Math.floor(S.wl / 26) * 26); x < Math.min(4870, S.wr); x += 26) { const r = rng(x + 3); poly([x, 796, x + 5, 770 - r() * 22, x + 11, 796]); fill('#4f7040'); }

    // ---- beach, pier, sea, quay
    if (see(7600, 8700)) {
      poly([7650, 910, 7650, 764, 8000, 752, 8300, 742, 8480, 775, 8660, 850, 8660, 910]); fill('#dcc592'); g.beginPath(); g.moveTo(7650, 764); g.lineTo(8000, 752); g.lineTo(8300, 742); g.lineTo(8480, 775); g.lineTo(8660, 850); ink(5);
      for (let i = 0; i < 22; i++) { const r = rng(i + 800), x = 7700 + r() * 680, y = 785 + r() * 80; line(x, y, x + 22, y, 2.5, 'rgba(110,80,40,.35)'); }
    }
    water(S, t, 8480, 10730, 764, false);
    if (see(8280, 8720)) {
      poly([8290, 742, 8440, 690, 8690, 690, 8690, 706, 8444, 706, 8300, 754]); fill('#7a5a3b'); ink(5);
      for (const x of [8450, 8530, 8610, 8680]) box(x, 700, 13, 170, '#5d432c', 4);
    }
    const ship = clamp(S.x, DOCK_A, DOCK_B);
    if (see(ship - 300, ship + 320)) shipAt(ship, t);
    foes(S, t, true); // waist-deep, so the near waves cover its legs
    water(S, t, 8480, 10730, NEAR, true);

    // ---- Dublin
    if (see(10640, 12700)) {
      for (const [ax, ay] of ANCHORS) if (ax > 10760 && ax < 12750) church(ax, ay);
      for (let x = 10830, i = 0; x < 12420; x += 172, i++) {
        const perch = x < 11715 && x + 172 > 11685;
        if (see(x, x + 170)) terrace(x, perch || (x > 11500 && x < 11860) ? 420 : 450 + rng(i + 60)() * 70, i + 300);
      }
      box(10690, 690, 2110, 220, '#8b8a82'); line(10690, 692, 12800, 692, 5);
      for (let y = 730, k = 0; y < 900; y += 42, k++) { line(10690, y, 12800, y, 2.5, 'rgba(25,30,30,.4)'); for (let x = 10690 + (k % 2) * 45; x < 12800; x += 90) if (see(x, x)) line(x, y, x, y + 42, 2.5, 'rgba(25,30,30,.3)'); }
      for (const x of [10790, 11250, 11980]) { line(x, 690, x, 560, 7, '#23302c'); line(x - 18, 578, x + 18, 578, 5, '#23302c'); for (const s of [-18, 18]) { oval(x + s, 566, 9, 12, '#f2e3a8'); ink(3.5); } }
    }

    // ---- sand, then the last hill
    if (S.wr > 12380) {
      g.beginPath(); const l = Math.max(12380, S.wl - 10), r = S.wr + 10; g.moveTo(l, 910);
      for (let x = l; x <= r; x += 12) g.lineTo(x, x < 12750 ? lerp(900, 740, smooth((x - 12380) / 370)) : groundTop(x));
      g.lineTo(r, 910); g.closePath();
      const gr = g.createLinearGradient(S.wl, 0, S.wr, 0), k = (x) => smooth((x - 14600) / 500);
      for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, mix('#a9a6b4', '#7f9c52', k(lerp(S.wl, S.wr, i / 6))));
      g.fillStyle = gr; g.fill();
      g.beginPath(); for (let x = l; x <= r; x += 12) g.lineTo(x, x < 12750 ? lerp(900, 740, smooth((x - 12380) / 370)) : groundTop(x)); ink(5);
      for (let x = Math.floor(Math.max(12800, S.wl) / 90) * 90; x < Math.min(14500, S.wr); x += 90) { const q = rng(x); const y = groundTop(x) + 24 + q() * 90; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 50, y - 10, x + 110, y); ink(3, 'rgba(50,55,90,.35)'); }
      for (let x = Math.floor(Math.max(14840, S.wl) / 22) * 22; x < S.wr; x += 22) { const q = rng(x + 9), y = groundTop(x); const sway = Math.sin(t * 1.6 + x * 0.02) * 5; poly([x, y + 4, x + 4 + sway, y - 14 - q() * 18, x + 9, y + 4]); fill('#5d7d3c'); if (q() > 0.82) oval(x + 12, y + 14 + q() * 40, 4, 4, q() > 0.5 ? '#f4efd9' : '#e8c24c'); }
    }
    if (see(15560, 16300)) {
      const x = 15930, y = groundTop(15930);
      g.beginPath(); g.moveTo(x - 50, y + 10); g.bezierCurveTo(x - 14, y - 60, x - 34, y - 150, x - 40, y - 240); g.lineTo(x + 26, y - 250); g.bezierCurveTo(x + 22, y - 130, x + 24, y - 60, x + 66, y + 10); g.closePath(); fill('#5f4731'); ink(6);
      line(x - 14, y - 190, x - 110, y - 290, 18, INK); line(x - 14, y - 190, x - 110, y - 290, 9, '#5f4731'); line(x + 8, y - 200, x + 110, y - 300, 18, INK); line(x + 8, y - 200, x + 110, y - 300, 9, '#5f4731');
      leaves(x, y - 335, 5, 12, '#54803f', '#8cb055'); leaves(x, y - 300, 13, 5, '#54803f', '#8cb055'); leaves(x - 16, y - 380, 9, 6, '#54803f', '#9cbd5d');
    }

    WALLS.forEach((w, i) => { if (see(w[0] - 20, w[1] + 20)) bigWall(w, i); });
    STOPS.forEach((x, i) => { if (i) flare(S, i, x + (i === 5 ? 250 : 105), trackAt(x).y, S.seen.has(i), t); });
    // people and signs stand on the roofs, titans in the street in front of them
    banners(S, t);
    crew(S, t);
    drawResidents(S, t);
    foes(S, t, false);
  };

  J.ground = { mainPlane };
})(window.Journey ??= {});
