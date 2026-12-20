/* The map: drawn once, then used to jump to any stop. */
((J) => {
  'use strict';

  const { app } = J;
  const { $, articles } = app;

  const PINS = [[262, 352], [208, 292], [330, 208], [444, 428], [498, 300], [622, 452], [706, 208], [790, 128], [772, 268]];
  const blob = (cx, cy, rx, ry, amp, ph, f = 1) => {
    let d = '';
    for (let i = 0; i < 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      const r = f * (1 + amp * (0.5 * Math.sin(3 * t + ph) + 0.35 * Math.sin(5 * t + 2 + ph) + 0.25 * Math.sin(9 * t + 1) + 0.12 * Math.sin(17 * t + ph)));
      d += `${i ? 'L' : 'M'}${(cx + rx * r * Math.cos(t)).toFixed(1)} ${(cy + ry * r * Math.sin(t)).toFixed(1)}`;
    }
    return d + 'Z';
  };
  const buildMap = () => {
    const land = [[270, 330, 262, 262, 0.07, 0.6], [770, 192, 122, 138, 0.16, 2.2], [1010, 520, 130, 170, 0.12, 4]];
    const inkc = '#2a1e10';
    const ring = (f) => { const d = blob(262, 330, 232, 226, 0.015, 1, f); return `<path d="${d}" fill="none" stroke="${inkc}" stroke-width="9"/><path d="${d}" fill="none" stroke="#dcc898" stroke-width="4" stroke-dasharray="11 4"/>`; };
    const trees = Array.from({ length: 34 }, (_, i) => { const a = -1.9 + i * 0.07, r = 112 + ((i * 37) % 34), x = 262 + Math.cos(a) * r * 1.02, y = 330 + Math.sin(a) * r; return Math.hypot(x - 330, y - 208) < 62 ? '' : `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l7-17 7 17z"/>`; }).join('');
    const houses = [[236, 318], [292, 326], [300, 366], [224, 372], [258, 296], [450, 340], [372, 500], [396, 470], [850, 196], [836, 240], [722, 150]].map(([x, y]) => `<path d="M${x} ${y}v-9l8-8 8 8v9z"/>`).join('');
    const waves = [[560, 130], [600, 250], [590, 560], [700, 420], [760, 540], [880, 360], [545, 500], [690, 590], [900, 80], [610, 70]].map(([x, y]) => `<path d="M${x} ${y}q8-9 16 0t16 0t16 0"/>`).join('');
    const p = PINS;
    const curve = p.slice(1).reduce((d, b, i) => { const a = p[i], mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.16, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.16; return `${d}Q${mx.toFixed(0)} ${my.toFixed(0)} ${b[0]} ${b[1]}`; }, `M${p[0]}`);
    const svg = `<svg viewBox="0 0 1000 640" aria-hidden="true">
      <rect width="1000" height="640" fill="#c8b384"/>
      <g fill="none" stroke="${inkc}" stroke-opacity=".28" stroke-width="2">${[1.05, 1.1, 1.16].map((f) => land.map((l) => `<path d="${blob(...l, f)}"/>`).join('')).join('')}</g>
      <g fill="#dcc898" stroke="${inkc}" stroke-width="4">${land.map((l) => `<path d="${blob(...l)}"/>`).join('')}</g>
      ${ring(0.42)}${ring(0.7)}${ring(1)}
      <g fill="#6f7a48" stroke="${inkc}" stroke-width="2">${trees}</g>
      <g fill="#a5341b" stroke="${inkc}" stroke-width="2">${houses}</g>
      <g fill="none" stroke="${inkc}" stroke-opacity=".45" stroke-width="2">${waves}</g>
      <path d="${curve}" fill="none" stroke="#a5341b" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"/>
      <path d="M790 128Q940 190 936 478" fill="none" stroke="#2f4a38" stroke-width="3" stroke-dasharray="10 7"/>
      <circle cx="936" cy="486" r="8" fill="#2f4a38"/>
      <g fill="${inkc}" font-family="Grenze, Georgia, serif" font-size="24" text-anchor="middle"><text x="930" y="522">Sunnyvale</text></g>
      <g fill="${inkc}" font-family="'Grenze Gotisch', Georgia, serif" font-size="42" text-anchor="middle"><text x="262" y="520">Bangladesh</text><text x="770" y="376">Ireland</text></g>
    </svg>`;
    const sheet = $('map-sheet'), list = $('map-list');
    sheet.innerHTML = svg;
    articles.forEach((a, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.go = i;
      b.style.left = `${p[i][0] / 10}%`; b.style.top = `${p[i][1] / 6.4}%`;
      b.className = i === 7 ? 'up' : [2, 6].includes(i) ? 'side' : '';
      b.innerHTML = `<i>${i || '·'}</i><span>${a.dataset.short}</span>`;
      sheet.append(b);
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" data-go="${i}"><b>${i || ''}</b>${a.dataset.short}</button>`;
      list.append(li);
    });
  };
  buildMap();
  $('open-map').addEventListener('click', () => {
    app.letGo();
    const i = app.nearest();
    document.querySelectorAll('#map-sheet button').forEach((b, k) => { b.classList.toggle('here', k === i); b.classList.toggle('seen', app.seen.has(k) && k !== i); });
    document.querySelectorAll('#map-list button').forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    $('map').showModal();
  });
  $('close-map').addEventListener('click', () => $('map').close());
  $('map').addEventListener('click', (e) => { if (e.target === $('map')) $('map').close(); });

  // Anything with data-go travels to that stop, on the map or elsewhere.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    e.preventDefault();
    if ($('map').open) $('map').close();
    app.travel(Number(b.dataset.go));
  });
})(window.Journey ??= {});
