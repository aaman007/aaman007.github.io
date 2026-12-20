/* Keys, wheel, dragging and the two arrow buttons. */
((J) => {
  'use strict';

  const { app } = J;
  const { $, me, held, steer, stage, canvas, still } = app;

  const travelling = () => !app.reading && !$('map').open;
  const FLY = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' };
  addEventListener('keydown', (e) => {
    if (!travelling() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (app.fight) {
      if (FLY[e.code]) { e.preventDefault(); steer[FLY[e.code]] = 1; }
      else if (e.code === 'Space' && !e.target.closest('button, a')) { e.preventDefault(); if (!e.repeat) app.strike(); }
      return;
    }
    const k = e.key === 'ArrowRight' ? 'right' : e.key === 'ArrowLeft' ? 'left' : null;
    if (!k) return;
    e.preventDefault();
    if (e.repeat && !still.matches) return;
    if (still.matches) { if (!e.repeat) app.travel(app.nearest() + (k === 'right' ? 1 : -1)); return; }
    app.cancelTrip();
    held[k] = true;
  });
  app.letGo = () => { steer.left = steer.right = steer.up = steer.down = 0; held.left = held.right = false; document.querySelectorAll('.pads .held').forEach((b) => b.classList.remove('held')); };
  addEventListener('keyup', (e) => { if (FLY[e.code]) steer[FLY[e.code]] = 0; if (e.key === 'ArrowRight') held.right = false; if (e.key === 'ArrowLeft') held.left = false; });
  addEventListener('blur', () => app.letGo());

  stage.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.target.closest('.panel-body')?.scrollHeight > e.target.closest('.panel-body')?.clientHeight) return;
    e.preventDefault();
    if (still.matches || app.fight) return;
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 30 : 1);
    const now = performance.now();
    if (me.caught) {
      // Swallow the rest of the scroll that brought you here
      const fresh = now - me.caught.wheel > 180 && now - me.caught.at > 350;
      me.caught.wheel = now;
      if (!fresh && now - me.caught.at < 1800) return;
    }
    app.cancelTrip();
    me.v = Math.max(-app.PACE, Math.min(app.PACE, me.v + d * 1.7));
  }, { passive: false });

  for (const [id, k] of [['pad-left', 'left'], ['pad-right', 'right']]) {
    const b = $(id);
    b.addEventListener('pointerdown', (e) => {
      if (still.matches) return;
      b.setPointerCapture(e.pointerId); app.cancelTrip(); held[k] = true; b.classList.add('held');
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { held[k] = false; b.classList.remove('held'); });
    // Keyboard and screen reader activation: one stop at a time
    b.addEventListener('click', (e) => { if (e.detail === 0 || still.matches) app.travel(app.nearest() + (k === 'right' ? 1 : -1)); });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (app.fight) { if (!steer.finger) { canvas.setPointerCapture(e.pointerId); steer.finger = { id: e.pointerId, x: e.clientX, y: e.clientY }; } return; }
    if (still.matches) return;
    canvas.setPointerCapture(e.pointerId); app.cancelTrip(); me.v = 0;
    app.drag = { px: e.clientX, at: e.timeStamp };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (steer.finger?.id === e.pointerId) { steer.finger.x = e.clientX; steer.finger.y = e.clientY; return; }
    if (!app.drag) return;
    const d = (app.drag.px - e.clientX) * 1.5, dt = Math.max(1, e.timeStamp - app.drag.at) / 1000;
    const before = me.x;
    app.moveTo(me.x + d);
    me.v = Math.max(-app.PACE, Math.min(app.PACE, me.v * 0.6 + (d / dt) * 0.4));
    app.drag = { px: e.clientX, at: e.timeStamp };
    app.catchAtStop(before);
  });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, (e) => { if (steer.finger?.id === e.pointerId) steer.finger = null; app.drag = null; me.idle = 0; });
})(window.Journey ??= {});
