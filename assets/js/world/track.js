/* The track the scout follows: stops, walls and cable anchors.
   Units are virtual: the world is always 900 units tall. */
((J) => {
  'use strict';

  const { TAU, clamp, lerp, smooth } = J.maths;

  // Stop positions, in story order.
  const STOPS = [600, 2300, 4100, 6100, 7500, 9500, 11700, 13700, 15700];
  const WALLS = [[2870, 3130, 196], [4870, 5130, 196], [7330, 7670, 250]];
  const DOCK_A = 8900, DOCK_B = 10500;

  // [x, y, how to travel to the next point]
  const PATH = [
    [600, 500, 'swing'], [2300, 455, 'swing'], [2870, 196, 'run'], [3130, 196, 'swing'],
    [4100, 470, 'swing'], [4870, 196, 'run'], [5130, 196, 'swing'], [6100, 505, 'swing'],
    [7330, 250, 'run'], [7670, 250, 'swing'], [8300, 742, 'run'], [8440, 690, 'run'],
    [DOCK_A, 690, 'boat'], [DOCK_B, 690, 'run'], [10760, 690, 'swing'], [11700, 420, 'swing'],
    [12750, 740, 'run'], [13700, 735, 'run'], [14700, 745, 'run'], [15700, 600, 'run'],
  ];
  const X_MIN = PATH[0][0], X_MAX = PATH[PATH.length - 1][0];

  const SEGS = PATH.slice(0, -1).map(([xa, ya, mode], i) => {
    const [xb, yb] = PATH[i + 1];
    const n = mode === 'swing' ? Math.max(1, Math.round((xb - xa) / 430)) : 1;
    return { xa, ya, xb, yb, mode, n };
  });

  const segY = (s, x) => {
    const t = clamp((x - s.xa) / (s.xb - s.xa));
    if (s.mode !== 'swing') return lerp(s.ya, s.yb, smooth(t));
    const env = smooth(t / 0.16) * smooth((1 - t) / 0.16);
    const base = lerp(s.ya, s.yb, t);
    const room = clamp((base - 110) / 330);
    return base + env * (-120 * room - 85 * room * Math.cos(TAU * t * s.n));
  };

  const anchorOf = (s, i) => {
    const w = (s.xb - s.xa) / s.n;
    const x = s.xa + (i + 0.62) * w;
    if (s.xa === 7670) return [7664, 290]; // the wall you just left
    return [x, Math.max(70, segY(s, s.xa + (i + 0.5) * w) - 270)];
  };
  const ANCHORS = SEGS.filter((s) => s.mode === 'swing')
    .flatMap((s) => Array.from({ length: s.n }, (_, i) => anchorOf(s, i)));

  const trackAt = (x) => {
    x = clamp(x, X_MIN, X_MAX);
    const s = SEGS.find((g) => x <= g.xb) || SEGS[SEGS.length - 1];
    const y = segY(s, x);
    const out = { x, y, mode: s.mode, stand: 1, slope: (segY(s, Math.min(s.xb, x + 4)) - segY(s, Math.max(s.xa, x - 4))) / 8 };
    if (s.mode === 'swing') {
      const t = clamp((x - s.xa) / (s.xb - s.xa), 0, 0.9999) * s.n;
      out.u = t % 1;
      out.anchor = anchorOf(s, Math.floor(t));
      out.stand = 1 - smooth((Math.min(x - s.xa, s.xb - x) - 6) / 60);
    }
    return out;
  };

  J.track = { STOPS, WALLS, DOCK_A, DOCK_B, X_MIN, X_MAX, ANCHORS, trackAt };
})(window.Journey ??= {});
