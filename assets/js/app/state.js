/* What the page knows: where you are, what is open, and the elements it uses.
   The other app files add their actions to this object. */
((J) => {
  'use strict';

  const { STOPS } = J.track;
  const $ = (id) => document.getElementById(id);
  const articles = [...document.querySelectorAll('.story .region')]; // the words live in index.html

  const app = {
    $, articles,
    labels: articles.map((a) => [a.dataset.short, a.dataset.years]),
    LAST: STOPS.length - 1,
    stage: $('stage'), canvas: $('world'), title: $('title'), panel: $('panel'),
    still: matchMedia('(prefers-reduced-motion: reduce)'),
    touch: matchMedia('(hover: none)'),

    me: { x: STOPS[0], v: 0, dir: 1, trip: null, idle: 0, caught: null, off: null },
    seen: new Set([0]),
    open: new Set([0]),   // stops whose titans are down
    held: { left: false, right: false },
    drag: null,
    cutting: false,       // the screen is fading over to somewhere else
    shown: -1,            // stop whose text is in the panel
    reading: false,
    playing: false,       // Play mode: titans are about, and guard each stop until they are down
    threat: 0,            // 0..1, how far the titans have faded in
    fight: null,
    after: null,          // a fight just left, while its dust settles
    gone: new Set(),      // titans along the track that you have beaten

    guarded: (i) => app.playing && !app.open.has(i),
    nearest: () => STOPS.reduce((best, x, i) => (Math.abs(x - app.me.x) < Math.abs(STOPS[best] - app.me.x) ? i : best), 0),
    isTall: () => innerWidth <= innerHeight,
    focusAt: () => (app.isTall() || innerHeight < 560 ? 0.42 : 0.35), // where the scout sits across the screen
  };

  J.app = app;
})(window.Journey ??= {});
