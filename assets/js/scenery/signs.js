/* What marks a stop: green smoke and a named banner. */
((J) => {
  'use strict';

  const { clamp, smooth } = J.maths;
  const { g, INK, ink, fill, line, oval, puff } = J.pen;
  const { STOPS, DOCK_A, DOCK_B, trackAt } = J.track;

  // Signal smoke marks every stop. Green until visited.
  const left = STOPS.map(() => null);
  const flare = (S, i, x, y, seen, t) => {
    left[i] = left[i] === null ? (seen ? 0 : 1) : Math.max(0, seen ? left[i] - 0.012 : 1);
    if (!left[i]) return;
    if (x < S.wl - 320 || x > S.wr + 320) return;
    const c = '#79d24f', a = 0.62 * left[i];
    for (let k = 0; k < 30; k++) {
      const p = (k + ((t * 0.7) % 1)) / 30, yy = y - 20 - p * (y + 60);
      puff(x + p * p * 150 + Math.sin(p * 7 + t * 0.6 + i) * 16 * p, yy, 13 + p * 46, c, a * (1 - p * 0.45) * smooth(p * 12));
    }
    if (!seen) { puff(x, y - 22, 44, '#e6ffd0', 0.8); oval(x, y - 22, 5, 5, '#ffffff'); }
  };

  // A named banner at every stop, so a place reads before its panel opens.
  const POLES = [null, [2120, 455], [4190, 560], [5990, 505], [7374, 250], null, [11548, 420], [13530, 0], [15590, 0]];
  const banners = (S, t) => {
    const ship = clamp(S.x, DOCK_A, DOCK_B);
    (S.labels || []).forEach(([name, years], i) => {
      if (!i) return;
      const [x, y0] = i === 5 ? [ship + 262, 672] : POLES[i], y = y0 || trackAt(x).y;
      if (x < S.wl - 260 || x > S.wr + 260) return;
      const h = i === 2 ? 190 : 0, top = y - 246 - h;
      g.font = "600 30px 'Grenze Gotisch', Georgia, serif"; g.textAlign = 'center';
      const w = Math.max(130, g.measureText(name).width + 44), f = (k) => Math.sin(t * 1.7 + k * 2.4 + i) * 3;
      if (i !== 2) { line(x, y, x, top - 14, 11, INK); line(x, y, x, top - 14, 5, '#6b4a2e'); oval(x, top - 18, 6, 6, '#d9b25a'); ink(3); }
      line(x - w / 2 - 8, top, x + w / 2 + 8, top, 10, INK); line(x - w / 2 - 8, top, x + w / 2 + 8, top, 5, '#6b4a2e');
      g.beginPath(); g.moveTo(x - w / 2, top); g.lineTo(x + w / 2, top); g.lineTo(x + w / 2 + f(1), top + 88); g.lineTo(x + f(0.5), top + 74); g.lineTo(x - w / 2 + f(0), top + 88); g.closePath(); fill('#2c4a37'); ink(4.5);
      g.fillStyle = '#f2ecdb'; g.fillText(name, x, top + 36);
      g.font = '22px Grenze, Georgia, serif'; g.fillStyle = '#b9dc92'; g.fillText(years, x, top + 62);
    });
  };

  J.signs = { flare, banners };
})(window.Journey ??= {});
