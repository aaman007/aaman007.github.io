/* The colossal titan that looks over the first wall. */
((J) => {
  'use strict';

  const { TAU } = J.maths;
  const { g, poly, ink, fill, line, oval, puff } = J.pen;

  // Origin: middle of the wall's top edge. About 380 wide, 350 tall.
  const giant = (t) => {
    const flesh = '#8f2f22', dark = '#4a1512', light = '#c9603a', bone = '#e9cf9f';
    const breathe = Math.sin(t * 0.7) * 4;
    // shoulders
    poly([-330, 40, -290, -60, -170, -118, -90, -130, 90, -130, 170, -118, 290, -60, 330, 40]); fill(dark); ink(6);
    for (let i = 0; i < 9; i++) {
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * (95 + i * 5), -126 + i * 3);
        g.quadraticCurveTo(s * (190 + i * 8), -100 + i * 10, s * (270 + i * 6), -20 + i * 8); ink(5, i % 2 ? flesh : light);
      }
    }
    g.save(); g.translate(0, breathe - 8);
    // neck
    poly([-92, 20, -80, -150, 80, -150, 92, 20]); fill(flesh); ink(5);
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 20, -140); g.quadraticCurveTo(i * 26, -60, i * 16, 14); ink(5, i % 2 ? dark : light); }
    // skull
    g.beginPath();
    g.moveTo(-112, -250);
    g.bezierCurveTo(-118, -345, -60, -378, 0, -378); g.bezierCurveTo(60, -378, 118, -345, 112, -250);
    g.bezierCurveTo(124, -205, 112, -150, 88, -112);
    g.bezierCurveTo(60, -78, 30, -70, 0, -70); g.bezierCurveTo(-30, -70, -60, -78, -88, -112);
    g.bezierCurveTo(-112, -150, -124, -205, -112, -250); g.closePath();
    fill(flesh); ink(6);
    g.save(); g.clip();
    // light from the right
    g.beginPath(); g.moveTo(40, -390); g.bezierCurveTo(150, -320, 80, -180, 120, -70); g.lineTo(160, -70); g.lineTo(160, -390); fill(light);
    // scalp fibres
    for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 6, -380); g.quadraticCurveTo(i * 22, -345, i * 17, -278); ink(4, i % 2 ? dark : '#7a251c'); }
    // brow
    g.beginPath(); g.moveTo(-118, -268); g.quadraticCurveTo(-60, -300, -12, -252); g.lineTo(12, -252); g.quadraticCurveTo(60, -300, 118, -268); g.lineTo(112, -236); g.quadraticCurveTo(60, -262, 16, -226); g.lineTo(-16, -226); g.quadraticCurveTo(-60, -262, -112, -236); g.closePath(); fill('#a8472f'); ink(4);
    // sockets and eyes
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(s * 52, -225, 36, 22, s * 0.16, 0, TAU); fill('#120504');
      puff(s * 48, -223, 34, '#ffb545', 0.75 + 0.2 * Math.sin(t * 2.2));
      oval(s * 48, -223, 8, 6, '#fff3c4');
      // cheek muscle, sweeping to the jaw
      for (let i = 0; i < 8; i++) {
        g.beginPath(); g.moveTo(s * (112 - i * 5), -226 + i * 7);
        g.quadraticCurveTo(s * (100 - i * 5), -165 + i * 3, s * (72 - i * 3), -100 + i * 2); ink(6, i % 2 ? dark : s > 0 ? light : '#b04c30');
      }
      // nasal cavity
      poly([s * 2, -214, s * 15, -186, s * 3, -180]); fill('#190706');
    }
    // teeth: two full rows, no lips
    g.beginPath(); g.moveTo(-66, -162); g.quadraticCurveTo(0, -178, 66, -162); g.lineTo(56, -104); g.quadraticCurveTo(0, -90, -56, -104); g.closePath(); fill('#1a0806'); ink(5);
    for (let i = -5; i <= 4; i++) {
      const x = i * 11.4, dy = Math.abs(i + 0.5) * 1.3;
      g.beginPath(); g.rect(x + 0.8, -164 + dy, 9.8, 26); fill(bone); ink(2.2);
      g.beginPath(); g.rect(x * 0.92 + 1, -135 - dy * 0.3, 9, 24); fill('#d8b986'); ink(2.2);
    }
    g.restore();
    g.restore();
    // fingers over the wall
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = s * (238 + i * 34), len = [60, 72, 68, 52][i];
        g.beginPath(); g.moveTo(x - 15, -14); g.quadraticCurveTo(x - 17, -34, x, -36); g.quadraticCurveTo(x + 17, -34, x + 15, -14);
        g.lineTo(x + 11, len); g.quadraticCurveTo(x, len + 12, x - 11, len); g.closePath(); fill(i % 2 ? flesh : '#a03c28'); ink(5);
        line(x - 4, -18, x - 3, len - 8, 4, dark); line(x + 5, -20, x + 4, len - 14, 3, light);
      }
    }
  };

  J.colossus = { giant };
})(window.Journey ??= {});
