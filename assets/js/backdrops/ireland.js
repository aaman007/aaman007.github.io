/* Backdrops from the sea crossing to the last hill. */
((J) => {
  'use strict';

  const { TAU, clamp, lerp, smooth, rng } = J.maths;
  const { g, poly, ink, fill, box, line, oval, at, puff, steam, birds } = J.pen;
  const { titan } = J.titan;
  const { hills, clouds, lurking } = J.layers;

  const backSea = (S, t) => {
    const sun = S.l + S.w * 0.22;
    puff(sun, 190, 320, '#ffffff', 0.7); oval(sun, 190, 46, 46, '#fffdf0');
    clouds(S, 420, 8, 0.05, 9, '#ffffff', 0.55, t);
    // a line of colossal ones wading along the horizon
    lurking(S, () => { for (let i = 0; i < 11; i++) {
      const x = S.f - 420 + i * 104 - (S.x - 9500) * 0.05, k = 0.5 + (i % 3) * 0.05;
      steam(x, 440, 70, 130, 3, t + i * 5, '#ffffff', 0.4);
      at(x, 640 + Math.sin(t * 1.1 + i * 1.7) * 4, () => titan({ kind: 'colossal', flat: i % 2 ? '#7fb0bd' : '#8cbac5', phase: t * 1.1 + i * 1.7 }), k);
    } });
    const gr = g.createLinearGradient(0, 585, 0, 900); gr.addColorStop(0, '#5fb4cd'); gr.addColorStop(0.4, '#2b86ab'); gr.addColorStop(1, '#135377');
    g.fillStyle = gr; g.fillRect(S.l, 585, S.w, 320);
    const r = rng(77);
    for (let i = 0; i < 90; i++) {
      const d = r(), y = 590 + d * d * 190, x = S.l + ((((r() * S.w * 1.4 - S.x * (0.06 + d * 0.35)) % S.w) + S.w) % S.w);
      const near = clamp(1 - Math.abs(x - sun) / 260);
      g.globalAlpha = S.a * (0.18 + 0.75 * near) * (0.5 + 0.5 * Math.sin(t * 2 + i));
      line(x, y, x + 12 + d * 44, y, 1.5 + d * 2.5, '#f4ffff');
    }
    g.globalAlpha = S.a;
    birds(S.f + 180, 250, 7, 460, t, '#ffffff', 1.3);
  };

  const backDublin = (S, t) => {
    clouds(S, 190, 12, 0.05, 21, '#e9ede6', 0.35, t);
    hills(S, 640, 150, 0.06, 1300, '#93a69e');
    hills(S, 690, 90, 0.12, 1900, '#7f9a83');
    // the twin chimneys on the bay
    const cx = S.f + 330 - (S.x - 11500) * 0.1;
    for (const d of [0, 74]) {
      poly([cx + d - 13, 660, cx + d - 8, 330, cx + d + 8, 330, cx + d + 13, 660]); fill('#cfc8ba');
      box(cx + d - 8.5, 330, 17, 34, '#a34a3c'); box(cx + d - 9.5, 388, 19, 24, '#a34a3c');
      steam(cx + d + 30, 330, 40, 150, 4, t + d, '#f4f4ee', 0.2);
    }
    // terraces behind the quay
    const step = 118, p = 0.42, first = Math.floor((S.x * p + S.l - S.f) / step) - 1, n = Math.ceil(S.w / step) + 3;
    for (let i = first; i < first + n; i++) {
      const r = rng(i * 11 + 4200), x = S.f + i * step - S.x * p, h = 170 + r() * 80;
      box(x, 900 - h - 90, step, h + 90, r() > 0.5 ? '#7b7267' : '#6d6a66');
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) box(x + 16 + b * 33, 900 - h - 72 + a * 52, 14, 26, '#b9c2bb');
      box(x + 12, 900 - h - 118, 30, 30, '#5e5953');
    }
  };

  // A tree of light. Built once: the same seeds draw the same branches.
  const limbs = [];
  (() => {
    const r = rng(4242);
    const grow = (x, y, a, len, d, side) => {
      if (d > 7) return;
      const b = a + (r() - 0.5) * 0.3, x2 = x + Math.cos(b) * len, y2 = y + Math.sin(b) * len;
      limbs.push({ x, y, x2, y2, d, cx: (x + x2) / 2 + (r() - 0.5) * len * 0.35, cy: (y + y2) / 2 + (r() - 0.5) * len * 0.35, s: r(), side });
      const n = d < 1 ? 5 : r() > 0.55 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const f = n === 1 ? 0 : i / (n - 1) - 0.5, spread = d < 1 ? 2.5 : 1.05;
        const na = b + f * spread;
        grow(x2, y2, na, len * (d < 1 ? 0.72 : 0.76) * (0.85 + r() * 0.25) * (1 + 0.35 * Math.abs(Math.cos(na))), d + 1, f);
      }
    };
    grow(0, 0, -Math.PI / 2, 175, 0, 0);
  })();

  const backPaths = (S, t) => {
    const r = rng(99);
    for (let i = 0; i < 190; i++) {
      const x = S.l + ((((r() * S.w - S.x * 0.02) % S.w) + S.w) % S.w), y = r() * 640, m = r();
      g.globalAlpha = S.a * (0.35 + 0.6 * m * (0.6 + 0.4 * Math.sin(t * (1 + m * 2) + i)));
      g.fillStyle = '#e8f3ff'; const s = 1 + m * m * 2.8; g.fillRect(x, y, s, s);
    }
    g.globalAlpha = S.a;
    const tx = S.f + (S.tall ? 30 : 60) - (S.x - 13700) * 0.14, ty = 730;
    puff(tx, 380, 620, '#4da3e6', 0.5); puff(tx, 560, 260, '#b9ecff', 0.6);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const pass of [0, 1]) {
      for (const l of limbs) {
        const w = [46, 21, 11, 6.5, 4, 2.6, 1.7, 1.1][l.d];
        g.beginPath(); g.moveTo(tx + l.x, ty + l.y); g.quadraticCurveTo(tx + l.cx, ty + l.cy, tx + l.x2, ty + l.y2);
        g.lineWidth = pass ? w * 0.42 : w * 1.7;
        g.strokeStyle = pass ? `rgba(225,248,255,${0.95 - l.d * 0.06})` : `rgba(64,150,225,${0.3 - l.d * 0.018})`;
        g.stroke();
        if (pass && l.d > 2 && l.d < 7 && l.s > 0.35) {
          const k = (t * (0.25 + l.s * 0.35) + l.s * 9) % 1, q = 1 - k;
          const px = q * q * l.x + 2 * q * k * l.cx + k * k * l.x2, py = q * q * l.y + 2 * q * k * l.cy + k * k * l.y2;
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(tx + px, ty + py, 2.6, 0, TAU); g.fill();
        }
      }
    }
    g.restore();
    hills(S, 745, 40, 0.14, 700, '#27406f');
  };

  const teamLink = (S, t) => {
    // two ends of one team
    const show = smooth(1 - Math.abs(S.x - 13700) / 480) * 1;
    if (show > 0.01) {
      const A = [S.f - (S.tall ? 200 : 230), 385], B = [Math.min(S.f + (S.tall ? 330 : 400), (S.room || 1e5) - 90), 500], M = [(A[0] + B[0]) / 2, 40];
      g.globalAlpha = show;
      g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...M, ...B); g.setLineDash([2, 12]); ink(4, '#ffd98a'); g.setLineDash([]);
      for (let i = 0; i < 4; i++) {
        const dir = i % 2, u = (t * 0.16 + i / 4) % 1, k = dir ? 1 - u : u, q = 1 - k;
        const x = q * q * A[0] + 2 * q * k * M[0] + k * k * B[0], y = q * q * A[1] + 2 * q * k * M[1] + k * k * B[1];
        puff(x, y, 17, '#ffdf9a', 1); oval(x, y, 4.5, 4.5, '#fffbe8');
      }
      const people = (x, y, n, label) => {
        puff(x, y, 80, '#ffd98a', 0.5);
        for (let i = 0; i < n; i++) {
          const px = x + (i - (n - 1) / 2) * 19, py = y + (i % 2) * 7;
          oval(px, py - 20, 5.5, 6.5, '#fff2cc'); poly([px - 8, py + 8, px - 5, py - 12, px + 5, py - 12, px + 8, py + 8]); fill('#fff2cc');
        }
        g.font = '30px Grenze, Georgia, serif'; g.textAlign = 'center'; g.lineJoin = 'round';
        g.strokeStyle = '#0a1638'; g.lineWidth = 7; g.strokeText(label, x, y + 42); g.fillStyle = '#fff6dd'; g.fillText(label, x, y + 42);
      };
      people(A[0], A[1], 3, 'Dublin'); people(B[0], B[1], 6, 'Sunnyvale');
      g.globalAlpha = 1;
    }
  };

  // The sun climbs as you come up the last hill, and petals blow past once you are there.
  const sunrise = (S, t) => {
    const way = clamp((S.x - 14750) / 950), rise = smooth(way), X = S.f - (S.tall ? 150 : 250) - (S.x - 15700) * 0.07, Y = lerp(700, 330, rise);
    const glow = g.createRadialGradient(X, Y, 60, X, Y, 950);
    glow.addColorStop(0, `rgba(255,246,208,${0.75 * rise})`); glow.addColorStop(1, 'rgba(255,236,170,0)');
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + t * 0.02, w = 0.05 + 0.035 * Math.sin(i * 2.3);
      poly([X, Y, X + Math.cos(a - w) * 1000, Y + Math.sin(a - w) * 1000, X + Math.cos(a + w) * 1000, Y + Math.sin(a + w) * 1000]); fill(glow);
    }
    puff(X, Y, 560, '#fff2c2', 0.85); puff(X, Y, 210 + Math.sin(t * 0.8) * 8, '#fffbe6', 0.9); oval(X, Y, 108, 108, '#fffbe6');
  };
  const petals = (S, t) => {
    const there = smooth((S.x - 15300) / 380);
    for (let i = 0; i < 18; i++) {
      const p = (t * 0.06 + i * 0.29) % 1, x = S.l - 40 + p * (S.w + 80), y = 130 + ((i * 97) % 420) + Math.sin(t * 1.3 + i) * 22;
      g.save(); g.globalAlpha *= there * Math.sin(p * Math.PI); g.translate(x, y); g.rotate(t * 1.4 + i); oval(0, 0, 8, 4, i % 3 ? '#ffd9c9' : '#ffc45c'); g.restore();
    }
  };

  const backDawn = (S, t) => {
    sunrise(S, t);
    clouds(S, 300, 6, 0.05, 44, '#fff4dc', 0.45, t);
    const gr = g.createLinearGradient(0, 600, 0, 760); gr.addColorStop(0, '#f1d9a0'); gr.addColorStop(1, '#6fa9b0');
    g.fillStyle = gr; g.fillRect(S.l, 600, S.w, 300);
    hills(S, 720, 80, 0.12, 2500, '#9fb489'); hills(S, 800, 90, 0.26, 2100, '#86a065');
    petals(S, t);
    birds(S.f + 190, 210, 12, 440, t, '#3d4a3c', 1.3);
  };

  J.ireland = { backSea, backDublin, backPaths, teamLink, backDawn };
})(window.Journey ??= {});
