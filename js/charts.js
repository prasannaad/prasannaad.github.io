// Draws the openBC charts from the tables in the page, so the numbers live in one place.
(() => {
  const NS = 'http://www.w3.org/2000/svg', INK = '#403f3f', TXT = '#636363', GRID = '#e4e4e4', OBC = '#e2452f', REF = '#2b6f9e';
  const el = (p, n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.append(e); return e; };
  const rows = f => [...f.querySelectorAll('tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim()));
  const start = (f, h) => {
    const box = f.querySelector('.plot'), w = Math.round(box.clientWidth);
    box.replaceChildren();
    const s = el(box, 'svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img', 'aria-label': f.dataset.label });
    return { box, w, s };
  };
  const text = (s, x, y, t, a = {}) => el(s, 'text', { x, y, fill: TXT, 'font-size': 14, ...a }, t);

  function daily(f) {
    const D = rows(f), small = f.clientWidth < 560, h = small ? 300 : 400, { box, w, s } = start(f, h);
    const L = 30, R = 10, T = 30, B = 32, N = D.length - 1, max = 14;
    const X = i => L + (w - L - R) * i / N, Y = v => h - B - (h - T - B) * v / max;
    const a = D.findIndex(d => d[0] === '9 Oct');
    el(s, 'rect', { x: X(a), y: T, width: X(N) - X(a), height: h - T - B, fill: '#f4f4f4' });
    text(s, X(a) - (small ? 0 : -10), T - 10, 'Air from the farm fire region', small ? { x: w - R, 'text-anchor': 'end' } : {});
    for (let v = 0; v <= 12; v += 4) { el(s, 'line', { x1: L, x2: w - R, y1: Y(v), y2: Y(v), stroke: GRID }); text(s, L - 8, Y(v) + 5, v, { 'text-anchor': 'end' }); }
    D.forEach((d, i) => { if (i % (small ? 9 : 5) === 1) text(s, X(i), h - 8, d[0], { 'text-anchor': 'middle' }); });
    const num = t => t === 'No data' ? null : +t;
    for (const [k, c] of [[2, REF], [1, OBC]]) {
      let p = '', on = false;
      D.forEach((d, i) => { const v = num(d[k]); if (v == null) { on = false; return; } p += (on ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); on = true; });
      el(s, 'path', { d: p, fill: 'none', stroke: c, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      if (!small) D.forEach((d, i) => { const v = num(d[k]); if (v != null) el(s, 'circle', { cx: X(i), cy: Y(v), r: 4.5, fill: c, stroke: '#fff', 'stroke-width': 1.5 }); });
    }
    const line = el(s, 'line', { y1: T, y2: h - B, stroke: INK, visibility: 'hidden' });
    const dots = [REF, OBC].map(c => el(s, 'circle', { r: 6, fill: c, stroke: '#fff', 'stroke-width': 2, visibility: 'hidden' }));
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; box.append(tip);
    let at = N;
    const hide = () => { tip.hidden = true; [line, ...dots].forEach(e => e.setAttribute('visibility', 'hidden')); };
    const show = i => {
      at = Math.max(0, Math.min(N, i)); const d = D[at], x = X(at);
      line.setAttribute('x1', x); line.setAttribute('x2', x); line.setAttribute('visibility', 'visible');
      [2, 1].forEach((k, j) => { const v = num(d[k]); dots[j].setAttribute('visibility', v == null ? 'hidden' : 'visible'); if (v != null) { dots[j].setAttribute('cx', x); dots[j].setAttribute('cy', Y(v)); } });
      tip.replaceChildren();
      const b = document.createElement('b'); b.textContent = d[0]; tip.append(b);
      const lines = num(d[1]) == null ? [['', 'No data']] : [['obc', 'openBC ' + d[1]], ['ref', 'AE33 ' + d[2]]];
      for (const [c, t] of lines) { const q = document.createElement('span'); q.className = c; q.textContent = t; tip.append(q); }
      tip.hidden = false;
      const tw = tip.offsetWidth; tip.style.left = (x + 14 + tw > w ? x - 14 - tw : x + 14) + 'px'; tip.style.top = T + 6 + 'px';
    };
    box.onpointermove = box.onpointerdown = e => show(Math.round((e.clientX - box.getBoundingClientRect().left - L) / (w - L - R) * N));
    box.onpointerleave = box.onblur = hide;
    box.onfocus = () => { if (box.matches(':focus-visible')) show(at); };
    box.onkeydown = e => { const m = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (m) { e.preventDefault(); show(at + m); } else if (e.key === 'Escape') hide(); };
  }

  function limit(f) {
    const D = rows(f), step = 44, h = step * D.length + 4, { w, s } = start(f, h), L = 92, R = 52, max = Math.max(...D.map(d => +d[1]));
    D.forEach((d, i) => {
      const y = i * step + 10, x = Math.max(6, (w - L - R) * d[1] / max);
      text(s, L - 12, y + 17, d[0], { 'text-anchor': 'end', 'font-size': 15 });
      el(s, 'path', { d: `M${L} ${y}H${L + x - 4}q4 0 4 4V${y + 20}q0 4 -4 4H${L}Z`, fill: OBC });
      text(s, L + x + 9, y + 17, d[1], { fill: INK, 'font-size': 15, 'font-weight': 600 });
    });
    el(s, 'line', { x1: L, x2: L, y1: 0, y2: h, stroke: INK });
  }

  const draw = () => document.querySelectorAll('[data-chart]').forEach(f => ({ daily, limit })[f.dataset.chart](f));
  let last = 0;
  addEventListener('resize', () => { if (innerWidth !== last) { last = innerWidth; draw(); } });
  last = innerWidth; draw();
})();
