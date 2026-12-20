/* Titans seen from the front, for the scenery. */
((J) => {
  'use strict';

  const { TAU, lerp } = J.maths;
  const { g, INK, poly, ink, fill, box, line, oval, puff } = J.pen;

  // Stylised takes on five of the main titans, on one muscular build.
  // Origin: between the feet, about 430 tall. `look` is where the eyes go.
  const KINDS = {
    attack: { skin: '#b98a66', shade: '#7b543d', light: '#d6a880', hair: '#1d1613', eye: '#6dffae', wrap: '#5d3427' },
    armored: { skin: '#b57f5a', shade: '#7b4f37', light: '#d09a72', hair: '#d8b25a', eye: '#ffe890', wrap: '#6b3d2c', plate: '#e6d4a6', plate2: '#b29a69' },
    beast: { skin: '#6f5138', shade: '#463122', light: '#8d6b4b', hair: '#3b291b', eye: '#ffd75e', wrap: '#463122', chest: '#c79c76' },
    jaw: { skin: '#c2946f', shade: '#87614a', light: '#dcb48f', hair: '#e2c67c', eye: '#8fd8ff', wrap: '#6f4534', plate: '#f1e8cf', plate2: '#b9ab88' },
    colossal: { skin: '#a53c2a', shade: '#5c1b16', light: '#d4724a', hair: '#5c1b16', eye: '#ffc95c', wrap: '#4a1512' },
  };
  const titan = (o) => {
    const { kind = 'attack', phase = 0, reach = 0, look = [0, 0], flat, hand } = o;
    const K = KINDS[kind], sw = Math.sin(phase), O = flat ? 0 : 5;
    const paint = (c, lw = O) => { fill(flat || c); if (lw && !flat) ink(lw); };
    // a limb segment that swells in the middle like muscle
    const seg = (x1, y1, w1, x2, y2, w2, c, swell = 1.22) => {
      const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, m = Math.max(w1, w2) * swell, mx = lerp(x1, x2, 0.36), my = lerp(y1, y2, 0.36);
      g.beginPath(); g.moveTo(x1 + nx * w1, y1 + ny * w1); g.quadraticCurveTo(mx + nx * m, my + ny * m, x2 + nx * w2, y2 + ny * w2);
      g.lineTo(x2 - nx * w2, y2 - ny * w2); g.quadraticCurveTo(mx - nx * m, my - ny * m, x1 - nx * w1, y1 - ny * w1); g.closePath(); paint(c);
    };
    const fibre = (x1, y1, cx, cy, x2, y2, c = K.shade, lw = 3) => { if (flat) return; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); ink(lw, c); };
    const plate = (pts, c = K.plate) => { if (flat || !K.plate) return; poly(pts); fill(c); ink(4); };

    const leg = (s, st, c) => {
      const lift = Math.max(0, st) * 16, kx = s * 44 + st * 13, ky = -114 - lift * 0.5, ax = s * 47 + st * 22, ay = -20 - lift;
      g.beginPath(); g.moveTo(ax - 14, ay - 4); g.lineTo(ax + 12, ay - 4); g.quadraticCurveTo(ax + 24, ay + 6, ax + 36, ay + 16); g.lineTo(ax + 34, ay + 21); g.lineTo(ax - 17, ay + 21); g.closePath(); paint(c);
      seg(s * 32, -206, 30, kx, ky, 18, c); seg(kx, ky + 4, 18, ax, ay, 11, c, 1.3);
      fibre(s * 26, -190, s * 34, -150, kx - 4, ky - 12); fibre(s * 46, -186, s * 58, -150, kx + 8, ky - 10); fibre(kx + 4, ky + 22, kx + 10, ky + 44, ax + 2, ay - 22);
      if (kind === 'armored') { plate([kx - 19, ky + 10, kx + 19, ky + 10, ax + 13, ay - 12, ax - 13, ay - 12]); plate([kx - 17, ky - 12, kx, ky - 22, kx + 18, ky - 12, kx + 12, ky + 10, kx - 12, ky + 10], K.plate2); plate([s * 32 - 24, -192, s * 32 + 25, -192, kx + 16, ky - 34, kx - 16, ky - 34]); }
      if (kind === 'colossal') for (let i = -1; i <= 1; i++) fibre(s * 32 + i * 13, -198, kx + i * 15, -150, kx + i * 7, ky - 6, i ? K.light : K.shade, 3.5);
    };
    const long = kind === 'beast' ? 1.22 : 1;
    const arm = (s, ex, ey, hx, hy, c) => {
      seg(s * 84, -328, 22, ex, ey, 15, c); seg(ex, ey - 2, 17, hx, hy, 11, c, 1.35);
      fibre(s * 80, -312, (s * 80 + ex) / 2 - 6, (ey - 312) / 2, ex - 4, ey - 14); fibre(ex + 2, ey + 12, (ex + hx) / 2 + 5, (ey + hy) / 2, hx, hy - 10);
      const a0 = Math.atan2(hy - ey, hx - ex), claw = kind === 'jaw' || kind === 'beast';
      for (let i = 0; i < 4; i++) {
        const q = a0 - 0.5 + i * 0.33, l = hand ? 30 : 23, x = hx + Math.cos(q) * l, y = hy + Math.sin(q) * l;
        if (!flat) line(hx, hy, x, y, 15, INK); line(hx, hy, x, y, 8, flat || c);
        if (claw && !flat) { poly([x - Math.sin(q) * 4, y + Math.cos(q) * 4, x + Math.cos(q) * 17, y + Math.sin(q) * 17, x + Math.sin(q) * 4, y - Math.cos(q) * 4]); fill(K.plate || '#2a2019'); ink(2.5); }
      }
      oval(hx, hy, 12, 12, flat || c);
      oval(s * 86, -330, 29, 27, flat || c); if (!flat) { ink(O); fibre(s * 74, -346, s * 88, -334, s * 92, -310); }
      if (kind === 'armored') { plate([s * 58, -352, s * 92, -364, s * 120, -338, s * 112, -308, s * 70, -314]); plate([s * 62, -342, s * 112, -346, s * 114, -334, s * 64, -328], K.plate2); const mx = (ex + hx) / 2, my = (ey + hy) / 2; g.save(); g.translate(mx, my); g.rotate(a0 - Math.PI / 2); plate([-17, -32, 17, -32, 12, 30, -12, 30]); g.restore(); }
      if (kind === 'colossal') for (let i = -1; i <= 1; i++) fibre(s * 86 + i * 10, -350, s * 92 + i * 12, -330, s * 84 + i * 9, -306, i ? K.light : K.shade, 3.5);
    };

    g.save(); g.rotate(sw * 0.015);
    if (kind === 'jaw') { g.scale(0.96, 0.96); }
    leg(-1, -sw, K.shade); leg(1, sw, K.skin);
    arm(-1, -112 - sw * 6, -258 + (long - 1) * 40, -104 + sw * 16, lerp(-258, -184, long), K.shade);

    // hair that falls behind the shoulders
    if (!flat && kind === 'attack') { poly([-44, -404, -52, -350, -40, -318, -26, -336, -8, -316, 10, -334, 28, -316, 42, -340, 46, -402]); fill(K.hair); ink(4); }
    if (!flat && kind === 'jaw') { poly([-48, -410, -62, -366, -50, -334, -32, -346, 32, -346, 52, -334, 62, -368, 48, -410]); fill(K.hair); ink(4); }

    // torso: broad shoulders, narrow waist
    const torso = () => { g.beginPath(); g.moveTo(-94, -338); g.quadraticCurveTo(-46, -352, -26, -380); g.lineTo(26, -380); g.quadraticCurveTo(46, -352, 94, -338); g.quadraticCurveTo(100, -292, 74, -262); g.quadraticCurveTo(54, -238, 52, -206); g.quadraticCurveTo(34, -176, 0, -172); g.quadraticCurveTo(-34, -176, -52, -206); g.quadraticCurveTo(-54, -238, -74, -262); g.quadraticCurveTo(-100, -292, -94, -338); g.closePath(); };
    torso(); paint(K.skin);
    if (!flat) {
      g.save(); torso(); g.clip();
      poly([-110, -390, -30, -390, -36, -300, -22, -240, -30, -160, -110, -160]); fill(K.shade);
      const top = kind === 'beast' ? K.chest : K.light;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 3, -326); g.quadraticCurveTo(s * 44, -340, s * 74, -322); g.quadraticCurveTo(s * 74, -288, s * 42, -280); g.quadraticCurveTo(s * 14, -278, s * 3, -292); g.closePath(); fill(s < 0 ? (kind === 'beast' ? '#9c7757' : K.skin) : top); ink(3.5);
        for (let i = 0; i < 3; i++) { g.beginPath(); g.rect(s > 0 ? 2 : -27, -270 + i * 21, 25, 17); fill(s < 0 ? (kind === 'beast' ? '#9c7757' : K.skin) : top); ink(3); }
        for (let i = 0; i < 3; i++) fibre(s * (66 - i * 5), -272 + i * 17, s * (50 - i * 3), -266 + i * 17, s * 34, -252 + i * 17, s < 0 ? '#2c1b14' : K.shade);
        fibre(s * 20, -372, s * 30, -352, s * 62, -342, K.shade);
        if (kind === 'colossal') for (let i = 0; i < 5; i++) fibre(s * 5, -322 + i * 8, s * 40, -332 + i * 9, s * 72, -318 + i * 7, i % 2 ? K.shade : '#eb9a66', 2.6);
      }
      g.restore();
      // sinew from the waist down to the thighs
      g.beginPath(); g.moveTo(-53, -212); g.quadraticCurveTo(0, -198, 53, -212); g.quadraticCurveTo(62, -186, 62, -158); g.quadraticCurveTo(30, -158, 12, -170); g.quadraticCurveTo(0, -166, -12, -170); g.quadraticCurveTo(-30, -158, -62, -158); g.quadraticCurveTo(-62, -186, -53, -212); g.closePath(); fill(K.wrap); ink(4);
      for (let i = -4; i <= 4; i++) if (i) fibre(i * 11, -201, i * 13, -184, i * 13, -166, kind === 'colossal' ? K.skin : 'rgba(0,0,0,.35)', 2.6);
      if (kind === 'armored') { plate([2, -332, 66, -338, 78, -306, 54, -280, 6, -286]); plate([-2, -332, -66, -338, -78, -306, -54, -280, -6, -286], K.plate2); plate([-24, -272, 24, -272, 18, -216, 0, -208, -18, -216]); line(-21, -254, 21, -254, 3); line(-20, -236, 20, -236, 3); }
      if (kind === 'beast') for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -330 + i * 22, x = s * (92 - i * 8); poly([x, y, x + s * 13, y + 13, x - s * 3, y + 17]); fill(K.hair); }
    }
    const hx = hand ? hand[0] : lerp(106 - sw * 16, 150, reach), hy = hand ? hand[1] : lerp(lerp(-258, -184, long), -330, reach);
    arm(1, hand ? (84 + hx) / 2 + 16 : lerp(114 + sw * 6, 132, reach), hand ? (hy - 328) / 2 + 30 : lerp(-258 + (long - 1) * 40, -268, reach), hx, hy, K.skin);

    // head: small against the shoulders
    g.translate(0, -372); g.rotate(sw * 0.03 + look[0] * 0.06); g.scale(1.12, 1.12);
    const ear = (s) => { if (kind === 'colossal' || kind === 'armored') return; poly([s * 24, -36, s * 43, -47, s * 28, -18]); paint(s < 0 ? K.shade : K.skin, 3.5); };
    ear(-1); ear(1);
    const skull = () => { g.beginPath(); g.moveTo(-29, -40); g.quadraticCurveTo(-30, -70, 0, -71); g.quadraticCurveTo(30, -70, 29, -40); g.lineTo(26, -14); g.lineTo(13, 4); g.lineTo(-13, 4); g.lineTo(-26, -14); g.closePath(); };
    skull(); paint(K.skin);
    if (flat) { if (o.eyes) for (const s of [-1, 1]) { puff(s * 12, -36, 15, o.eyes, 0.9); oval(s * 12, -36, 3.2, 2.4, '#fffbe0'); } g.restore(); return; }
    g.save(); skull(); g.clip(); poly([-34, -76, -8, -76, -13, -30, -6, 8, -34, 8]); fill(K.shade);
    if (kind === 'colossal') for (let i = -5; i <= 5; i++) fibre(i * 3, -72, i * 6, -60, i * 5, -46, i % 2 ? K.shade : K.light, 2.4);
    if (kind === 'beast') { g.beginPath(); g.ellipse(2, -28, 21, 21, 0, 0, TAU); fill(K.chest); }
    g.restore();
    if (kind === 'armored') { plate([-27, -40, -10, -30, -8, -6, -13, 4, -26, -14], K.plate2); plate([27, -40, 10, -30, 8, -6, 13, 4, 26, -14]); }

    // eyes deep under a heavy brow
    for (const s of [-1, 1]) {
      poly([s * 4, -40, s * 22, -44, s * 21, -32, s * 7, -30]); fill('#140c0a');
      puff(s * 13, -36, 13, K.eye, 0.7); oval(s * 13 + look[0] * 3, -36 + look[1] * 1.5, 3.7, 3, K.eye); oval(s * 13 + look[0] * 3, -36 + look[1] * 1.5, 1.5, 1.5, '#ffffff');
    }
    g.beginPath(); g.moveTo(-25, -47); g.lineTo(-4, -40); g.lineTo(4, -40); g.lineTo(25, -47); ink(5, kind === 'colossal' ? K.shade : INK);
    fibre(-2, -32, 5, -22, 0, -20, INK, 2.6);

    const teeth = (x, y, wd, n, c = '#eee2c4') => { box(-x, y, x * 2, wd, c); ink(3); line(-x, y + wd / 2, x, y + wd / 2, 2); for (let i = 1; i < n; i++) line(-x + (i * x * 2) / n, y, -x + (i * x * 2) / n, y + wd, 1.6); };
    if (kind === 'attack') { teeth(16, -14, 11, 8); fibre(-24, -22, -20, -14, -17, -12, INK, 2.4); fibre(24, -22, 20, -14, 17, -12, INK, 2.4); }
    if (kind === 'colossal') teeth(19, -16, 14, 10);
    if (kind === 'armored') line(-8, -9, 8, -9, 3.5);
    if (kind === 'beast') {
      g.beginPath(); g.moveTo(-27, -30); g.quadraticCurveTo(-22, -10, -9, -14); g.quadraticCurveTo(0, -18, 9, -14); g.quadraticCurveTo(22, -10, 27, -30); g.lineTo(27, -8); g.lineTo(17, 12); g.lineTo(8, 6); g.lineTo(0, 18); g.lineTo(-8, 6); g.lineTo(-17, 12); g.lineTo(-27, -8); g.closePath(); fill(K.hair); ink(3.5); line(-7, -8, 7, -8, 3, K.chest);
    }
    if (kind === 'jaw') {
      poly([-29, -28, -12, -25, 0, -29, 12, -25, 29, -28, 27, -6, 14, 11, -14, 11, -27, -6]); fill(K.plate); ink(3.5);
      g.beginPath(); g.moveTo(-23, -12); for (let i = 0; i < 8; i++) g.lineTo(-20 + i * 5.7, i % 2 ? -14 : -4); g.lineTo(23, -12); ink(3);
    }

    // hair
    g.beginPath();
    if (kind === 'attack') { g.moveTo(-29, -20); g.lineTo(-37, -48); g.lineTo(-30, -70); g.lineTo(-10, -81); g.lineTo(16, -80); g.lineTo(33, -67); g.lineTo(37, -44); g.lineTo(29, -18); g.lineTo(28, -42); g.lineTo(19, -56); g.lineTo(9, -46); g.lineTo(2, -60); g.lineTo(-11, -47); g.lineTo(-19, -57); g.lineTo(-27, -42); }
    else if (kind === 'armored') { g.moveTo(-29, -42); g.lineTo(-31, -62); g.lineTo(-18, -76); g.lineTo(8, -80); g.lineTo(26, -70); g.lineTo(31, -48); g.lineTo(26, -54); g.lineTo(8, -60); g.lineTo(-12, -57); g.lineTo(-26, -52); }
    else if (kind === 'beast') { g.moveTo(-29, -28); g.lineTo(-33, -58); g.lineTo(-18, -78); g.lineTo(0, -83); g.lineTo(18, -78); g.lineTo(33, -58); g.lineTo(29, -28); g.lineTo(24, -48); g.lineTo(0, -56); g.lineTo(-24, -48); }
    else if (kind === 'jaw') { g.moveTo(-30, -28); g.lineTo(-40, -56); g.lineTo(-24, -78); g.lineTo(-6, -84); g.lineTo(18, -82); g.lineTo(38, -62); g.lineTo(31, -28); g.lineTo(25, -50); g.lineTo(10, -56); g.lineTo(-2, -52); g.lineTo(-14, -58); g.lineTo(-25, -48); }
    g.closePath(); if (kind !== 'colossal') { fill(K.hair); ink(3.5); }
    g.restore();
  };

  J.titan = { KINDS, titan };
})(window.Journey ??= {});
