/* The three walls. */
((J) => {
  'use strict';

  const { lerp, rng } = J.maths;
  const { g, INK, poly, ink, fill, box, line, oval, at, crest } = J.pen;

  const wallBehind = ([a, , top], fog) => {
    const q = (t, v) => [lerp(a + 6, a - 760, t), lerp(lerp(top, 800, v), lerp(470, 640, v), t)];
    poly([...q(0, 0), ...q(1, 0), ...q(1, 1), ...q(0, 1)]);
    const gr = g.createLinearGradient(a - 760, 0, a, 0); gr.addColorStop(0, fog.replace('rgb', 'rgba').replace(')', ',0)')); gr.addColorStop(0.45, fog); gr.addColorStop(1, '#8b8270'); g.fillStyle = gr; g.fill();
    for (let i = 1; i < 14; i++) line(...q(0, i / 14), ...q(0.75, i / 14), 2, 'rgba(35,30,22,.28)');
    for (let i = 0; i < 7; i++) { const t = 1 - Math.pow(0.72, i + 0.6); line(...q(t, 0), ...q(t, 1), 9 * (1 - t) + 2, 'rgba(45,38,28,.4)'); }
    line(...q(0, 0), ...q(0.55, 0), 5, 'rgba(21,18,14,.6)');
  };

  const bigWall = ([a, b, top], i) => {
    const w = b - a, base = 930;
    box(a, top, w, base - top, '#a39a87');
    box(a, top, w * 0.24, base - top, '#857c6c');
    const r = rng(i * 91 + 5);
    g.save(); g.beginPath(); g.rect(a, top, w, base - top); g.clip();
    for (let y = top + 40, k = 0; y < base; y += 40, k++) {
      line(a, y, b, y, 2.5, 'rgba(35,30,22,.45)');
      for (let x = a + (k % 2 ? 0 : 38); x < b; x += 76) line(x, y, x, y + 40, 2.5, 'rgba(35,30,22,.38)');
    }
    for (let k = 0; k < 14; k++) box(a + Math.floor(r() * (w / 38)) * 38, top + Math.floor(r() * 14) * 40, 76, 40, r() > 0.5 ? 'rgba(255,245,215,.14)' : 'rgba(30,25,20,.14)');
    for (let k = 0; k < 6; k++) { const x = a + r() * w; line(x, top + 30, x + (r() - 0.5) * 10, top + 120 + r() * 220, 7, 'rgba(50,45,35,.2)'); }
    g.restore();
    for (const x of [a, b - 34]) { box(x, top + 24, 34, base - top, '#8f8675', 4.5); }
    at((a + b) / 2, top + 190, () => crest(1.9, '#7c7363', '#4d463b'));
    box(a - 16, top, w + 32, 30, '#b9b09b', 5); line(a - 14, top + 20, b + 14, top + 20, 3, 'rgba(35,30,22,.5)');
    line(a, top + 30, a, base, 5, INK); line(b, top + 30, b, base, 5, INK);
    if (i === 2) {
      // rails and a wall gun on the outermost wall
      at(b - 76, top, () => {
        box(-36, -14, 66, 14, '#4d3a29', 4); oval(-20, 0, 13, 13, '#3a2d21'); ink(4); oval(16, 0, 13, 13, '#3a2d21'); ink(4);
        g.save(); g.translate(0, -24); g.rotate(-0.12); poly([-36, -14, 64, -9, 70, -12, 70, 12, 64, 9, -36, 14]); fill('#4a4d4c'); ink(4); box(-20, -14, 8, 28, '#6b6f6d', 3); g.restore();
      });
    }
  };

  J.walls = { wallBehind, bigWall };
})(window.Journey ??= {});
