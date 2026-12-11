// Knobelaufgabe „Bergauf, bergab“ (art: 'fahrrad'): 2 km bergauf mit 15 km/h, dann 2 km bergab.
// Wie schnell bergab, damit der Durchschnitt i) 20 km/h, ii) 30 km/h beträgt?
// Lösung als Animation: Zeitbalken. Das Zeitbudget für 4 km ergibt sich aus dem Ziel-Durchschnitt,
// bergauf verbraucht davon schon 8 Minuten; der Rest bleibt für bergab (bei 30 km/h: nichts).
// Je Aufgabe steht in uebung.aufgaben: ziel (km/h), budget (min), rest (min), ergebnis (Text).
// Gleiche Schnittstelle wie die Skizze: zuruecksetzen(), zeigeWeg(aufgabe, animieren), aufgabe(a).
const Fahrrad = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const KLEIN = [0, 22, 790, 228];   // Ausschnitt mit der Aufgabe
  const GROSS = [0, 22, 790, 423];   // Platz für den Zeitbalken
  const X0 = 40, PRO_MIN = 50, BALKEN_Y = 318, BALKEN_H = 46; // 1 Minute = 50 Einheiten
  const BERGAUF = 8;                // 2 km mit 15 km/h = 8 min
  const STEIGUNG = (Math.atan2(130, 335) * 180) / Math.PI;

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

  // Fahrrad mit Hinterrad im Ursprung, fährt nach rechts
  function fahrrad(g, x, y, winkel) {
    const f = neu('g', { class: 'rad', transform: `translate(${x} ${y}) rotate(${winkel})` }, g);
    neu('circle', { cx: 0, cy: -16, r: 16 }, f);
    neu('circle', { cx: 52, cy: -16, r: 16 }, f);
    neu('path', { d: 'M 0 -16 L 20 -16 L 40 -42 L 16 -42 Z M 20 -16 L 12 -50 M 4 -50 L 20 -50 M 52 -16 L 42 -52 L 34 -54' }, f);
  }

  function aufgabe(svg) {
    const g = neu('g', { class: 'fahrrad-aufgabe' }, svg);
    neu('polyline', { class: 'strasse', points: '50,205 395,72 740,205' }, g);
    fahrrad(g, 92, 185, -STEIGUNG);
    // Hochschule am Ziel
    neu('path', { class: 'haus', d: 'M 705 205 v -46 l 30 -22 l 30 22 v 46 Z' }, g);
    text(g, 735, 242, 'Hochschule', 'ort');
    text(g, 40, 242, 'Start', 'ort start');
    text(g, 255, 202, '2 km bergauf', 'beschriftung');
    text(g, 255, 240, '15 km/h', 'beschriftung tempo');
    text(g, 535, 202, '2 km bergab', 'beschriftung');
    text(g, 535, 240, '? km/h', 'beschriftung tempo');
    const ziel = text(g, 610, 54, '', 'ziel');
    return ziel;
  }

  function erstelle(box, uebung, { kompakt = false, frage = false } = {}) {
    const wurzel = document.createElement('div');
    wurzel.className = 'aussagen fahrrad-box';
    wurzel.appendChild(Pruefung.mix(Object.assign(document.createElement('div'), { className: 'vorspann' }), uebung.vorspann));
    const svg = neu('svg', { class: 'fahrrad-skizze', viewBox: KLEIN.join(' '), role: 'img',
      'aria-label': 'Weg zur Hochschule: 2 km bergauf mit 15 km/h, dann 2 km bergab mit unbekannter Geschwindigkeit.' });
    wurzel.appendChild(svg);
    box.replaceChildren(wurzel);
    const ziel = aufgabe(svg);
    if (frage || kompakt) return { zuruecksetzen() {}, zeigeWeg() {} };

    // Lösung: Zeitbalken mit Minutenskala; Budget gestrichelt, bergauf orange, Rest für bergab grün
    const loesung = neu('g', { class: 'fahrrad-loesung' }, svg);
    const titel = text(loesung, X0, 290, '', 'rechnung');
    const budget = neu('rect', { class: 'budget', x: X0, y: BALKEN_Y, height: BALKEN_H, rx: 6 }, loesung);
    const auf = neu('rect', { class: 'bergauf', x: X0, y: BALKEN_Y, width: 0, height: BALKEN_H, rx: 6 }, loesung);
    const aufText = text(loesung, X0 + (BERGAUF * PRO_MIN) / 2, BALKEN_Y + 31, 'bergauf: 8 min', 'balken-text schritt2');
    const ab = neu('rect', { class: 'bergab schritt3', x: X0 + BERGAUF * PRO_MIN, y: BALKEN_Y, width: 0, height: BALKEN_H, rx: 6 }, loesung);
    const abText = text(loesung, 0, BALKEN_Y + 31, '', 'balken-text schritt3');
    const skala = neu('g', { class: 'skala' }, loesung);
    for (let m = 0; m <= 12; m++) {
      neu('line', { x1: X0 + m * PRO_MIN, y1: BALKEN_Y + BALKEN_H + 4, x2: X0 + m * PRO_MIN, y2: BALKEN_Y + BALKEN_H + 12 }, skala);
      text(skala, X0 + m * PRO_MIN, BALKEN_Y + BALKEN_H + 34, String(m));
    }
    text(skala, X0 + 12 * PRO_MIN + 22, BALKEN_Y + BALKEN_H + 34, 'min', 'einheit');
    const ergebnis = text(loesung, X0, 436, '', 'rechnung ergebnis schritt3');

    let lauf = 0;
    let aktuell = uebung.aufgaben[0];
    const setzeAusschnitt = (v) => svg.setAttribute('viewBox', v.join(' '));

    function zeigeAufgabe(a) {
      aktuell = a;
      ziel.textContent = `Ziel: Durchschnitt ${a.ziel} km/h`;
      titel.textContent = `4 km mit ${a.ziel} km/h dauern ${a.budget} min.`;
      budget.setAttribute('width', a.budget * PRO_MIN);
      ab.setAttribute('width', a.rest * PRO_MIN);
      abText.setAttribute('x', X0 + (BERGAUF + a.rest / 2) * PRO_MIN);
      abText.textContent = a.rest ? `bergab: ${a.rest} min` : '';
      ergebnis.textContent = a.ergebnis;
      svg.classList.toggle('unmoeglich', !a.rest);
    }

    function zuruecksetzen() {
      lauf++;
      svg.classList.remove('loesung', 'schritt2', 'fertig');
      wurzel.classList.remove('mit-loesung');
      auf.setAttribute('width', 0);
      setzeAusschnitt(KLEIN);
    }

    function zeigeWeg(a, animieren) {
      zuruecksetzen();
      zeigeAufgabe(a);
      const ohneBewegung = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!animieren || ohneBewegung) {
        setzeAusschnitt(GROSS);
        auf.setAttribute('width', BERGAUF * PRO_MIN);
        svg.classList.add('loesung', 'schritt2', 'fertig');
        wurzel.classList.add('mit-loesung');
        return;
      }
      const meinLauf = lauf;
      const start = performance.now();
      // 1. Ausschnitt vergrößern, Zeitbudget zeigen, 2. bergauf füllt 8 min, 3. Rest und Ergebnis
      svg.classList.add('loesung');
      wurzel.classList.add('mit-loesung'); // Platz für den Zeitbalken: Vorspann ausblenden, die Angaben stehen in der Skizze
      (function vergroessern(jetzt) {
        if (meinLauf !== lauf) return;
        const p = Math.min(1, (jetzt - start) / 700);
        const e = p * (2 - p);
        setzeAusschnitt(KLEIN.map((x, i) => x + (GROSS[i] - x) * e));
        if (p < 1) return requestAnimationFrame(vergroessern);
        setTimeout(() => {
          if (meinLauf !== lauf) return;
          const t0 = performance.now();
          (function fuellen(jetzt2) {
            if (meinLauf !== lauf) return;
            const q = Math.min(1, (jetzt2 - t0) / 1600);
            auf.setAttribute('width', BERGAUF * PRO_MIN * q);
            if (q < 1) return requestAnimationFrame(fuellen);
            svg.classList.add('schritt2');
            setTimeout(() => { if (meinLauf === lauf) svg.classList.add('fertig'); }, 900);
          })(t0);
        }, 1300);
      })(start);
    }

    zeigeAufgabe(aktuell);
    return { zuruecksetzen, zeigeWeg, aufgabe: (a) => { if (a !== aktuell) { zuruecksetzen(); zeigeAufgabe(a); } } };
  }

  return { erstelle };
})();
