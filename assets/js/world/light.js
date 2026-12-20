/* Sky, fog and tint along the track, and how backdrops fade into each other. */
((J) => {
  'use strict';

  const { clamp, smooth, mix } = J.maths;
  const { X_MIN, X_MAX } = J.track;

  // Sky and tint at key positions: [x, top, middle, low, fog, tint]
  const LIGHT = [
    [600, '#2c2430', '#8a3d2c', '#e39a4c', '#c07a45', '#ffd2a1'],
    [2300, '#5d7d8c', '#c9b98d', '#f5deaa', '#d8c496', '#fff0d2'],
    [4100, '#17352a', '#4c7a55', '#b9c98a', '#6f9468', '#cfe6bd'],
    [6100, '#232a4b', '#7c4d68', '#ee9563', '#8b5c6b', '#d9b2bd'],
    [7500, '#3c7fa9', '#8fbfcc', '#f0efd9', '#b9d3d2', '#ffffff'],
    [9500, '#2783ba', '#83c6dc', '#e6f6ee', '#b4dde2', '#ffffff'],
    [11700, '#6f8791', '#a5b5b3', '#dde0d1', '#b3bfb9', '#e3ebe4'],
    [12900, '#141c3c', '#31457a', '#6d7ea4', '#2e3f6b', '#8fa2cf'],
    [13700, '#04071a', '#10224c', '#3d74a6', '#1a3565', '#86a6dc'],
    [15000, '#4f86ab', '#b5c6bb', '#ffdf9c', '#e3cf9f', '#fff0d0'],
    [15700, '#5fa0c4', '#bcd6cb', '#ffe6a8', '#ebdcae', '#fff6e2'],
  ];
  const lightAt = (x) => {
    x = clamp(x, X_MIN, X_MAX);
    let i = LIGHT.findIndex((l) => x <= l[0]);
    if (i <= 0) i = 1;
    const a = LIGHT[i - 1], b = LIGHT[i], t = smooth((x - a[0]) / (b[0] - a[0]));
    return { top: mix(a[1], b[1], t), mid: mix(a[2], b[2], t), low: mix(a[3], b[3], t), fog: mix(a[4], b[4], t), tint: mix(a[5], b[5], t) };
  };

  // Backdrop presence: fades between scenes while a wall is passing by.
  const during = (x, a, b, f = 200) => smooth((x - a + f) / (2 * f)) * smooth((b + f - x) / (2 * f));

  J.light = { lightAt, during };
})(window.Journey ??= {});
