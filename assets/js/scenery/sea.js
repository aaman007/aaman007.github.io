/* The ship and the water. */
((J) => {
  'use strict';

  const { rng } = J.maths;
  const { g, poly, ink, fill, box, line, oval, at, crest } = J.pen;

  const shipAt = (x, t) => {
    const bob = Math.sin(t * 1.3) * 4;
    at(x, 690 + bob, () => {
      g.rotate(Math.sin(t * 0.9) * 0.012);
      // masts and sails
      for (const [mx, h, sw] of [[-118, 430, 120], [64, 480, 140]]) {
        line(mx, 10, mx, -h, 10, '#5a4029');
        for (let i = 0; i < 2; i++) {
          const y = -h + 24 + i * 165, ww = sw * (0.78 + i * 0.2), hh = 146, bl = 30 + Math.sin(t + i) * 5;
          line(mx - ww / 2 - 10, y, mx + ww / 2 + 10, y, 7, '#5a4029');
          g.beginPath(); g.moveTo(mx - ww / 2, y); g.lineTo(mx + ww / 2, y); g.quadraticCurveTo(mx + ww / 2 + bl, y + hh / 2, mx + ww / 2 + 4, y + hh); g.quadraticCurveTo(mx + bl * 0.7, y + hh - 16, mx - ww / 2 + 4, y + hh); g.quadraticCurveTo(mx - ww / 2 + bl, y + hh / 2, mx - ww / 2, y); fill('#efe6cf'); ink(4.5);
          if (mx > 0 && i === 0) at(mx + 14, y + 72, () => crest(0.95, '#3d6146', '#efe6cf'));
        }
      }
      line(64, -480, 236, -10, 2.5); line(-118, -430, 64, -300, 2.5); line(-118, -430, -226, -20, 2.5);
      // hull
      g.beginPath(); g.moveTo(-236, -26); g.lineTo(-196, 0); g.lineTo(206, 0); g.quadraticCurveTo(250, -8, 296, -46); g.quadraticCurveTo(262, 60, 186, 130); g.lineTo(-190, 130); g.quadraticCurveTo(-232, 60, -236, -26); g.closePath(); fill('#6b452b'); ink(6);
      g.save(); g.clip(); for (let i = 1; i < 6; i++) line(-260, i * 21, 280, i * 21 - 5, 2.5, 'rgba(25,14,8,.5)'); box(-260, 0, 560, 13, '#c9a35c'); poly([-260, 60, 300, 60, 300, 140, -260, 140]); fill('rgba(25,12,8,.3)'); g.restore();
      for (let i = 0; i < 6; i++) { oval(-160 + i * 60, 38, 9, 9, '#1c1611'); ink(3.5, '#c9a35c'); }
    });
  };

  const swell = (x, t) => Math.sin(x * 0.02 + t * 1.6) * 6 + Math.sin(x * 0.047 - t * 2.1) * 4;

  const NEAR = 792; // the water line in front of the ship
  // Someone partly in the water: hidden below the surface, with foam around them.
  const dip = (x, feet, t, person) => {
    const y = NEAR + swell(x, t);
    if (feet <= y || x < 8480 || x > 10730) { person(); return; }
    g.save(); g.beginPath(); g.rect(x - 400, y - 1200, 800, 1200); g.clip(); person(); g.restore();
    for (const [w, a] of [[38, 0.9], [60 + Math.sin(t * 3) * 6, 0.45]]) { g.beginPath(); g.ellipse(x, y + 2, w, w * 0.17, 0, 0, Math.PI * 2); ink(4, `rgba(234,252,251,${a})`); }
  };

  const water = (S, t, a, b, y0, front) => {
    const l = Math.max(a, S.wl), r = Math.min(b, S.wr); if (l >= r) return;
    g.beginPath(); g.moveTo(l, 910);
    for (let x = l; x <= r + 14; x += 14) g.lineTo(Math.min(x, r), y0 + swell(x, t));
    g.lineTo(r, 910); g.closePath();
    const gr = g.createLinearGradient(0, y0, 0, 900); gr.addColorStop(0, front ? '#2f93b4' : '#2a83a8'); gr.addColorStop(1, '#0e4261'); g.fillStyle = gr; g.globalAlpha = front ? 0.94 : 1; g.fill(); g.globalAlpha = 1;
    g.beginPath(); for (let x = l; x <= r + 14; x += 14) g.lineTo(Math.min(x, r), y0 + swell(x, t)); ink(4, '#eafcfb');
    for (let k = 0; k < 26; k++) {
      const q = rng(k + (front ? 500 : 5)), x = l + ((q() * 900 + k * 130 + t * 18 - l + 1e6) % Math.max(1, r - l)), y = y0 + 26 + q() * 80;
      line(x, y, x + 30 + q() * 50, y, 2.6, 'rgba(225,250,250,.4)');
    }
  };

  J.sea = { NEAR, shipAt, swell, dip, water };
})(window.Journey ??= {});
