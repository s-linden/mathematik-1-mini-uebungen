// Knobelaufgabe „Die Wassermelone“ (art: 'melone'): 4 kg, 99 % Wasser, trocknet auf 98 % Wasser.
// Lösung als Animation: 100 Kästchen zu je 40 g, eines davon Trockenmasse. Es verdunstet nur Wasser,
// bis das eine Kästchen 2 % ausmacht, also 1 von 50 Kästchen: 50 · 40 g = 2 kg.
// Gleiche Schnittstelle wie die Skizze: zuruecksetzen() und zeigeWeg(aufgabe, animieren).
const Melone = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const KLEIN = [0, 0, 790, 250];   // Ausschnitt mit der Aufgabe
  const GROSS = [0, 0, 790, 372];   // Platz für das Kästchenraster
  const ZELLE = 26, LUECKE = 4, RX = 20, RY = 20;

  function neu(name, attribute = {}, eltern) {
    const el = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attribute)) el.setAttribute(k, v);
    if (eltern) eltern.appendChild(el);
    return el;
  }

  function text(eltern, x, y, inhalt, klasse = '') {
    const t = neu('text', { x, y, class: klasse }, eltern);
    t.textContent = inhalt;
    return t;
  }

  // Wassermelone mit Streifen, Mittelpunkt (x, y)
  function melone(g, x, y) {
    const m = neu('g', { class: 'melone' }, g);
    neu('circle', { class: 'schale', cx: x, cy: y, r: 72 }, m);
    for (const d of [-48, -16, 16, 48]) {
      neu('path', { class: 'streifen', d: `M ${x + d * 0.45} ${y - 68} C ${x + d * 1.15} ${y - 25}, ${x + d * 1.15} ${y + 25}, ${x + d * 0.45} ${y + 68}` }, m);
    }
    neu('ellipse', { class: 'glanz', cx: x - 40, cy: y - 30, rx: 18, ry: 8, transform: `rotate(-25 ${x - 40} ${y - 30})` }, m);
    return m;
  }

  function sonne(g, x, y) {
    const s = neu('g', { class: 'sonne' }, g);
    for (let i = 0; i < 12; i++) {
      const w = (i * Math.PI) / 6;
      neu('line', { x1: x + Math.cos(w) * 30, y1: y + Math.sin(w) * 30, x2: x + Math.cos(w) * 42, y2: y + Math.sin(w) * 42 }, s);
    }
    neu('circle', { cx: x, cy: y, r: 23 }, s);
  }

  function aufgabe(svg) {
    const g = neu('g', { class: 'melone-aufgabe' }, svg);
    melone(g, 150, 100);
    text(g, 150, 205, 'Masse der Melone: 4 kg', 'beschriftung');
    text(g, 150, 238, '99 % Wasser', 'beschriftung');
    sonne(g, 395, 62);
    neu('line', { class: 'pfeil-linie', x1: 300, y1: 120, x2: 478, y2: 120 }, g);
    neu('path', { class: 'pfeil-kopf', d: 'M 490 120 l -16 -8 v 16 Z' }, g);
    text(g, 395, 155, 'einige Zeit', 'pfeil-text');
    text(g, 395, 181, 'in der Sonne', 'pfeil-text');
    melone(g, 640, 100);
    text(g, 640, 205, 'Masse der Melone: ? kg', 'beschriftung');
    text(g, 640, 238, '98 % Wasser', 'beschriftung');
  }

  function erstelle(box, uebung, { kompakt = false, frage = false } = {}) {
    const wurzel = document.createElement('div');
    wurzel.className = 'aussagen melone-box';
    wurzel.appendChild(Pruefung.mix(Object.assign(document.createElement('div'), { className: 'vorspann' }), uebung.vorspann));
    const svg = neu('svg', { class: 'melone-skizze', viewBox: KLEIN.join(' '), role: 'img',
      'aria-label': 'Links eine Wassermelone, Masse 4 kg, 99 % Wasser. Nach einiger Zeit in der Sonne rechts dieselbe Melone mit 98 % Wasser und unbekanntem Gewicht.' });
    wurzel.appendChild(svg);
    box.replaceChildren(wurzel);
    aufgabe(svg);
    if (frage || kompakt) return { zuruecksetzen() {}, zeigeWeg() {} };

    // Lösung: 10 × 10 Kästchen, Kästchen 0 ist die Trockenmasse. Verdunstet sind die Kästchen 50 bis 99.
    const loesung = neu('g', { class: 'melone-loesung' }, svg);
    const kaestchen = [];
    for (let i = 0; i < 100; i++) {
      const x = RX + (i % 10) * (ZELLE + LUECKE), y = RY + Math.floor(i / 10) * (ZELLE + LUECKE);
      kaestchen.push(neu('rect', { class: i === 0 ? 'trocken' : 'wasser', x, y, width: ZELLE, height: ZELLE, rx: 4 }, loesung));
    }
    const ly = RY + 10 * (ZELLE + LUECKE) + 14;
    neu('rect', { class: 'wasser', x: RX, y: ly, width: 22, height: 22, rx: 4 }, loesung);
    text(loesung, RX + 30, ly + 19, 'Wasser', 'legende');
    neu('rect', { class: 'trocken', x: RX + 130, y: ly, width: 22, height: 22, rx: 4 }, loesung);
    text(loesung, RX + 160, ly + 19, 'Trockenmasse', 'legende');

    const zeilen = [
      ['1 Kästchen = 40 g', 44, 1],
      ['Vorher: 100 Kästchen = 4 kg,', 98, 1],
      ['davon 1 Kästchen Trockenmasse.', 132, 1],
      ['Es verdunstet nur Wasser.', 186, 2],
      ['Nachher ist das eine Kästchen', 240, 2],
      ['2 %, also 1 von 50 Kästchen.', 274, 2],
      ['Melone: 50 · 40 g = 2 kg', 336, 2, ' ergebnis'],
    ];
    for (const [z, y, schritt, extra = ''] of zeilen) text(loesung, 345, y, z, `rechnung schritt${schritt}${extra}`);

    let lauf = 0;
    const setzeAusschnitt = (v) => svg.setAttribute('viewBox', v.join(' '));

    function zuruecksetzen() {
      lauf++;
      svg.classList.remove('loesung', 'fertig');
      kaestchen.forEach((k) => k.classList.remove('weg'));
      setzeAusschnitt(KLEIN);
    }

    function zeigeWeg(aufgabe, animieren) {
      zuruecksetzen();
      const ohneBewegung = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!animieren || ohneBewegung) {
        setzeAusschnitt(GROSS);
        svg.classList.add('loesung', 'fertig');
        kaestchen.slice(50).forEach((k) => k.classList.add('weg'));
        return;
      }
      const meinLauf = lauf;
      const start = performance.now();
      // 1. Ausschnitt vergrößern und Raster einblenden, 2. Wasser verdunstet Kästchen für Kästchen, 3. Rechnung
      svg.classList.add('loesung');
      (function schritt(jetzt) {
        if (meinLauf !== lauf) return;
        const p = Math.min(1, (jetzt - start) / 700);
        const e = p * (2 - p);
        setzeAusschnitt(KLEIN.map((a, i) => a + (GROSS[i] - a) * e));
        if (p < 1) return requestAnimationFrame(schritt);
        let i = 99;
        setTimeout(function verdunsten() {
          if (meinLauf !== lauf) return;
          kaestchen[i].classList.add('weg');
          if (--i >= 50) setTimeout(verdunsten, 40);
          else setTimeout(() => { if (meinLauf === lauf) svg.classList.add('fertig'); }, 400);
        }, 1500);
      })(start);
    }

    return { zuruecksetzen, zeigeWeg };
  }

  return { erstelle };
})();
