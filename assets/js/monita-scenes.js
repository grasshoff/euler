/* Drawn scenes of the Monita replays (guide-player.js: a step of kind "scene" calls window.GuideScenes[name]).
   A scene has no clock of its own: the player calls frame(p, ms) with p in 0..1. Everything shown lies above y = 660
   of the 1280 x 800 stage (the caption strip is below); text is at least 12 px. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const S = (window.GuideScenes = window.GuideScenes || {});
  const svg = (tag, a, txt) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const ease = p => p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p);
  const part = (p, a, b) => ease((p - a) / (b - a));
  function zeilen(text, max) {            // wrap a sentence into lines of at most `max` characters
    const out = []; let z = '';
    String(text || '').split(/\s+/).forEach(w => { if ((z + ' ' + w).trim().length > max) { out.push(z.trim()); z = w; } else z += ' ' + w; });
    if (z.trim()) out.push(z.trim());
    return out;
  }
  function block(g, x, y, text, o) {
    const t = svg('text', { x, y, fill: o.fill, 'font-size': o.size, 'font-family': o.font || 'Source Serif 4, Palatino, serif', 'font-weight': o.weight || 400 });
    zeilen(text, o.max).slice(0, o.lines || 6).forEach((z, i) => t.append(svg('tspan', { x, dy: i ? o.size * 1.32 : 0 }, z)));
    g.append(t); return t;
  }
  function stage(el) {
    el.innerHTML = '';
    const s = svg('svg', { viewBox: '0 0 1280 800', width: '100%', height: '100%', 'data-ink': '1' });
    s.append(svg('rect', { width: 1280, height: 800, fill: '#00152e' }));
    el.append(s); return s;
  }

  /* monitaRegel: the rule behind a case. Three panels come in turn — what failed, the rule, what guards it.
     step.scene_data = {kicker, fall, regel, regel_nr, klasse, tests: {n, bestanden}, faelle: n} */
  S.monitaRegel = function (el, step) {
    const d = step.scene_data || {};
    const s = stage(el);
    s.append(svg('text', { x: 80, y: 96, fill: '#c4a15a', 'font-size': 22, 'font-family': 'Source Sans 3, sans-serif', 'font-weight': 650, 'letter-spacing': 2 }, (d.kicker || '').toUpperCase()));
    const spalten = [
      { x: 80, titel: d.t_fall || 'Der Fall', text: d.fall, farbe: '#e8b4a8' },
      { x: 480, titel: d.t_regel || 'Die Regel', text: d.regel, farbe: '#efe3c4' },
      { x: 880, titel: d.t_schutz || 'Der Schutz', text: d.schutz, farbe: '#b9dcc0' },
    ];
    const gs = spalten.map((c, i) => {
      const g = svg('g', { opacity: 0 });
      g.append(svg('rect', { x: c.x, y: 140, width: 340, height: 470, rx: 10, fill: '#002147', stroke: c.farbe, 'stroke-width': 2 }));
      g.append(svg('text', { x: c.x + 26, y: 190, fill: c.farbe, 'font-size': 24, 'font-family': 'Fraunces, Palatino, serif', 'font-weight': 600 }, c.titel));
      block(g, c.x + 26, 236, c.text, { fill: '#fffdf8', size: 20, max: 30, lines: 13 });
      if (i === 1 && d.regel_nr) g.append(svg('text', { x: c.x + 26, y: 588, fill: '#c4a15a', 'font-size': 16, 'font-family': 'Source Sans 3, sans-serif' }, d.regel_nr));
      if (i < 2) g.append(svg('path', { d: `M${c.x + 352} 375 l30 0 m-10 -9 l10 9 l-10 9`, stroke: '#c4a15a', 'stroke-width': 3, fill: 'none' }));
      s.append(g); return g;
    });
    return {
      frame(p) { gs.forEach((g, i) => { const a = part(p, 0.04 + i * 0.26, 0.2 + i * 0.26); g.setAttribute('opacity', a); g.setAttribute('transform', `translate(0 ${(1 - a) * 18})`); }); },
      stop() { el.innerHTML = ''; },
    };
  };

  /* monitaVorher: what the reader saw before the correction, then struck through as the run of today replaces it.
     step.scene_data = {kicker, frage, vorher, am} */
  S.monitaVorher = function (el, step) {
    const d = step.scene_data || {};
    const s = stage(el);
    s.append(svg('text', { x: 80, y: 96, fill: '#c4a15a', 'font-size': 22, 'font-family': 'Source Sans 3, sans-serif', 'font-weight': 650, 'letter-spacing': 2 }, (d.kicker || '').toUpperCase()));
    const g1 = svg('g', { opacity: 0 }), g2 = svg('g', { opacity: 0 });
    block(g1, 80, 190, d.frage, { fill: '#fffdf8', size: 34, max: 62, lines: 4, font: 'Fraunces, Palatino, serif', weight: 500 });
    g2.append(svg('rect', { x: 80, y: 360, width: 1120, height: 240, rx: 10, fill: '#002147', stroke: '#e8b4a8', 'stroke-width': 2 }));
    g2.append(svg('text', { x: 108, y: 404, fill: '#e8b4a8', 'font-size': 18, 'font-family': 'Source Sans 3, sans-serif', 'font-weight': 650 }, d.am || ''));
    block(g2, 108, 448, d.vorher, { fill: '#fffdf8', size: 24, max: 84, lines: 5 });
    s.append(g1, g2);
    return {
      frame(p) { g1.setAttribute('opacity', part(p, 0.03, 0.2)); const a = part(p, 0.3, 0.5); g2.setAttribute('opacity', a); g2.setAttribute('transform', `translate(0 ${(1 - a) * 18})`); },
      stop() { el.innerHTML = ''; },
    };
  };
})();
