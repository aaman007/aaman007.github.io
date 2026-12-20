/* One frame of the world. A pure function of position and time, so it
   can be scrubbed in both directions. */
((J) => {
  'use strict';

  const { g } = J.pen;
  const { trackAt } = J.track;
  const { lightAt, during } = J.light;
  const { scout, speedLines } = J.scout;
  const { backTown, backForest, backDistrict, backPlains } = J.bangladesh;
  const { backSea, backDublin, backPaths, teamLink, backDawn } = J.ireland;
  const { fighter, aftermath } = J.fightView;
  const { mainPlane } = J.ground;

  // view: { w, h (device px), x, v, dir, t, focus (0..1), look, tall, seen:Set }
  const draw = (view) => {
    const k = view.h / 900, W = view.w / k, f = W * view.focus;
    const S = { ...view, w: W, l: 0, f, light: lightAt(view.x), track: trackAt(view.x), a: 1 };
    S.wl = view.x - f; S.wr = S.wl + W;
    g.setTransform(k, 0, 0, k, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, 780);
    sky.addColorStop(0, S.light.top); sky.addColorStop(0.55, S.light.mid); sky.addColorStop(1, S.light.low);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = sky; g.fillRect(0, 0, W, 900);

    for (const [a, b, fn] of [[-1e4, 3000, backTown], [3000, 5000, backForest], [5000, 7150, backDistrict], [7150, 8060, backPlains], [8060, 10560, backSea], [10560, 12560, backDublin], [12560, 14650, backPaths], [14650, 1e5, backDawn]]) {
      S.a = during(view.x, a, b);
      if (S.a > 0.005) { g.save(); g.globalAlpha = S.a; fn(S, view.t); g.restore(); }
    }
    // haze between the backdrop and the ground you travel over
    const haze = g.createLinearGradient(0, 420, 0, 900);
    haze.addColorStop(0, S.light.fog.replace('rgb', 'rgba').replace(')', ',0)')); haze.addColorStop(1, S.light.fog.replace('rgb', 'rgba').replace(')', ',.6)'));
    g.fillStyle = haze; g.fillRect(0, 420, W, 480);

    // footfalls and blows shake the ground
    const jolt = S.calm ? 0 : (S.fight || S.after)?.shake || 0, jx = Math.sin(view.t * 71) * jolt, jy = Math.sin(view.t * 93) * jolt;
    g.save(); g.translate(jx - S.wl, jy); mainPlane(S, view.t); g.restore();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = S.light.tint; g.fillRect(0, 0, W, 900); g.globalCompositeOperation = 'source-over';
    teamLink(S, view.t);
    g.save(); g.translate(jx - S.wl, jy);
    aftermath(S);
    if (S.fight) fighter(S, view.t); else scout(S, view.t);
    g.restore();
    speedLines(S, view.t);
  };

  J.world = { draw };
})(window.Journey ??= {});
