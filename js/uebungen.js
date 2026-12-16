// Miniübungen: Skizze (Punkte, Vektoren, Beschriftung) und Aufgaben.
// Neue Übung: weiteren Eintrag nach demselben Muster ergänzen, sie erscheint dann in der Auswahl am Beamer.
//   vektoren: Name → [Startpunkt, Endpunkt]
//   marken:   Name → [x, y] der Beschriftung
//   weg:      Lösung als Weg durch die Skizze, [Vektor, +1 oder -1] (−1 = gegen die Pfeilrichtung)
//   aus:      Vektoren, die in der Aufgabe verwendet werden dürfen
const UEBUNGEN = {
  'vektoren-vieleck': {
    titel: 'Addition und Subtraktion von Vektoren',
    hinweis: 'Bestimmen Sie die Vektoren. Wählen Sie die passenden Summanden durch Antippen nacheinander aus.',
    viewBox: '25 8 610 345',
    // Nur die Abhängigkeiten zwischen den Vektoren zählen; die Punkte sind so gewählt,
    // dass die Pfeile an jedem Eckpunkt weit auseinanderlaufen.
    punkte: {
      O: [320, 30],   // oben
      R: [590, 110],  // rechts oben
      U: [560, 330],  // unten rechts
      L: [130, 330],  // unten links
      W: [50, 100],   // links
    },
    vektoren: {
      a: ['O', 'L'],
      b: ['L', 'R'],
      c: ['L', 'U'],
      d: ['L', 'W'],
      e: ['U', 'W'],
      f: ['U', 'R'],
      g: ['O', 'R'],
      h: ['O', 'W'],
    },
    marken: {
      a: [231, 137],
      b: [374, 199],
      c: [345, 321],
      d: [108, 218],
      e: [312, 205],
      f: [594, 232],
      g: [447, 103],
      h: [193, 105],
    },
    aufgaben: [
      { id: 'i', nummer: 'i)', ziel: 'g', aus: ['a', 'b'], weg: [['a', 1], ['b', 1]] },
      { id: 'ii', nummer: 'ii)', ziel: 'f', aus: ['b', 'c'], weg: [['c', -1], ['b', 1]] },
      { id: 'iii', nummer: 'iii)', ziel: 'e', aus: ['c', 'd'], weg: [['c', -1], ['d', 1]] },
      { id: 'iv', nummer: 'iv)', ziel: 'e', aus: ['f', 'g', 'h'], weg: [['f', 1], ['g', -1], ['h', 1]] },
    ],
  },

  // Übung mit Auswahlaufgaben (art: 'aussagen', Aufgaben mit art: 'wahl'). Texte enthalten Formeln zwischen $…$.
  //   vor, nach: Satzteile vor und hinter der Lücke; luecke: Platzhalter vor der Auflösung
  //   pfeil: true = die Optionen stehen als Pfeilspalte auf dem Startbildschirm
  'logischer-schluss': {
    titel: 'Notwendige und hinreichende Bedingung',
    art: 'aussagen',
    hinweis: '',
    vorspann: String.raw`Seien $a, b \in \mathbb{R}$.`,
    links: '$a+b=0$',
    rechts: '$a=b=0$',
    // Kasten, der bei der Lösung erscheint: gilt die jeweilige Richtung, und warum (nicht)?
    begruendung: [
      { richtung: String.raw`$a=b=0 \Rightarrow a+b=0$`, gilt: true, grund: 'Denn: $0+0=0$' },
      { richtung: String.raw`$a+b=0 \Rightarrow a=b=0$`, gilt: false, grund: String.raw`Gegenbeispiel: $a=1,\ b=-1$ ergibt $a+b=0$` },
    ],
    aufgaben: (() => {
      const bedingung = [
        { wert: 'k', anzeige: 'keine' },
        { wert: 'n', anzeige: 'eine notwendige' },
        { wert: 'h', anzeige: 'eine hinreichende' },
        { wert: 'b', anzeige: 'eine notwendige und hinreichende' },
      ];
      return [
        {
          id: 'i', art: 'wahl', pfeil: true, nummer: 'i)', kopf: 'i) Wählen Sie den richtigen logischen Schluss aus:',
          vor: '$a+b=0$', luecke: '?', nach: '$a=b=0$',
          optionen: [
            { wert: 'l', anzeige: String.raw`$\Leftarrow$` },
            { wert: 'r', anzeige: String.raw`$\Rightarrow$` },
            { wert: 'b', anzeige: String.raw`$\Leftrightarrow$` },
          ],
          richtig: 'l',
        },
        {
          id: 'ii', art: 'wahl', nummer: 'ii)', kopf: 'ii)', vorab: 'Ergänzen Sie die folgenden Sätze:',
          vor: '$a+b=0$ ist', luecke: '…', nach: 'Bedingung für $a=b=0$.',
          optionen: bedingung, richtig: 'n',
        },
        {
          id: 'iii', art: 'wahl', nummer: 'iii)', kopf: 'iii)',
          vor: '$a=b=0$ ist', luecke: '…', nach: 'Bedingung für $a+b=0$.',
          optionen: bedingung, richtig: 'h',
        },
      ];
    })(),
  },

  // Übung mit Vektorpaaren im R² (art: 'paare'): Die Studierenden geben je Teilaufgabe zwei Vektoren ein.
  //   test: welche Eigenschaft geprüft wird (siehe Pruefung.kategorie); beispiel: wird bei der Lösung gezeigt
  //   beobachtung: bei der Lösung zeigen, wie viele richtige Paare auch eine andere Teilaufgabe erfüllen
  'vektorpaare': {
    titel: 'Orthogonal, (anti)parallel, linear (un)abhängig',
    art: 'paare',
    // Klick auf „Auswertung“ beendet die Abgabe und gibt alle Teilaufgaben frei (Rückmeldung sofort auf den Handys)
    freigabeBeiAuswertung: true,
    // Startbildschirm: Auflistung mit „liste“ der Teilaufgaben, danach dieser Satzschluss
    nachsatz: 'sind.',
    hinweis: '',
    vorspann: String.raw`Geben Sie zwei Vektoren $\vec{a}, \vec{b} \in \mathbb{R}^2$ mit $\vec{a}, \vec{b} \neq \vec{0}$ an, die`,
    // „parallel“ wie im Skript: a = s·b mit s > 0; „antiparallel“: a = s·b mit s < 0
    aufgaben: [
      { id: 'i', art: 'paar', nummer: 'i)', eigenschaft: 'orthogonal sind', liste: 'orthogonal,', test: 'orthogonal', beispiel: [[1, 2], [-2, 1]], beobachtung: 'v' },
      { id: 'ii', art: 'paar', nummer: 'ii)', eigenschaft: 'parallel sind', liste: 'parallel,', test: 'parallel', beispiel: [[1, 2], [2, 4]], beobachtung: 'iv' },
      { id: 'iii', art: 'paar', nummer: 'iii)', eigenschaft: 'antiparallel sind', liste: 'antiparallel,', test: 'antiparallel', beispiel: [[1, 2], [-1, -2]], beobachtung: 'iv' },
      { id: 'iv', art: 'paar', nummer: 'iv)', eigenschaft: 'linear abhängig sind', liste: 'linear abhängig,', test: 'abhaengig', beispiel: [[1, 2], [-2, -4]], beobachtung: 'ii' },
      { id: 'v', art: 'paar', nummer: 'v)', eigenschaft: 'linear unabhängig sind', liste: 'linear unabhängig', test: 'unabhaengig', beispiel: [[1, 2], [3, 1]] },
    ],
  },

  // Knobelaufgabe mit Skizze (art: 'tisch', Zeichnung und Animation in js/tisch.js).
  // Aufgabe mit art: 'zahl' = freie Eingabe einer ganzen Zahl, die Einheit steht rechts neben dem Feld.
  'tisch-katze-schildkroete': {
    titel: 'Wie hoch ist der Tisch?',
    art: 'tisch',
    hinweis: '',
    vorspann: 'Wie hoch ist der Tisch?',
    aufgaben: [
      {
        id: 'i', art: 'zahl', nummer: 'Tischhöhe', frage: 'Wie hoch ist der Tisch?', einheit: 'cm', richtig: 150,
        grund: [
          'Rechtes Bild so auf linkes Bild stellen, dass die Katzen genau übereinander liegen.',
          'Die beiden Maßpfeile reichen dann über zwei Tischhöhen: 170 cm + 130 cm = 300 cm.',
          'Also ist der Tisch 150 cm hoch.',
        ],
      },
    ],
  },

  // Knobelaufgabe mit Skizze (art: 'melone', Zeichnung und Animation in js/melone.js).
  //   testfalsch: falsche Antworten für die Test-Stimmen im Demo-Modus
  'wassermelone': {
    titel: 'Die Wassermelone',
    art: 'melone',
    hinweis: '',
    vorspann: 'Eine Wassermelone wiegt 4 kg und besteht zu 99 % aus Wasser. Sie liegt einige Zeit in der Sonne und verliert dabei Wasser, bis sie nur noch zu 98 % aus Wasser besteht. Wie viel wiegt sie jetzt?',
    aufgaben: [
      {
        id: 'i', art: 'zahl', nummer: 'Gewicht', frage: 'Wie viel wiegt die Melone jetzt?', einheit: 'g', richtig: 2000,
        testfalsch: [3960, 3960, 3920, 3980, 3900, 3000],
        grund: [
          'Es verdunstet nur Wasser. Die Trockenmasse bleibt: 1 % von 4 kg = 40 g.',
          'Nachher machen diese 40 g schon 2 % der Melone aus.',
          'Also wiegt die Melone 40 g : 0,02 = 2000 g = 2 kg.',
        ],
      },
    ],
  },

  // Auswahl-Übung (art: 'auswahl'): Aufgaben in Gruppen (gruppen: gemeinsame Frage, darf leer sein), je Aufgabe Text, Optionen, richtige Antwort
  //   frage: kurze Frage für die Beamer-Auswertung
  //   mehrfach: true = mehrere Antworten wählbar, richtig ist dann eine Liste
  //   untereinander: true = Antwortknöpfe untereinander (für lange Formeln)
  //   grund: Zeilen der Begründung, die bei der Lösung erscheinen
  'gleichungen-geraden-ebenen': {
    titel: 'Lösungen von Gleichungen, Geraden und Ebenen',
    art: 'auswahl',
    hinweis: '',
    gruppen: [
      { nr: '1', text: String.raw`Wie viele Lösungen $x \in \mathbb{R}$ hat die Gleichung?` },
      { nr: '2', text: '' },
    ],
    // Nummerierung durchgehend i) bis vi); die Gruppen steuern nur die gemeinsame Frage
    aufgaben: (() => {
      const anzahl = [
        { wert: '0', anzeige: 'keine' },
        { wert: '1', anzeige: 'genau eine' },
        { wert: '2', anzeige: 'genau zwei' },
        { wert: 'u', anzeige: 'unendlich viele' },
      ];
      const v = (a, b, c) => String.raw`\begin{pmatrix} ${a} \\ ${b} \\ ${c} \end{pmatrix}`;
      const gleichung = (teil, tex, richtig, grund) => ({
        id: teil, art: 'wahl', gruppe: '1', teil: teil + ')', nummer: teil + ')',
        text: `$${tex}$`, frage: `Wie viele Lösungen hat $${tex}$?`, optionen: anzahl, richtig, grund,
      });
      return [
        {
          ...gleichung('i', '3x-1=5', '1', [String.raw`$3x-1=5 \;\Leftrightarrow\; 3x=6 \;\Leftrightarrow\; x=2$`]),
          vorab: String.raw`Wie viele Lösungen $x \in \mathbb{R}$ hat die Gleichung?`,
        },
        gleichung('ii', 'x^2=4', '2', [String.raw`$x=2$ und $x=-2$, denn $(\pm 2)^2=4$`]),
        gleichung('iii', '(x+1)^2=x^2+2x', '0', [
          String.raw`$(x+1)^2=x^2+2x+1$, also`,
          String.raw`$x^2+2x+1=x^2+2x \;\Leftrightarrow\; 1=0$: Widerspruch`,
        ]),
        gleichung('iv', String.raw`\sin^2(x)+\cos^2(x)=1`, 'u', [String.raw`Die Gleichung gilt für alle $x \in \mathbb{R}$.`]),
        {
          id: 'v', art: 'wahl', gruppe: '2', teil: 'v)', nummer: 'v)', untereinander: true, mehrfach: true,
          text: String.raw`Welche Gleichung beschreibt die Gerade durch $P=(1,0,2)$ und $Q=(3,1,2)$?`,
          frage: String.raw`Gerade durch $P=(1,0,2)$ und $Q=(3,1,2)$`,
          optionen: [
            { wert: 'a', anzeige: String.raw`$\vec{x}=Q+s\cdot${v(-2, -1, 0)}$` },
            { wert: 'b', anzeige: String.raw`$\vec{x}=P+s\cdot${v(3, 1, 2)}$` },
            { wert: 'c', anzeige: String.raw`$\vec{x}=${v(2, 1, 0)}+s\cdot${v(1, 0, 2)}$` },
          ],
          richtig: ['a'],
          grund: [
            String.raw`Richtungsvektor $\overrightarrow{QP}=P-Q=${v(-2, -1, 0)}$, Aufpunkt $Q$`,
            String.raw`$${v(3, 1, 2)}$ gehört zum Punkt $Q$, ist aber kein Richtungsvektor der Geraden.`,
            String.raw`$${v(2, 1, 0)}$ ist ein Richtungsvektor, aber kein Punkt der Geraden.`,
          ],
        },
        {
          id: 'vi', art: 'wahl', gruppe: '2', teil: 'vi)', nummer: 'vi)', mehrfach: true,
          text: String.raw`Wählen Sie Vektoren aus, die Normalenvektoren der Ebene $E: x+y-z=1$ sind.`,
          frage: String.raw`Normalenvektoren von $E: x+y-z=1$`,
          optionen: [
            { wert: 'a', anzeige: `$${v(1, 1, -1)}$` },
            { wert: 'b', anzeige: `$${v(1, 1, 1)}$` },
            { wert: 'c', anzeige: `$${v(-2, -2, 2)}$` },
          ],
          richtig: ['a', 'c'],
          grund: [
            String.raw`Die Koeffizienten von $x$, $y$, $z$ bilden einen Normalenvektor: $\vec{n}=${v(1, 1, -1)}$`,
            String.raw`Jedes Vielfache $\neq\vec{0}$ ist auch einer, z. B. $${v(-2, -2, 2)}=-2\vec{n}$`,
            String.raw`$${v(1, 1, 1)}$ ist kein Vielfaches von $\vec{n}$.`,
          ],
        },
      ];
    })(),
  },

  // Folgen (Kapitel 9). Aufgabe mit art: 'schranke' = Eingabe einer Zahl, bei der viele Antworten richtig sind.
  //   groesse: Formelzeichen vor dem Eingabefeld
  //   ab / bis: richtig ist jede Zahl >= ab bzw. <= bis
  //   beispiel: wird als Lösung genannt; testfalsch: falsche Antworten für die Test-Stimmen im Demo-Modus
  'folgen-eigenschaften': {
    titel: 'Eigenschaften von Folgen',
    art: 'auswahl',
    hinweis: '',
    gruppen: [
      { nr: '1', text: '' },
      { nr: '2', text: String.raw`Gegeben ist die Folge $a_k=\dfrac{k}{k+1}$ mit $ {k=0,1,2,\ldots}$` },
    ],
    aufgaben: [
      {
        id: 'i', art: 'wahl', gruppe: '1', teil: 'i)', nummer: 'i)',
        text: 'Folgen sind Funktionen. Wie lautet ihr Definitionsbereich?',
        frage: 'Definitionsbereich einer Folge',
        optionen: [
          { wert: 'z', anzeige: String.raw`$\mathbb{D}=\mathbb{Z}$` },
          { wert: 'r', anzeige: String.raw`$\mathbb{D}=\mathbb{R}$` },
          { wert: 'q', anzeige: String.raw`$\mathbb{D}=\mathbb{Q}$` },
          { wert: 'n', anzeige: String.raw`$\mathbb{D}=\mathbb{N}$` },
        ],
        richtig: 'n',
        grund: [
          String.raw`Jedem Index $k \in \mathbb{N}$ wird genau ein Folgenglied $a_k$ zugeordnet: $k \mapsto a_k$`,
          String.raw`Wir schreiben $a_k$ statt $f(k)$.`,
        ],
      },
      {
        id: 'ii', art: 'wahl', gruppe: '2', teil: 'ii)', nummer: 'ii)', mehrfach: true,
        vorab: String.raw`Gegeben ist die Folge $a_k=\dfrac{k}{k+1}$ mit $ {k=0,1,2,\ldots}$`,
        text: 'Die Folge ist … (mehrere Antworten möglich)',
        frage: 'Die Folge ist …',
        optionen: [
          { wert: 'a', anzeige: 'alternierend' },
          { wert: 'b', anzeige: 'monoton fallend' },
          { wert: 'c', anzeige: 'monoton steigend' },
          { wert: 'd', anzeige: 'streng monoton steigend' },
          { wert: 'e', anzeige: 'nach unten beschränkt' },
          { wert: 'f', anzeige: 'nach oben beschränkt' },
          { wert: 'g', anzeige: 'beschränkt' },
        ],
        richtig: ['c', 'd', 'e', 'f', 'g'],
        grund: [
          String.raw`$a_0=0,\ a_1=\tfrac12,\ a_2=\tfrac23,\ a_3=\tfrac34,\ \ldots$ Kein Glied ist negativ, also nicht alternierend.`,
          String.raw`$a_{k+1}-a_k=\tfrac{k+1}{k+2}-\tfrac{k}{k+1}=\tfrac{1}{(k+1)(k+2)}>0$, also streng monoton steigend.`,
          'Jede streng monoton steigende Folge ist auch monoton steigend.',
          'Nach unten und nach oben beschränkt heißt: beschränkt.',
        ],
      },
      {
        id: 'iii', art: 'schranke', gruppe: '2', teil: 'iii)', nummer: 'iii)',
        text: 'Geben Sie eine obere Schranke der Folge an.', frage: 'Obere Schranke $S_o$',
        groesse: 'S_o', ab: 1, beispiel: 1, testfalsch: [0, 0.5, 0.9, 0.99],
        grund: [
          String.raw`Der Zähler $k$ ist kleiner als der Nenner $k+1$, also $a_k<1$ für alle $k$.`,
          String.raw`Damit ist $S_o=1$ eine obere Schranke, und jede größere Zahl auch.`,
        ],
      },
      {
        id: 'iv', art: 'schranke', gruppe: '2', teil: 'iv)', nummer: 'iv)',
        text: 'Geben Sie eine untere Schranke der Folge an.', frage: 'Untere Schranke $S_u$',
        groesse: 'S_u', bis: 0, beispiel: 0, testfalsch: [1, 0.5, 0.1],
        grund: [
          String.raw`Zähler und Nenner sind nie negativ, also $a_k\geq 0$ für alle $k$.`,
          String.raw`Damit ist $S_u=0$ eine untere Schranke, und jede kleinere Zahl auch.`,
        ],
      },
    ],
  },
};
