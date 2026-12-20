/* Backdrops from the start to the outermost wall. */
((J) => {
  'use strict';

  const { smooth, rng, mix } = J.maths;
  const { g, poly, fill, oval, at, puff, steam, birds } = J.pen;
  const { giant } = J.colossus;
  const { titan } = J.titan;
  const { farWall, roofs, hills, clouds, lurking } = J.layers;

  const backTown = (S, t) => {
    const retreat = smooth((S.x - 900) / 1000);
    const gx = Math.min(S.f + 458, S.w - 150) - (S.x - 600) * 0.16, top = 430; // framed by the first two towers
    if (retreat < 1) {
      puff(gx, 230, 520, '#ffdf9a', 0.55 * (1 - retreat));
      steam(gx, 330, 620, 320, 16, t, '#f6dcb8', 0.4 * (1 - retreat));
      g.save(); g.globalAlpha *= 1 - retreat; at(gx, top + retreat * 260, () => giant(t), 0.98); g.restore();
    }
    farWall(S, top, mix('#8d7a62', '#b5a98b', retreat), mix('#715f4c', '#9a8f76', retreat), 0.16);
    if (retreat < 1) {
      // hands have to sit in front of the wall
      g.save(); g.globalAlpha *= 1 - retreat; g.beginPath(); g.rect(gx - 420, top - 40, 200, 150); g.rect(gx + 200, top - 40, 200, 150); g.clip();
      at(gx, top + retreat * 260, () => giant(t), 0.98); g.restore();
      steam(gx, top + 40, 760, 260, 12, t + 9, '#fff0d8', 0.3 * (1 - retreat));
    }
    roofs(S, 860, 0.34, 100, mix('#8a5a3c', '#a38f70', retreat), null, 120);
    roofs(S, 900, 0.55, 300, mix('#5d3b2c', '#7c6a52', retreat), null, 130);
  };

  const backForest = (S, t) => {
    const trunks = (p, gap, w, color) => {
      const first = Math.floor((S.x * p + S.l - S.f) / gap) - 1, n = Math.ceil(S.w / gap) + 3;
      for (let i = first; i < first + n; i++) {
        const r = rng(i * 7 + 900 + p * 1000), x = S.f + i * gap + r() * gap * 0.5 - S.x * p, ww = w * (0.7 + r() * 0.6);
        poly([x - ww * 0.4, 0, x + ww * 0.4, 0, x + ww * 0.55, 700, x + ww * 1.1, 900, x - ww * 1.1, 900, x - ww * 0.55, 700]); fill(color);
        if (r() > 0.5) poly([x, 250 + r() * 200, x + ww * 2.6, 170 + r() * 100, x + ww * 2.6, 178 + r() * 100, x, 290 + r() * 200]), fill(color);
      }
    };
    trunks(0.14, 120, 46, '#7fa274');
    trunks(0.3, 190, 84, '#517a58');
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = S.l + ((((i * 330 - S.x * 0.2) % (S.w + 400)) + S.w + 400) % (S.w + 400)) - 100;
      const gr = g.createLinearGradient(0, 0, 0, 820); gr.addColorStop(0, 'rgba(232,240,160,.30)'); gr.addColorStop(1, 'rgba(232,240,160,0)');
      poly([x, -10, x + 90, -10, x - 120, 820, x - 320, 820]); g.fillStyle = gr; g.globalAlpha = S.a * (0.6 + 0.3 * Math.sin(t * 0.4 + i)); g.fill();
    }
    g.restore();
    trunks(0.52, 300, 120, '#2d5240');
    hills(S, 860, 50, 0.52, 40, '#27473a');
  };

  const backDistrict = (S, t) => {
    puff(S.l + S.w * 0.2, 210, 230, '#ffe6bd', 0.5);
    oval(S.l + S.w * 0.2, 210, 52, 52, '#ffe9c4');
    farWall(S, 470, '#5e4357', '#4d364a', 0.14);
    lurking(S, () => { for (const [wx, k, ph] of [[5750, 0.95, 0], [6350, 1.1, 2], [6900, 0.9, 4]]) at(S.f + 40 + (wx - S.x) * 0.5, 800, () => titan({ kind: ['attack', 'beast', 'armored'][ph / 2], flat: '#3f2b45', eyes: '#ffcf6a', phase: t * 0.8 + ph }), k); });
    roofs(S, 870, 0.32, 700, '#4a3349', '#ffc46b', 150);
    roofs(S, 900, 0.54, 900, '#33253a', '#ffb350', 140);
  };

  const backPlains = (S, t) => {
    clouds(S, 250, 7, 0.06, 5, '#ffffff', 0.5, t);
    hills(S, 560, 190, 0.05, 900, '#8fb0b5');
    hills(S, 640, 120, 0.1, 300, '#86a98f');
    hills(S, 730, 100, 0.2, 100, '#7c9c67');
    g.beginPath(); g.moveTo(S.f + 260, 690); g.bezierCurveTo(S.f - 120, 730, S.f + 520, 770, S.f + 60, 900); g.lineTo(S.f + 330, 900); g.bezierCurveTo(S.f + 640, 770, S.f + 10, 735, S.f + 290, 690); fill('#cfe5df');
    lurking(S, () => { for (const [dx, y, k, ph, kind] of [[235, 704, 0.32, 0, 'jaw'], [335, 720, 0.4, 2, 'beast'], [450, 742, 0.52, 4, 'attack'], [610, 742, 0.46, 1, 'armored'], [-330, 720, 0.42, 3, 'colossal']]) {
      const step = Math.sin(t * 0.12 + ph * 2);
      at(S.f + dx + step * 22 - (S.x - 7500) * 0.18, y, () => titan({ kind, phase: t * 1.5 + ph }), k * (Math.cos(t * 0.12 + ph * 2) < 0 ? -1 : 1), k);
    } });
    birds(S.f + 330, 190, 11, 420, t, '#f7fbf4', 1);
  };

  J.bangladesh = { backTown, backForest, backDistrict, backPlains };
})(window.Journey ??= {});
