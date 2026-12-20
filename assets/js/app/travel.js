/* Moving along the track: trips to a stop, free travel, and stopping at each one. */
((J) => {
  'use strict';

  const { STOPS, X_MIN, X_MAX } = J.track;
  const { app } = J;
  const { $, me, held, still } = app;

  app.PACE = 400; // top speed under your own steam, in world units a second
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  const start = (i) => {
    const boarding = me.off && app.after?.sea ? 0.45 : 0;  // the ship waits for you, and a moment more
    const least = me.off && !boarding ? 2.2 : 0;          // time to fly back to the track
    me.trip = { boarding, stop: i, from: me.x, to: STOPS[i], t: 0, dur: Math.max(least, Math.min(4.6, 0.6 + Math.abs(STOPS[i] - me.x) / 470)) };
  };

  let cutTimer = 0;
  const cut = (fn) => {
    $('veil').classList.add('on');
    clearTimeout(cutTimer);
    app.cutting = true;
    cutTimer = setTimeout(() => { app.cutting = false; fn(); $('veil').classList.remove('on'); }, still.matches ? 0 : 280);
  };

  // Go to the very beginning, then set out for the first stop.
  app.startOver = (ready) => {
    const go = () => { ready(); me.off = null; app.after = null; me.trip = null; me.x = STOPS[0]; me.v = 0; app.travel(1); };
    if (Math.abs(me.x - STOPS[0]) < 60) go(); else cut(go);
  };

  app.travel = (i) => {
    i = Math.max(0, Math.min(app.LAST, i));
    if (app.cutting) { clearTimeout(cutTimer); app.cutting = false; $('veil').classList.remove('on'); } // changed your mind
    if (app.reading) app.setReading(false);
    if (app.fight) app.endFight();
    const to = STOPS[i];
    me.v = 0;
    if (still.matches) cut(() => { me.trip = null; me.x = app.guarded(i) ? to - J.fight.GAP : to; if (app.guarded(i)) app.meetTitans(i); });
    else if (Math.abs(to - me.x) > 2300) cut(() => { me.off = null; app.after = null; me.x = to - (to > me.x ? 820 : -820); start(i); }); // far away: cut, then arrive from close by
    else start(i);
  };

  app.cancelTrip = () => {
    if (me.trip?.boarding > 0) return; me.trip = null; me.caught = null; me.idle = 0; app.forgetFocus(); };

  // Every stop is a checkpoint: you cannot fly past one by accident. Going on
  // takes a fresh press, drag or scroll.
  app.catchAtStop = (before) => {
    if (me.x === before) return;
    const i = STOPS.findIndex((x) => (before < x && me.x >= x) || (before > x && me.x <= x));
    if (i < 0) return;
    me.x = STOPS[i]; me.v = 0; me.idle = 0;
    me.caught = { at: performance.now(), wheel: performance.now() };
    app.letGo(); app.drag = null;
  };

  app.moveTo = (x) => { if (!(me.trip?.boarding > 0)) me.x = Math.max(X_MIN, Math.min(X_MAX, x)); };

  const followTrip = (dt, before) => {
    const T = me.trip;
    if (T.boarding > 0) {
      me.v = 0;
      if (!me.off || Math.hypot(me.off.x, me.off.y) < 8) T.boarding -= dt;
      return;
    }
    T.t = Math.min(1, T.t + dt / T.dur);
    me.x = T.from + (T.to - T.from) * ease(T.t);
    me.v = dt ? (me.x - before) / dt : 0;
    if (T.t < 1) return;
    me.x = T.to; me.trip = null; me.v = 0;
    app.updatePanels();
    app.restoreFocus();
  };

  const coast = (dt, before) => {
    const want = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    if (want) { me.v += (want * app.PACE - me.v) * Math.min(1, dt * 3.2); me.idle = 0; }
    else if (!app.drag) me.v *= Math.exp(-dt * 2.2);
    if (!app.drag) app.moveTo(me.x + me.v * dt);
    app.catchAtStop(before);
    if (want || app.drag || me.caught || Math.abs(me.v) >= 60) return;
    // Let go near a stop and the scout lands on it: one ahead, or one you clearly meant
    me.idle += dt;
    const i = app.nearest(), gap = (STOPS[i] - me.x) * me.dir;
    if (me.idle > 0.25 && Math.abs(gap) > 1 && gap > -40 && gap < 330 && !still.matches) start(i);
  };

  // After a fight you are not on the track. Fly back to it from wherever you
  // are, at whatever speed you had: a spring with no bounce.
  const rejoin = (dt) => {
    const o = me.off, boarding = me.trip?.boarding > 0;
    const over = boarding && Math.abs(o.x) > 110 ? -190 : 0; // up and over the rail, then down onto the deck
    for (const [at, v, pull, goal] of [['x', 'vx', 2.8, 0], ['y', 'vy', boarding ? 5 : 3.8, over]]) {
      const gap = o[at] - goal, push = (o[v] + pull * gap) * dt, fade = Math.exp(-pull * dt);
      o[at] = goal + (gap + push) * fade; o[v] = (o[v] - pull * push) * fade;
    }
    o.age += dt;
    if (Math.hypot(o.x, o.y) < 0.4 && Math.hypot(o.vx, o.vy) < 4) me.off = null;
  };

  app.advance = (dt) => {
    const before = me.x;
    if (me.trip) followTrip(dt, before); else coast(dt, before);
    if (me.off) rejoin(dt);
    const v = me.v + (me.off ? me.off.vx : 0);
    if (Math.abs(v) > (me.off ? 40 : 12)) me.dir = v > 0 ? 1 : -1;
  };
})(window.Journey ??= {});
