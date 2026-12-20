/* Houses, towers, the university, Dublin terraces and churches. */
((J) => {
  'use strict';

  const { rng } = J.maths;
  const { g, poly, ink, fill, box, line, oval, puff } = J.pen;

  const house = (x, seed, o = {}) => {
    const r = rng(seed), w = o.w || 190 + r() * 60, ground = 800, ridge = o.ridge || 545 + r() * 70;
    const eave = ridge + 92, wall = ['#d9c6a0', '#cdb58c', '#e0d2b4', '#c4ac8a'][Math.floor(r() * 4)], roof = ['#8d3f28', '#a04e2e', '#7a3a2a', '#6d4a3a'][Math.floor(r() * 4)];
    const beam = '#4a3122', lit = o.lit;
    box(x, eave, w, ground - eave, wall, 4);
    box(x, eave, w * 0.22, ground - eave, 'rgba(50,30,20,.2)');
    for (const b of [0.5]) line(x + w * b, eave, x + w * b, ground, 7, beam);
    line(x, (eave + ground) / 2, x + w, (eave + ground) / 2, 7, beam);
    line(x + 4, (eave + ground) / 2, x + w * 0.25, eave + 4, 5, beam); line(x + w - 4, (eave + ground) / 2, x + w * 0.75, eave + 4, 5, beam);
    for (const [u, v] of [[0.14, 0.14], [0.62, 0.14], [0.62, 0.62]]) {
      const wx = x + w * u, wy = eave + (ground - eave) * v, ww = w * 0.2, wh = (ground - eave) * 0.24;
      const on = lit && r() > 0.25;
      if (on) puff(wx + ww / 2, wy + wh / 2, 70, '#ffb04a', 0.5);
      box(wx, wy, ww, wh, on ? '#ffd27a' : '#3b4650', 4); line(wx + ww / 2, wy, wx + ww / 2, wy + wh, 2.5); line(wx, wy + wh / 2, wx + ww, wy + wh / 2, 2.5);
    }
    box(x + w * 0.16, ground - (ground - eave) * 0.42, w * 0.2, (ground - eave) * 0.42, '#5b3a26', 4);
    // chimney behind the ridge
    box(x + w * 0.74, ridge - 34, 26, 60, '#7d6a58', 4); box(x + w * 0.74 - 4, ridge - 40, 34, 10, '#60503f', 3);
    poly([x - 22, eave + 8, x + 18, ridge, x + w - 18, ridge, x + w + 22, eave + 8]); fill(roof);
    g.save(); g.clip();
    for (let i = 1; i < 5; i++) line(x - 30, ridge + i * 20, x + w + 30, ridge + i * 20, 2.5, 'rgba(25,10,5,.35)');
    for (let i = 0; i < 16; i++) { const tx = x - 20 + r() * (w + 40), ty = ridge + Math.floor(r() * 5) * 20; line(tx, ty, tx, ty + 20, 2, 'rgba(25,10,5,.4)'); }
    poly([x - 22, eave + 8, x + 18, ridge, x + 60, ridge, x + 34, eave + 8]); fill('rgba(30,10,10,.22)');
    g.restore();
    poly([x - 22, eave + 8, x + 18, ridge, x + w - 18, ridge, x + w + 22, eave + 8]); ink(5);
  };

  const spire = (x, top, seed, lit) => {
    const r = rng(seed), w = 58 + r() * 24, body = top + 130;
    box(x - w / 2, body, w, 800 - body, r() > 0.5 ? '#b3a283' : '#a2937c', 4.5);
    box(x - w / 2, body, w * 0.3, 800 - body, 'rgba(40,25,20,.24)');
    for (let i = 0; i < 12; i++) { const yy = body + 60 + r() * 400; line(x - w / 2 + r() * w * 0.7, yy, x - w / 2 + r() * w * 0.7 + 12, yy, 2, 'rgba(30,20,10,.45)'); }
    box(x - w / 2 - 8, body - 10, w + 16, 16, '#7f6f58', 4);
    g.beginPath(); g.moveTo(x - 13, body + 62); g.lineTo(x - 13, body + 32); g.arc(x, body + 32, 13, Math.PI, 0); g.lineTo(x + 13, body + 62); g.closePath(); fill(lit ? '#ffd27a' : '#2d2a2a'); ink(4);
    poly([x - w / 2 - 12, body - 8, x, top - 34, x + w / 2 + 12, body - 8]); fill('#7a3a2a');
    poly([x - w / 2 - 12, body - 8, x, top - 34, x - 8, body - 8]); fill('rgba(30,10,10,.3)');
    poly([x - w / 2 - 12, body - 8, x, top - 34, x + w / 2 + 12, body - 8]); ink(5);
    line(x, top - 34, x, top - 58, 4);
  };

  const university = () => {
    const x = 2060, ridge = 455, eave = 560;
    box(x, eave, 480, 240, '#cfc0a0', 5); box(x, eave, 70, 240, 'rgba(50,35,25,.2)');
    for (let i = 0; i < 7; i++) {
      const wx = x + 34 + i * 62;
      for (const [y, h] of [[590, 66], [700, 100]]) {
        if (i === 3 && y === 700) continue;
        g.beginPath(); g.moveTo(wx, y + h); g.lineTo(wx, y + 17); g.arc(wx + 17, y + 17, 17, Math.PI, 0); g.lineTo(wx + 34, y + h); g.closePath(); fill('#46565c'); ink(4);
        line(wx + 17, y, wx + 17, y + h, 2.5); line(wx, y + h * 0.55, wx + 34, y + h * 0.55, 2.5);
      }
      if (i) line(wx - 14, eave + 10, wx - 14, 800, 5, '#a3937a');
    }
    g.beginPath(); g.moveTo(x + 210, 800); g.lineTo(x + 210, 728); g.arc(x + 237, 728, 27, Math.PI, 0); g.lineTo(x + 264, 800); g.closePath(); fill('#5b3a26'); ink(5);
    poly([x - 26, eave + 8, x + 22, ridge, x + 458, ridge, x + 506, eave + 8]); fill('#56606a');
    g.save(); g.clip(); for (let i = 1; i < 6; i++) line(x - 30, ridge + i * 19, x + 520, ridge + i * 19, 2.5, 'rgba(15,15,20,.35)'); g.restore();
    poly([x - 26, eave + 8, x + 22, ridge, x + 458, ridge, x + 506, eave + 8]); ink(5);
    // clock tower
    const tx = x + 420;
    box(tx, 330, 96, 470, '#d8caab', 5); box(tx, 330, 24, 470, 'rgba(50,35,25,.2)'); box(tx - 9, 322, 114, 18, '#a3937a', 4);
    oval(tx + 48, 392, 31, 31, '#f5eeda'); ink(5); line(tx + 48, 392, tx + 48, 370, 4); line(tx + 48, 392, tx + 64, 400, 4);
    poly([tx - 14, 324, tx + 48, 190, tx + 110, 324]); fill('#56606a'); ink(5);
    poly([tx - 14, 324, tx + 48, 190, tx + 36, 324]); fill('rgba(10,10,20,.25)');
  };

  const terrace = (x, top, seed) => {
    const r = rng(seed), w = 168, base = 694, brick = ['#8d4b3a', '#9a5a45', '#7a4a3e', '#a0674c'][Math.floor(r() * 4)], door = ['#2c5f8a', '#c8402f', '#e2ab34', '#2f7a53', '#6a3f7a'][Math.floor(r() * 5)];
    box(x, top, w, base - top, brick, 4.5); box(x, top, 30, base - top, 'rgba(25,10,15,.18)');
    for (let i = 0; i < 24; i++) { const bx = x + 8 + r() * (w - 34), by = top + 24 + r() * (base - top - 40); line(bx, by, bx + 14, by, 2, 'rgba(30,10,5,.3)'); }
    box(x - 5, top, w + 10, 14, '#d5cdbb', 4);
    const floors = Math.max(2, Math.floor((base - top - 110) / 66)), fh = (base - top - 112) / floors;
    for (let f = 0; f < floors; f++) for (let c = 0; c < 3; c++) {
      const wx = x + 20 + c * 48, wy = top + 28 + f * fh, wh = fh * 0.62;
      box(wx, wy, 31, wh, '#3d4d55', 4); line(wx + 15, wy, wx + 15, wy + wh, 2.4, '#e9e6da'); line(wx, wy + wh / 2, wx + 31, wy + wh / 2, 2.4, '#e9e6da'); box(wx - 4, wy + wh, 39, 6, '#d5cdbb', 2);
    }
    // fanlight door
    const dx = x + 112;
    box(dx - 8, base - 88, 48, 88, '#e6e0cf', 4); box(dx, base - 66, 32, 66, door, 3.5); g.beginPath(); g.arc(dx + 16, base - 68, 16, Math.PI, 0); g.closePath(); fill('#cfe0df'); ink(3.5); oval(dx + 26, base - 32, 2.5, 2.5, '#f2d77a');
    for (const c of [0, 1]) { box(x + 20 + c * 48, base - 78, 31, 46, '#3d4d55', 4); line(x + 35 + c * 48, base - 78, x + 35 + c * 48, base - 32, 2.4, '#e9e6da'); }
  };
  const church = (x, top) => {
    box(x - 42, top + 160, 84, 694 - top - 160, '#8f938c', 5); box(x - 42, top + 160, 24, 694 - top - 160, 'rgba(20,25,30,.22)');
    g.beginPath(); g.moveTo(x - 15, top + 270); g.lineTo(x - 15, top + 214); g.quadraticCurveTo(x - 12, top + 192, x, top + 184); g.quadraticCurveTo(x + 12, top + 192, x + 15, top + 214); g.lineTo(x + 15, top + 270); g.closePath(); fill('#2d3639'); ink(4);
    poly([x - 50, top + 162, x, top - 30, x + 50, top + 162]); fill('#647a70'); ink(5); poly([x - 50, top + 162, x, top - 30, x - 8, top + 162]); fill('rgba(10,20,20,.25)');
    line(x, top - 30, x, top - 62, 5); line(x - 11, top - 50, x + 11, top - 50, 5);
  };

  J.buildings = { house, spire, university, terrace, church };
})(window.Journey ??= {});
