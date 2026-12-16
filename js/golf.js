// Startbildschirm am Beamer: Jedes Handy, das den QR-Code geöffnet hat, ist ein Minigolfball auf dem Haufen.
// Beim Absenden wird ein Ball in das Loch geputtet. Aussehen wie die Punkte der A-oder-B-Umfrage:
// grau, solange nicht abgegeben ist, dann blau; gleiche Größen und gleicher Schatten.
const Golf = (() => {
  const GRAU = [154, 163, 174]; // --farbe-offen der A-oder-B-Umfrage
  const BLAU = [31, 95, 191];   // --farbe-a
  const TINTE = '#2b2622';      // Schläger, Loch und Fähnchen
  const radius = (n) => (n <= 40 ? 12 : n <= 100 ? 9 : n <= 200 ? 6.5 : 4.5);
  const ROLL_MS = 1300;
  const FALL_MS = 260;
  // Ablauf eines Schlags als Anteil der Schlagdauer
  const AUSGEHOLT = 0.45;
  const TREFFER = 0.58;
  const DURCHSCHWUNG = 0.72;

  // Aufschrift des Fähnchens als Federstriche: b = Breite, s = Striche; Grundlinie 0, Großbuchstaben bis 1
  const BAUCH = [[0.4, 0.4], [0.3, 0.55], [0.1, 0.53], [0, 0.27], [0.1, 0], [0.3, 0], [0.4, 0.2]];
  const BUCHSTABEN = {
    A: { b: 0.74, s: [[[0, 0], [0.31, 1]], [[0.31, 1], [0.62, 0]], [[0.1, 0.34], [0.52, 0.34]]] },
    b: { b: 0.56, s: [[[0, 1], [0, 0]], [[0, 0.36], [0.1, 0.55], [0.32, 0.53], [0.42, 0.27], [0.32, 0], [0.1, 0], [0, 0.16]]] },
    g: { b: 0.58, s: [BAUCH, [[0.41, 0.55], [0.41, 0.1], [0.41, -0.26], [0.22, -0.42], [0.02, -0.3]]] },
    a: { b: 0.6, s: [BAUCH, [[0.41, 0.55], [0.41, 0.12], [0.5, 0]]] },
    e: { b: 0.46, s: [[[0.03, 0.28], [0.4, 0.28], [0.36, 0.54], [0.08, 0.56], [0, 0.26], [0.1, -0.02], [0.3, -0.02], [0.41, 0.1]]] },
  };

  const weich = (t) => t * t * (3 - 2 * t);
  const klemme = (t) => Math.max(0, Math.min(1, t));

  function erstelle(box) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    box.replaceChildren(canvas);
    const ctx = canvas.getContext('2d');
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Gerät → Ball; zustand: 'haufen' → 'abschlag' → 'rollt' → 'weg'
    const baelle = new Map();
    let haufen = [];      // Bälle auf dem Haufen, der letzte liegt oben
    let warteschlange = []; // abgegeben, aber noch nicht geschlagen
    let schlag = null;    // { ball, start, dauer, getroffen }
    let plaetze = [];     // feste Plätze, haufen[i] liegt auf plaetze[i]
    let hoechststand = 0; // größte Zahl von Bällen, die je auf dem Haufen lag
    let form = '';
    let breite = 0;
    let hoehe = 0;
    let r = 11;
    let boden = 0;        // Höhe, auf der die Bälle aufliegen
    let offen = true;
    let erstesMal = true;
    let letzte = 0;
    let laeuft = false;

    const sichtbar = () => box.offsetParent !== null;
    const abschlagX = () => breite * 0.4;
    const loch = () => ({ x: breite - Math.max(70, breite * 0.09), rx: Math.max(17, r * 2), ry: Math.max(6, r * 0.7) });

    function vermessen() {
      if (!sichtbar()) return;
      const oben = box.getBoundingClientRect().top + window.scrollY;
      box.style.height = Math.max(140, Math.min(300, window.innerHeight - oben - 16)) + 'px';
      if (box.clientWidth !== breite || box.clientHeight !== hoehe) {
        breite = box.clientWidth;
        hoehe = box.clientHeight;
        boden = hoehe - 24;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(breite * dpr);
        canvas.height = Math.round(hoehe * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      ordneHaufen();
    }

    // Haufen als Pyramide; reicht die Höhe nicht, wird er unten breiter. Viele Bälle werden kleiner gezeichnet.
    // Die Form richtet sich nach der größten Zahl, die je auf dem Haufen lag: Sie wächst mit neuen Handys,
    // beim Abgeben wird aber nur von oben weggenommen, der Rest bleibt liegen.
    function ordneHaufen() {
      hoechststand = Math.max(hoechststand, haufen.length);
      if (!hoechststand) return;
      for (r = radius(hoechststand); r > 3; r -= 0.5) if (passt(hoechststand)) break;
      const { basis, reihen } = passt(hoechststand) || { basis: hoechststand, reihen: 1 };
      const neueForm = [basis, r, breite, boden].join();
      if (neueForm === form) return;
      form = neueForm;
      plaetze = [];
      const mitte = breite * 0.19;
      const seite = (b) => b.x ?? mitte;
      for (let reihe = 0; reihe < reihen; reihe++) {
        const k = basis - reihe;
        const ab = plaetze.length;
        // Jede Reihe füllt sich von der Mitte nach außen
        const reihenPlaetze = Array.from({ length: k }, (_, i) => ({ x: mitte + (i - (k - 1) / 2) * 2 * r, y: boden - r - reihe * r * 1.74 }))
          .sort((p, q) => Math.abs(p.x - mitte) - Math.abs(q.x - mitte));
        plaetze.push(...reihenPlaetze);
        // Beim Umbau behält jeder Ball in der Reihe seine Seite, damit nichts kreuzt
        const baelleDerReihe = haufen.slice(ab, ab + k).sort((p, q) => seite(p) - seite(q));
        const belegt = baelleDerReihe.map((_, i) => ab + i).sort((i, j) => plaetze[i].x - plaetze[j].x);
        belegt.forEach((platz, i) => { haufen[platz] = baelleDerReihe[i]; });
      }
    }

    // Kleinste Grundreihe, mit der n Bälle unter den oberen Rand passen; null = Haufen zu breit
    function passt(n) {
      const reihen = Math.max(1, Math.floor((boden - 2 * r - 8) / (r * 1.74)) + 1);
      for (let basis = 1; basis * 2 * r <= breite * 0.33; basis++) {
        const m = Math.min(basis, reihen);
        if (m * basis - (m * (m - 1)) / 2 >= n) return { basis, reihen: m };
      }
      return null;
    }

    function setze(geraete, abgabeOffen) {
      offen = abgabeOffen;
      const direkt = erstesMal || ruhig.matches || !sichtbar() || document.hidden;
      for (const g of geraete) {
        let b = baelle.get(g.id);
        if (!b) {
          b = { blau: 0, zustand: 'haufen', neu: true, direkt };
          baelle.set(g.id, b);
          haufen.push(b);
        }
        if (g.fertig && !b.fertig) {
          b.fertig = true;
          if (direkt) entferne(b);
          else warteschlange.push(b);
        }
      }
      erstesMal = false;
      const fertig = geraete.filter((g) => g.fertig).length;
      canvas.setAttribute('aria-label', `${fertig} Geräte haben abgegeben, ${geraete.length - fertig} sind noch dabei.`);
      vermessen();
      starte();
    }

    function entferne(b) {
      haufen = haufen.filter((x) => x !== b);
      b.zustand = 'weg';
    }

    function naechsterSchlag(jetzt) {
      if (schlag || !warteschlange.length) return;
      const b = warteschlange.shift();
      // Geschlagen wird immer der oberste Ball: Platz mit ihm tauschen, dann springt nichts.
      const oben = haufen[haufen.length - 1];
      if (b !== oben) {
        const i = haufen.indexOf(b);
        [haufen[i], haufen[haufen.length - 1]] = [oben, b];
        for (const k of ['x', 'y', 'neu', 'direkt']) [b[k], oben[k]] = [oben[k], b[k]];
      }
      haufen.pop();
      b.zustand = 'abschlag';
      b.von = { x: b.x, y: b.y };
      // Warten viele Bälle, wird schneller geschlagen.
      schlag = { ball: b, start: jetzt, dauer: Math.max(150, 1500 / (1 + warteschlange.length * 0.5)), getroffen: false };
    }

    function bewege(dt, jetzt) {
      for (let i = 0; i < haufen.length; i++) {
        const b = haufen[i];
        const ziel = plaetze[i];
        if (b.neu) {
          b.neu = false;
          b.x = ziel.x;
          b.y = b.direkt ? ziel.y : -r; // neue Bälle fallen von oben auf den Haufen
        }
        const k = 1 - Math.exp(-9 * dt);
        b.x += (ziel.x - b.x) * k;
        b.y += (ziel.y - b.y) * k;
      }
      naechsterSchlag(jetzt);
      if (schlag) {
        const t = (jetzt - schlag.start) / schlag.dauer;
        const b = schlag.ball;
        if (!schlag.getroffen) {
          // vom Haufen in einem kleinen Bogen vor den Schläger
          const s = weich(klemme(t / (AUSGEHOLT * 0.9)));
          const zielY = boden - r;
          b.blau = s;
          b.x = b.von.x + (abschlagX() - b.von.x) * s;
          b.y = b.von.y + (zielY - b.von.y) * s * s - Math.sin(Math.PI * s) * Math.min(18, b.von.y - r - 2);
        }
        if (!schlag.getroffen && t >= TREFFER) {
          schlag.getroffen = true;
          b.zustand = 'rollt';
          b.start = jetzt;
        }
        if (t >= 1) schlag = null;
      }
      for (const b of baelle.values()) {
        if (b.zustand !== 'rollt') continue;
        const t = (jetzt - b.start) / ROLL_MS;
        const s = klemme(t);
        b.x = abschlagX() + (loch().x - abschlagX()) * (s * (1.7 - 0.7 * s)); // rollt und wird langsamer
        b.y = boden - r;
        if (t >= 1) {
          const f = (jetzt - b.start - ROLL_MS) / FALL_MS;
          b.y += f * f * (2 * r + loch().ry + 4);
          if (f >= 1) b.zustand = 'weg';
        }
      }
    }

    function kugel(b) {
      const f = GRAU.map((g, i) => Math.round(g + (BLAU[i] - g) * b.blau));
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
      ctx.shadowBlur = 2 * (window.devicePixelRatio || 1);
      ctx.shadowOffsetY = window.devicePixelRatio || 1;
      ctx.fillStyle = `rgb(${f.join(',')})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
    }

    function zeichneSchlaeger(jetzt) {
      let winkel = 0; // positiv = ausgeholt (nach links)
      if (schlag) {
        const t = klemme((jetzt - schlag.start) / schlag.dauer);
        if (t < AUSGEHOLT) winkel = 0.42 * weich(t / AUSGEHOLT);
        else if (t < TREFFER) winkel = 0.42 * (1 - ((t - AUSGEHOLT) / (TREFFER - AUSGEHOLT)) ** 2);
        else if (t < DURCHSCHWUNG) winkel = -0.3 * Math.sin(((t - TREFFER) / (DURCHSCHWUNG - TREFFER)) * (Math.PI / 2));
        else winkel = -0.3 * (1 - weich((t - DURCHSCHWUNG) / (1 - DURCHSCHWUNG)));
      }
      const laenge = boden - 12;
      const kopfB = 14;
      const kopfH = 13;
      const griff = laenge * 0.3;
      ctx.save();
      ctx.translate(abschlagX() - r - kopfB / 2, boden - 2 - laenge);
      ctx.rotate(winkel);
      ctx.strokeStyle = TINTE;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Schaft: zwei dünne Linien mit kurzen Schattenstrichen, wie die Fahnenstange
      ctx.globalAlpha = 0.9;
      feder(strecke(-1.6, griff, -1.6, laenge - kopfH), 2000, 1.2, 0.4);
      feder(strecke(1.6, griff, 1.6, laenge - kopfH), 2050, 1.2, 0.4);
      ctx.globalAlpha = 0.5;
      for (let y = griff + 3, i = 0; y < laenge - kopfH; y += 4, i++) feder([[-1, y + 1.5], [1.5, y]], 2100 + i, 0.8, 0.2);

      // Griff: etwas dicker, schräg umwickelt
      ctx.globalAlpha = 0.9;
      feder([[-3.5, griff], [-3.8, griff / 2], [-3.2, 1], [0, -2], [3.2, 1], [3.8, griff / 2], [3.5, griff], [-3.5, griff]], 2200, 1.4, 0.4);
      ctx.globalAlpha = 0.65;
      for (let y = 4, i = 0; y < griff; y += 3, i++) feder([[-3.4, y + 2], [3.4, y - 1.5]], 2250 + i, 1, 0.3);

      // Schlägerkopf: Umriss doppelt gezogen, innen schraffiert, unten dichter
      const l = -kopfB / 2;
      const o = laenge - kopfH;
      const ecken = [...strecke(l, o, -l, o), ...strecke(-l, o, -l, laenge), ...strecke(-l, laenge, l, laenge), ...strecke(l, laenge, l, o)];
      ctx.globalAlpha = 0.9;
      feder(ecken, 2300, 1.5, 0.4);
      ctx.globalAlpha = 0.5;
      feder(ecken, 2350, 1, 0.9);
      ctx.globalAlpha = 0.7;
      for (let i = 1; i < 7; i++) {
        const x = l + (kopfB * i) / 7;
        feder([[x - 1.5, laenge - 1], [x + 1.5, i % 2 ? o + 1.5 : o + kopfH * 0.45]], 2400 + i, 1, 0.3);
      }
      ctx.restore();
    }

    // ---------- Boden, Loch, Fähnchen und Schläger wie mit der Feder gezeichnet ----------
    // Fester Pseudozufall, damit die Zeichnung stillsteht
    const zufall = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

    // Leicht zittrige Linie durch die Punkte
    function feder(punkte, saat, dicke = 1.3, zittern = 0.8) {
      const q = punkte.map(([x, y], i) => [x + (zufall(saat + i * 2) - 0.5) * 2 * zittern, y + (zufall(saat + i * 2 + 1) - 0.5) * 2 * zittern]);
      ctx.lineWidth = dicke;
      ctx.beginPath();
      ctx.moveTo(...q[0]);
      for (let i = 1; i < q.length - 1; i++) {
        ctx.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
      }
      ctx.lineTo(...q[q.length - 1]);
      ctx.stroke();
    }

    const strecke = (x1, y1, x2, y2) => {
      const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 22));
      return Array.from({ length: n + 1 }, (_, i) => [x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n]);
    };

    function zeichneBahn(l) {
      ctx.save();
      ctx.strokeStyle = TINTE;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Boden: zwei Striche übereinander, vor und hinter dem Loch, dazu Grashalme
      ctx.globalAlpha = 0.75;
      for (const [x1, x2, saat] of [[10, l.x - l.rx, 100], [l.x + l.rx, breite - 10, 300]]) {
        feder(strecke(x1, boden, x2, boden), saat, 1.4);
        ctx.globalAlpha = 0.35;
        feder(strecke(x1 + 4, boden + 2, x2 - 3, boden + 2), saat + 500, 1);
        ctx.globalAlpha = 0.75;
      }
      for (let i = 0; i * 95 < breite - 60; i++) {
        const x = 30 + i * 95 + zufall(i + 40) * 50;
        if (Math.abs(x - l.x) < l.rx + 12) continue;
        const y = boden + 8 + zufall(i + 70) * 8;
        for (let h = -1; h <= 1; h++) feder([[x + h * 2.5, y], [x + h * 4, y - 4], [x + h * 6.5, y - 7 - zufall(i + h + 9) * 3]], i * 7 + h, 1, 0.3);
      }

      // Loch: schraffiert, nach unten kreuzweise dichter
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(l.x, boden, l.rx, l.ry, 0, 0, 2 * Math.PI);
      ctx.clip();
      ctx.globalAlpha = 0.85;
      for (let x = -l.rx - l.ry, i = 0; x < l.rx + l.ry; x += 3, i++) {
        feder([[l.x + x - l.ry, boden + l.ry], [l.x + x + l.ry, boden - l.ry]], 700 + i, 1.1, 0.5);
        if (i % 2) feder([[l.x + x - l.ry, boden - l.ry], [l.x + x + l.ry, boden + l.ry]], 800 + i, 1, 0.5);
      }
      ctx.restore();
      const oval = (drehung, zugabe) => Array.from({ length: 27 }, (_, i) => {
        const w = drehung + (i / 24) * 2 * Math.PI;
        return [l.x + Math.cos(w) * (l.rx + zugabe), boden + Math.sin(w) * (l.ry + zugabe)];
      });
      ctx.globalAlpha = 0.9;
      feder(oval(0.4, 0), 900, 1.5, 0.4);
      ctx.globalAlpha = 0.5;
      feder(oval(2.6, 1.2), 950, 1, 0.6);
      // Schattenstriche rechts neben dem Loch
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 7; i++) {
        feder([[l.x + l.rx * 0.2 + i * 5, boden + l.ry + 7], [l.x + l.rx * 0.2 + i * 5 + 7, boden + l.ry + 2]], 1000 + i, 1, 0.4);
      }

      // Fahnenstange: zwei dünne Linien mit kurzen Schattenstrichen
      const sx = l.x + 2;
      const oben = 10;
      ctx.globalAlpha = 0.9;
      feder(strecke(sx - 1.5, boden, sx - 1.5, oben), 1100, 1.2, 0.4);
      feder(strecke(sx + 1.5, boden + 1, sx + 1.5, oben), 1150, 1.2, 0.4);
      ctx.globalAlpha = 0.5;
      for (let y = oben + 4, i = 0; y < boden; y += 4, i++) feder([[sx - 1, y + 1.5], [sx + 1.5, y]], 1200 + i, 0.8, 0.2);

      // Fähnchen: wehender Wimpel mit Aufschrift, nur Umriss und Schraffur
      const fh = Math.min(64, hoehe * 0.44);
      const fb = fh * 2.1;
      const welle = (s) => Math.sin(s * 5) * 3;
      const rand = (s, seite) => [ // s: 0 an der Stange bis 1 an der Spitze; seite: -1 oben, +1 unten
        sx - 2 - fb * s,
        oben + 2 + fh / 2 + (seite * fh * (1 - s)) / 2 + welle(s),
      ];
      const kante = (seite) => Array.from({ length: 8 }, (_, i) => rand(i / 7, seite));
      ctx.globalAlpha = 0.9;
      feder(kante(-1), 1300, 1.5, 0.5);
      feder(kante(1), 1350, 1.5, 0.5);
      ctx.globalAlpha = 0.5;
      feder(kante(-1), 1400, 1, 1.1);
      // Schraffur: kurze Striche am unteren Rand, zur Spitze hin durchgehend; die Schrift bleibt frei
      for (let i = 1; i < 25; i++) {
        const s = i / 26;
        const [x, yu] = rand(s, 1);
        const [x2, yo] = rand(Math.max(0, s - 0.05), -1);
        const anteil = s > 0.68 ? 0.9 : i % 2 ? 0.16 : 0.1;
        feder([[x, yu], [x + (x2 - x) * anteil, yu + (yo - yu) * anteil]], 1500 + i, 1, 0.4);
      }
      const em = fh * 0.33;
      const breiteText = [...'Abgabe'].reduce((w, c) => w + BUCHSTABEN[c].b, 0) * em;
      let tx = sx - 7 - breiteText;
      [...'Abgabe'].forEach((c, i) => {
        for (const [j, strich] of BUCHSTABEN[c].s.entries()) {
          const linie = strich.map(([x, y]) => {
            const px = tx + x * em;
            return [px, oben + 2 + fh / 2 + em * 0.3 - y * em + welle((sx - 2 - px) / fb)];
          });
          ctx.globalAlpha = 0.95;
          feder(linie, 1700 + i * 20 + j, 1.8, 0.25);
          ctx.globalAlpha = 0.4;
          feder(linie, 1900 + i * 20 + j, 1, 0.7);
        }
        tx += BUCHSTABEN[c].b * em;
      });
      ctx.restore();
    }

    function zeichne(jetzt) {
      const l = loch();
      ctx.clearRect(0, 0, breite, hoehe);
      zeichneBahn(l);

      ctx.globalAlpha = offen ? 1 : 0.35;
      haufen.forEach(kugel);
      ctx.globalAlpha = 1;
      zeichneSchlaeger(jetzt);
      if (schlag && schlag.ball.zustand === 'abschlag') kugel(schlag.ball);

      // Fallende Bälle verschwinden hinter dem vorderen Rand des Lochs.
      for (const b of baelle.values()) {
        if (b.zustand !== 'rollt') continue;
        ctx.save();
        if (b.y > boden - r) {
          ctx.beginPath();
          ctx.rect(0, 0, breite, boden);
          ctx.ellipse(l.x, boden, l.rx, l.ry, 0, 0, Math.PI);
          ctx.clip();
        }
        kugel(b);
        ctx.restore();
      }
    }

    function bild(jetzt) {
      if (!sichtbar()) {
        // Während der Auswertung steht alles still; wer schon abgegeben hat, ist danach im Loch.
        for (const b of [...baelle.values()]) if (b.fertig) entferne(b);
        warteschlange = [];
        schlag = null;
        laeuft = false;
        return;
      }
      const dt = Math.min(0.05, (jetzt - letzte) / 1000);
      letzte = jetzt;
      bewege(dt, jetzt);
      zeichne(jetzt);
      requestAnimationFrame(bild);
    }

    function starte() {
      if (laeuft || !sichtbar()) return;
      laeuft = true;
      letzte = performance.now();
      requestAnimationFrame(bild);
    }

    window.addEventListener('resize', vermessen);
    new ResizeObserver(vermessen).observe(box.parentElement); // z. B. wenn der QR-Code oder die Skizze erscheint

    return {
      setze,
      leeren() {
        baelle.clear();
        haufen = [];
        warteschlange = [];
        schlag = null;
        hoechststand = 0;
        form = '';
        erstesMal = true;
      },
    };
  }

  return { erstelle };
})();
