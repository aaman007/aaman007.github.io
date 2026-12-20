/* The words: intro, the panel at each stop, the first hint and the Read view. */
((J) => {
  'use strict';

  const { STOPS } = J.track;
  const { app } = J;
  const { $, articles, me, title, panel, touch } = app;
  let refocus = null; // control to focus again after a trip it started

  app.show = (i) => {
    if (app.shown === i) return;
    app.shown = i;
    if (i > 0) {
      const copy = articles[i].cloneNode(true);
      copy.removeAttribute('id');
      $('panel-body').replaceChildren(copy);
      $('panel-body').scrollTop = 0;
    }
    $('next').hidden = i === app.LAST;
    if (i < app.LAST) $('next').textContent = `Next: ${articles[i + 1].dataset.rail || articles[i + 1].dataset.short}`;
    history.replaceState(null, '', i ? `#${articles[i].id}` : location.pathname + location.search);
  };

  const setAway = (el, away) => { el.classList.toggle('away', away); el.inert = away; };

  app.updatePanels = () => {
    const i = app.nearest(), { fight } = app, close = !fight && !app.guarded(i) && Math.abs(STOPS[i] - me.x) < 240;
    if (close && (!me.trip || me.trip.stop === i)) {
      app.show(i);
      if (Math.abs(STOPS[i] - me.x) < 60) app.seen.add(i);
    }
    // On tall screens the words have their own half of the screen and stay put.
    const tall = app.isTall();
    setAway(title, !!fight || !(app.shown === 0 && (close || tall)));
    setAway(panel, !!fight || !(app.shown > 0 && (close || tall)) || (close && !me.trip && i === 0));
    $('cue').hidden = !!fight || Math.abs(me.x - STOPS[0]) > 60;
  };

  $('cue').textContent = touch.matches ? 'Drag or hold an arrow to travel' : 'Scroll or hold an arrow key to travel. You stop at every section.';

  app.forgetFocus = () => { refocus = null; };
  app.restoreFocus = () => {
    if (refocus && document.activeElement === document.body && !refocus.hidden) refocus.focus({ preventScroll: true });
    refocus = null;
  };
  for (const [id, step] of [['next', 1], ['prev', -1]]) $(id).addEventListener('click', () => { app.travel(app.shown + step); refocus = $(id); });

  // ---------------------------------------------------------------- read view
  app.setReading = (on) => {
    if (on === app.reading) return;
    if (on && app.fight) { app.endFight(); me.off = app.after = null; me.x = STOPS[Math.max(0, app.shown)]; me.v = 0; }
    if (on && app.playing) app.setPlaying(false);
    app.reading = on;
    document.body.classList.toggle('reading', on);
    app.stage.hidden = on;
    $('toggle-read').setAttribute('aria-pressed', String(on));
    app.letGo();
    if (!on) { app.run(); return; }
    app.pause();
    if (app.shown > 0) articles[app.shown].scrollIntoView(); else scrollTo(0, 0);
  };
  articles.forEach((a) => { a.style.scrollMarginTop = '80px'; });
  $('toggle-read').addEventListener('click', () => app.setReading(!app.reading));
  document.querySelector('[data-read]').addEventListener('click', () => app.setReading(true));
})(window.Journey ??= {});
