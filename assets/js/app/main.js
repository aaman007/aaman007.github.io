/* Starts everything: canvas size, the frame loop, and links to a stop. */
((J) => {
  'use strict';

  const { STOPS } = J.track;
  const { app, world } = J;
  const { $, me, canvas, panel, articles, still } = app;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (r.width * r.height)));
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  };
  new ResizeObserver(resize).observe(canvas);

  // World units between the left edge and the panel, for things that must not hide under it
  const roomBesidePanel = () => ((innerWidth - panel.offsetWidth - Math.min(44, Math.max(16, innerWidth * 0.03))) * 900) / canvas.clientHeight;

  let last = 0, clock = 3, raf = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0), calm = still.matches, tall = app.isTall();
    last = now;
    if (!$('map').open) {
      if (app.after) app.settleFight(dt);
      if (app.fight) app.stepFight(dt);
      else { app.advance(dt); app.checkGuards(); }
    }
    if (!calm) clock += dt;
    app.threat = calm ? +app.playing : Math.max(0, Math.min(1, app.threat + (app.playing ? dt : -dt) / 0.8));
    app.updatePanels();
    world.draw({
      w: canvas.width, h: canvas.height, t: clock, calm, tall,
      x: me.x, v: calm ? 0 : me.v, dir: me.dir, focus: app.focusAt(), room: tall ? 0 : roomBesidePanel(),
      seen: app.seen, labels: app.labels, fight: app.fight, gone: app.gone, threat: app.threat,
      off: me.off, after: app.after,
    });
  };
  app.run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  app.pause = () => { cancelAnimationFrame(raf); raf = 0; };

  const fromHash = () => articles.findIndex((a) => a.id === location.hash.slice(1));
  addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0 && !app.reading) app.travel(i); });
  const first = fromHash();
  if (first > 0) { me.x = STOPS[first]; for (let i = 0; i <= first; i++) app.seen.add(i); }
  app.stage.hidden = false;
  app.show(Math.max(0, first));
  resize();
  app.run();
})(window.Journey ??= {});
