/* Play mode on the page: when a fight starts and ends, its controls and messages. */
((J) => {
  'use strict';

  const { STOPS, trackAt } = J.track;
  const { app, fight: rules } = J;
  const { $, me, canvas, stage, touch, still, labels } = app;
  const steer = { left: 0, right: 0, up: 0, down: 0, finger: null };
  app.steer = steer;

  const strikeKey = touch.matches ? 'Tap Strike' : 'Press Space';
  const low = (F) => (F.sea ? 'a leg' : 'an ankle');
  const NOTES = {
    start: (F) => `Titans guard ${labels[F.stop][0]}. ${touch.matches ? 'Drag to fly.' : 'Arrow keys fly, Space strikes.'} Cut ${low(F)} to bring it down, then the back of the neck.`,
    front: (F) => `It can see you. Get behind it, or cut ${low(F)} first.`,
    guarded: (F) => `It is covering its neck. Cut ${low(F)} to bring it down.`,
    far: () => 'Too far. Fly closer.',
    kneel: () => 'It is down on one knee. Go for the neck!',
    cracked: () => 'The armour cracked. Hit the neck again!',
    steam: () => 'Steam! Strike fast before it builds up.',
    caught: () => `Caught! ${strikeKey} again and again before you lose another life.`,
    freed: () => 'You broke free. Hit it now!',
    hit: () => 'That cost a life. Move when the arm goes back.',
    down: () => 'One down. Another is coming.',
    won: (F) => `${labels[F.stop][0]} is open.`,
    lost: () => 'You were beaten. Going again.',
  };

  const edges = () => { const k = canvas.height / 900, W = canvas.width / k, f = app.focusAt(); return [me.x - W * f, me.x + W * (1 - f)]; };

  app.meetTitans = (i) => {
    app.after = null; me.trip = null; me.v = 0; app.forgetFocus(); app.letGo(); app.drag = null;
    const [left, right] = edges(), who = J.residents.nearestIn(left, right, me.x, app.gone);
    app.fight = rules.begin(i, me.x, trackAt(me.x).y, left, right, who < 0 ? null : J.residents.wake(who));
    if (who >= 0) app.gone.add(who); // it is out fighting now
    if (me.off) { app.fight.p.x += me.off.x; app.fight.p.y += me.off.y; me.off = null; }
    $('fight').hidden = false; stage.classList.add('fighting');
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  };
  // The scene carries on from exactly where the fight stopped.
  app.endFight = () => {
    const F = app.fight, { p } = F;
    if (!still.matches) {
      rules.leave(F);
      me.off = { x: p.x - me.x, y: p.y + 55 - trackAt(me.x).y, vx: p.vx, vy: p.vy, air: p.grounded ? 0 : p.wet ? 0.45 : 1, rot: J.fightView.leanOf(p), age: 0 };
      me.dir = p.dir;
      app.after = F;
    }
    app.fight = null; app.letGo(); steer.finger = null;
    $('fight').hidden = true; stage.classList.remove('fighting');
  };
  app.settleFight = (dt) => { if (!rules.settle(app.after, dt)) app.after = null; };
  const win = () => { // fought or skipped, nobody is left standing about on that stretch
    const i = app.fight.stop;
    J.residents.between(STOPS[i - 1], STOPS[i]).forEach((k) => app.gone.add(k));
    app.open.add(i); app.endFight(); app.travel(i);
    if (app.open.size === STOPS.length) app.setPlaying(false); // all done: roam in peace
  };

  const heading = (F) => {
    if (!steer.finger) { const x = steer.right - steer.left, y = steer.down - steer.up, d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d }; }
    const r = canvas.getBoundingClientRect(), k = r.height / 900; // fly to the finger
    const dx = F.left + (steer.finger.x - r.left) / k - F.p.x, dy = (steer.finger.y - r.top) / k - F.p.y, d = Math.hypot(dx, dy), s = Math.min(1, d / 130);
    return d > 24 ? { x: (dx / d) * s, y: (dy / d) * s } : { x: 0, y: 0 };
  };

  const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
  app.stepFight = (dt) => {
    const F = app.fight;
    [F.left, F.right] = edges();
    rules.step(F, dt, heading(F));
    put('fight-note', NOTES[F.note](F));
    put('hearts', `Lives ${'♥'.repeat(F.hearts)}${'♡'.repeat(3 - F.hearts)}`);
    const lives = $('hearts'); // flash when one goes
    if (F.hearts < (F.shown ?? 3)) { lives.classList.remove('lost'); void lives.offsetWidth; lives.classList.add('lost'); }
    F.shown = F.hearts;
    put('foes', `Titans left ${F.waves - F.wave}`);
    if (F.over && F.time - F.overAt > (F.over === 'won' ? 0.9 : 1.8)) { if (F.over === 'won') win(); else { if (F.resident >= 0 && !F.wave) app.gone.delete(F.resident); app.meetTitans(F.stop); } }
  };

  // Are you close enough to a guarded stop, and heading for it?
  app.checkGuards = () => {
    if (app.cutting) return;
    const { trip } = me;
    const i = STOPS.findIndex((x, k) => app.guarded(k) && Math.abs(x - me.x) <= rules.GAP && (!trip || trip.stop === k || (me.x - x) * (trip.to - x) <= 0));
    if (i >= 0) app.meetTitans(i);
  };

  // Regular travel has no titans. Play always starts afresh: all of them back, every stop guarded.
  app.setPlaying = (on) => {
    app.playing = on;
    $('toggle-play').textContent = on ? 'Stop' : 'Play';
    $('toggle-play').setAttribute('aria-label', on ? 'Stop playing' : 'Play');
    if (!on) { if (app.fight) app.endFight(); return; }
    app.gone.clear(); app.open = new Set([0]);
    if (app.fight) app.endFight();
    if (app.reading) app.setReading(false);
  };
  const play = () => app.startOver(() => app.setPlaying(true)); // behind the cut, so nothing here attacks first

  app.strike = () => { if (app.fight) rules.strike(app.fight); };
  $('toggle-play').addEventListener('click', () => (app.playing ? app.setPlaying(false) : play()));
  document.querySelector('[data-play]').addEventListener('click', play);
  $('strike').addEventListener('pointerdown', app.strike);
  $('strike').addEventListener('click', (e) => { if (e.detail === 0) app.strike(); }); // keyboard
  $('skip').addEventListener('click', () => { if (app.fight) win(); });
})(window.Journey ??= {});
