/* The list of Monita (build_monita.py liste): the cases stand in groups by platform function (Funktion › Teil).
   One filter at a time — origin or state; "Alle" clears it. A part or a function without a visible case folds away,
   and its badge in the bar says so; a badge leads to its group. */
(function () {
  'use strict';
  const leiste = document.querySelector('.mon-filter');
  if (!leiste) return;
  const zeilen = [...document.querySelectorAll('.mon-gruppe .mon-zeile')];
  const teile = [...document.querySelectorAll('.mon-gruppe .mon-teil')];
  const gruppen = [...document.querySelectorAll('section.mon-gruppe')];
  const badges = [...document.querySelectorAll('.mon-fkt a[data-mon-gruppe]')];
  const keiner = document.querySelector('.mon-keiner');

  function falten() {
    teile.forEach(t => { t.hidden = !t.querySelector('.mon-zeile:not([hidden])'); });
    // the count chips of the groups and parts follow the filter
    document.querySelectorAll('.mon-gruppe > h2 .mon-n-t, .mon-teil > h3 .mon-n-t').forEach(c => {
      const box = c.closest('.mon-teil') || c.closest('.mon-gruppe');
      c.textContent = box.querySelectorAll('.mon-zeile:not([hidden])').length;
    });
    gruppen.forEach(g => { g.hidden = !g.querySelector('.mon-teil:not([hidden])'); });
    badges.forEach(b => {
      const g = document.getElementById(b.dataset.monGruppe);
      const n = g ? g.querySelectorAll('.mon-zeile:not([hidden])').length : 0;
      b.classList.toggle('mon-fkt-leer', n === 0);
      b.setAttribute('aria-disabled', n === 0 ? 'true' : 'false');
      const zahl = b.querySelector('b');
      if (zahl) zahl.textContent = n;
    });
    if (keiner) keiner.hidden = zeilen.some(z => !z.hidden);
  }

  leiste.addEventListener('click', e => {
    const b = e.target.closest('button[data-mon-filter]');
    if (!b) return;
    const [feld, wert] = b.dataset.monFilter.split(':');
    leiste.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    zeilen.forEach(z => { z.hidden = !!feld && z.dataset[feld] !== wert; });
    falten();
  });
  document.querySelector('.mon-fkt')?.addEventListener('click', e => {
    const b = e.target.closest('a.mon-fkt-leer');
    if (b) e.preventDefault();          // a function with no case under the filter has nothing to show
  });
})();
