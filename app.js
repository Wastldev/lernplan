/* ==========================================================================
   Lernplan · Core Data, Chronological Scheduler & Interactive UI
   Pure Vanilla JS · LocalStorage Persistence · GitHub Pages Ready
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "wastldev_lernplan_state_v1";
  const STATE_VERSION = 2;
  const START_DATE = "2026-12-17";
  const END_DATE = "2027-01-28";

  const SUBJECTS = {
    mg1: {
      id: "mg1",
      shortName: "MG1",
      name: "Mathematik",
      fullName: "Mathematik (MG1)",
      examDate: "2027-01-16",
      focusDates: ["2027-01-13", "2027-01-14", "2027-01-15"],
    },
    gp1: {
      id: "gp1",
      shortName: "GP1",
      name: "Programmieren",
      fullName: "Programmieren (GP1)",
      examDate: "2027-01-18",
      focusDates: ["2027-01-17"],
    },
    inf1: {
      id: "inf1",
      shortName: "INF1",
      name: "Informatik",
      fullName: "Informatik (INF1)",
      examDate: "2027-01-28",
      focusDates: ["2027-01-25", "2027-01-26", "2027-01-27"],
    },
  };

  const DEFAULT_HOLIDAYS = {
    "2026-12-24": "Heiligabend",
    "2026-12-25": "1. Weihnachtstag",
    "2026-12-26": "2. Weihnachtstag",
    "2026-12-31": "Silvester",
    "2027-01-01": "Neujahr",
  };

  const EXAM_BY_DATE = {
    "2027-01-16": "mg1",
    "2027-01-18": "gp1",
    "2027-01-28": "inf1",
  };

  const FOCUS_BY_DATE = {
    "2027-01-13": "mg1",
    "2027-01-14": "mg1",
    "2027-01-15": "mg1",
    "2027-01-17": "gp1",
    "2027-01-25": "inf1",
    "2027-01-26": "inf1",
    "2027-01-27": "inf1",
  };

  /* Dedicated Review & Practice Days once new material is completed */
  const REVIEW_BY_DATE = {
    "2027-01-05": { subject: "gp1", hint: "Code-Drill & C-Übungen" },
    "2027-01-06": { subject: "mg1", hint: "Übungsblätter & Rechnen" },
    "2027-01-07": { subject: "gp1", hint: "Pointer, Heap & Fehlersuche" },
    "2027-01-08": { subject: "mg1", hint: "Analysis & Lineare Algebra" },
    "2027-01-09": { subject: "gp1", hint: "Altklausuren & Code-Drill" },
    "2027-01-10": { subject: "mg1", hint: "Altklausuren & Lücken" },
    "2027-01-11": { subject: "mg1", hint: "Probeklausur MG1" },
    "2027-01-12": { subject: "mg1", hint: "Formel- & Endcheck" },
    "2027-01-13": { subject: "mg1", hint: "Altklausuren & Vertiefung" },
    "2027-01-14": { subject: "mg1", hint: "Schwachstellen & Rechnen" },
    "2027-01-15": { subject: "mg1", hint: "Letzter Durchgang & Ruhe" },
    "2027-01-17": { subject: "gp1", hint: "Code-Drill & Altklausuren" },
    "2027-01-21": { subject: "inf1", hint: "Zahlensysteme & IEEE 754" },
    "2027-01-22": { subject: "inf1", hint: "CMOS, Bool & KV-Diagramme" },
    "2027-01-23": { subject: "inf1", hint: "Flip-Flops & Automaten" },
    "2027-01-24": { subject: "inf1", hint: "Assembler & Speicher-Übungen" },
    "2027-01-25": { subject: "inf1", hint: "Rechen- & Konstruktionsaufgaben" },
    "2027-01-26": { subject: "inf1", hint: "Altklausuren INF1" },
    "2027-01-27": { subject: "inf1", hint: "Letzter Durchgang & Endcheck" },
  };

  /* Difficulty Ranking (Machbar / Mittel / Schwer) — shown in Checklist & Day Drawer only */
  const DIFFICULTY_META = {
    easy: { label: "Machbar", className: "diff-easy" },
    medium: { label: "Mittel", className: "diff-medium" },
    hard: { label: "Schwer", className: "diff-hard" },
  };

  const UNIT_DIFFICULTY = {
    // MG1
    "mg1-1": "easy",
    "mg1-2": "easy",
    "mg1-3": "medium",
    "mg1-4": "easy",
    "mg1-5": "easy",
    "mg1-6": "medium",
    "mg1-7": "medium",
    "mg1-8": "easy",
    "mg1-9": "easy",
    "mg1-10": "hard",
    "mg1-11": "medium",
    "mg1-12": "medium",
    "mg1-13": "hard",
    "mg1-14": "hard",
    // GP1
    "gp1-1": "easy",
    "gp1-2": "easy",
    "gp1-3": "medium",
    "gp1-4": "medium",
    "gp1-5": "medium",
    "gp1-6": "hard",
    "gp1-7": "hard",
    "gp1-8": "medium",
    // INF1
    "inf1-1": "easy",
    "inf1-2": "easy",
    "inf1-3": "easy",
    "inf1-4": "medium",
    "inf1-5": "medium",
    "inf1-6": "medium",
    "inf1-7": "hard",
    "inf1-8": "hard",
    "inf1-9": "medium",
    "inf1-10": "hard",
  };

  /* All 32 Study Units — strictly chronological per subject */
  const UNITS_CATALOG = [
    // --- Mathematik / MG1 (14) ---
    {
      id: "mg1-1",
      subject: "mg1",
      order: 1,
      code: "MG1-A1",
      title: "Aussagenlogik, Tautologien & Quantoren",
      details: [
        "Junktoren (¬, ∧, ∨, ⇒, ⇔), Wahrheitstafeln, Modus Ponens",
        "De Morgan, Kontraposition (¬B ⇒ ¬A), Negation von A ⇒ B",
        "Quantorennegation: ¬(∀x: P(x)) ≡ ∃x: ¬P(x)",
      ],
    },
    {
      id: "mg1-2",
      subject: "mg1",
      order: 2,
      code: "MG1-A2",
      title: "Mengen & Abbildungen",
      details: [
        "Operationen, Potenzmenge |P(A)| = 2^n, Kartesisches Produkt",
        "Injektiv, Surjektiv, Bijektiv formal beweisen/widerlegen",
        "Verkettung (g ∘ f)(x) = g(f(x)) & Umkehrabbildung f⁻¹",
      ],
    },
    {
      id: "mg1-3",
      subject: "mg1",
      order: 3,
      code: "MG1-A3",
      title: "Beweismethoden & Vollständige Induktion",
      details: [
        "Direkter Beweis, Kontraposition & Widerspruchsbeweis",
        "Sigma- (∑), Pi-Notation (∏) & Indexverschiebung",
        "4 Schritte (IA, IV, IB, IS): Summen, Teilbarkeit, Ungleichungen",
      ],
    },
    {
      id: "mg1-4",
      subject: "mg1",
      order: 4,
      code: "MG1-A4",
      title: "Binomialkoeffizienten & Pascalsches Dreieck",
      details: [
        "(n über k) = n!/(k!(n-k)!), Symmetrie & Additionsgesetz",
        "Binomischer Lehrsatz (a + b)^n & Zeilensumme 2^n",
      ],
    },
    {
      id: "mg1-5",
      subject: "mg1",
      order: 5,
      code: "MG1-A5",
      title: "Lineare Gleichungssysteme (LGS) & Gauß",
      details: [
        "Zeilenstufenform, Rückwärtseinsetzen & Parameterlösung",
        "Lösbarkeit über Rang(A) vs. Rang(A|b) (n - r Parameter)",
      ],
    },
    {
      id: "mg1-6",
      subject: "mg1",
      order: 6,
      code: "MG1-A6",
      title: "Matrizen, Rang & Inverse (Gauß-Jordan)",
      details: [
        "Matrixmultiplikation (nicht kommutativ!), (AB)^T = B^T A^T",
        "Rangbestimmung & Inverse A⁻¹ (2×2-Formel & Gauß-Jordan)",
      ],
    },
    {
      id: "mg1-7",
      subject: "mg1",
      order: 7,
      code: "MG1-A7",
      title: "Determinanten, Laplace-Entwicklung & Cramersche Regel",
      details: [
        "2×2, 3×3 (Sarrus), n×n Laplace-Entwicklung & Zeilenregeln (det(λA) = λ^n det(A))",
        "Invertierbarkeit (det ≠ 0) & Cramersche Regel",
      ],
    },
    {
      id: "mg1-8",
      subject: "mg1",
      order: 8,
      code: "MG1-B1",
      title: "Grundlagen-Check & MGÜ-Ungleichungen",
      details: [
        "Potenzen, Wurzeln (√(x²) = |x|), Logarithmengesetze",
        "Dreiecksungleichung, Betrags- & Bruchungleichungen",
      ],
    },
    {
      id: "mg1-9",
      subject: "mg1",
      order: 9,
      code: "MG1-B2",
      title: "Reelle Funktionen & Umkehrfunktion",
      details: [
        "Definitions-/Wertebereich, Symmetrie, Monotonie, Beschränktheit",
        "Umkehrfunktion f⁻¹ bestimmen inkl. D_{f⁻¹} = W_f",
      ],
    },
    {
      id: "mg1-10",
      subject: "mg1",
      order: 10,
      code: "MG1-B3",
      title: "Folgen, Reihen & Konvergenzkriterien",
      details: [
        "Folgen-Grenzwerte (Potenz-Kürzen, Wurzel-Trick ∞-∞, e^a)",
        "Geometrische/Harmonische Reihe, Quotient, Wurzel, Majorante, Leibniz",
      ],
    },
    {
      id: "mg1-11",
      subject: "mg1",
      order: 11,
      code: "MG1-B4",
      title: "Grenzwerte, Stetigkeit & Zwischenwertsatz",
      details: [
        "Links-/Rechtsgrenzwert an Nahtstellen & hebbare Lücken",
        "Zwischenwertsatz (Nullstellen) & Satz vom Min/Max",
      ],
    },
    {
      id: "mg1-12",
      subject: "mg1",
      order: 12,
      code: "MG1-B5",
      title: "Differentialrechnung I, MWS & L'Hôpital",
      details: [
        "Produkt-, Quotienten- & Kettenregel fehlerfrei anwenden",
        "Satz 6.21 Mittelwertsatz & Regel von L'Hôpital (0/0, ∞/∞)",
      ],
    },
    {
      id: "mg1-13",
      subject: "mg1",
      order: 13,
      code: "MG1-B6",
      title: "Kurvendiskussion, Taylor & Integralrechnung",
      details: [
        "Monotonie, Extrema, Wendepunkte & Tangente / Taylor T_n",
        "Hauptsatz, Grundintegrale, Partielle Integration & Substitution",
      ],
    },
    {
      id: "mg1-14",
      subject: "mg1",
      order: 14,
      code: "MG1-B7",
      title: "Gewöhnliche Differentialgleichungen (DGL 1. Ordnung) & 1,0-Endcheck",
      details: [
        "Trennung der Variablen (y' = g(x)·h(y)), lineare DGL 1. Ordnung",
        "Anfangswertproblem (AWP: Konstante C bestimmen) & 1,0-Endcheck",
      ],
    },

    // --- Programmieren / GP1 (8) ---
    {
      id: "gp1-1",
      subject: "gp1",
      order: 1,
      code: "GP1-1",
      title: "C-Grundlagen, Operatoren & I/O (gdp1-1/2)",
      details: [
        "4 Phasen der Build-Pipeline (Präprozessor → Linker)",
        "Datentypen (int, double, char, size_t) & Format-Specifier",
        "Integer-Division vs. explizites Casting (double)a / b",
        "++i vs. i++, Kurzschlussauswertung (&&, ||)",
        "Schleifen (for, while, do-while), break/continue, UB",
      ],
    },
    {
      id: "gp1-2",
      subject: "gp1",
      order: 2,
      code: "GP1-2",
      title: "switch, bool, enum, typedef & union (gdp1-3)",
      details: [
        "switch : case, default, gewolltes/ungewolltes Fall-through",
        "<stdbool.h> (bool, true, false) & Wahrheitswerte in C",
        "enum: automatische & explizite Nummerierung",
        "typedef Typ-Aliase, union & Bitfields",
      ],
    },
    {
      id: "gp1-3",
      subject: "gp1",
      order: 3,
      code: "GP1-3",
      title: "Getrennte Übersetzung & Linkage (gdp1-4)",
      details: [
        "Header (.h Deklarationen) vs. Quellen (.c Definitionen)",
        "Include-Guards (#ifndef / #define / #endif) & Makefile",
        "Speicherklassen: static (2 Bedeutungen!), extern, volatile",
        "Compiler-Fehler vs. Linker-Fehler (undefined reference)",
      ],
    },
    {
      id: "gp1-4",
      subject: "gp1",
      order: 4,
      code: "GP1-4",
      title: "Funktionen, Stackframes & Rekursion (gdp1-5)",
      details: [
        "Call-by-Value vs. Pointer-Übergabe (Original ändern)",
        "Stack-Aufbau (Stackframes, LIFO, Stack Overflow)",
        "Rekursion: Basisfall + Rekursionsschritt",
        "Rekursions-Tracing (Ausgaben vor & nach rekursivem Aufruf)",
      ],
    },
    {
      id: "gp1-5",
      subject: "gp1",
      order: 5,
      code: "GP1-5",
      title: "Arrays, C-Strings & Structs (gdp1-6)",
      details: [
        "1D/2D-Arrays im Speicher & Array-Decay bei Übergabe",
        "Nullterminierte Strings (\\0), strlen, strcpy, strcmp",
        "sizeof(s) vs. strlen(s) & Buffer Overflows",
        "struct, Punktoperator ., Pfeiloperator -> & Padding",
      ],
    },
    {
      id: "gp1-6",
      subject: "gp1",
      order: 6,
      code: "GP1-6",
      title: "Pointer, Speicherlayout & Arithmetik (gdp1-7a)",
      details: [
        "Adressoperator &, Dereferenzierung *, Doppelzeiger **",
        "Pointer-Arithmetik (p + k springt um k * sizeof(*p))",
        "Äquivalenz a[i] == *(a + i) & const-Pointer",
        "4 Speicherbereiche: Text, Data/BSS, Stack, Heap",
      ],
    },
    {
      id: "gp1-7",
      subject: "gp1",
      order: 7,
      code: "GP1-7",
      title: "Heap, Verkettete Listen & Fehlersuche (gdp1-7b)",
      details: [
        "malloc, calloc (0-init), realloc, free & NULL-Check",
        "Einfach verkettete Listen: Einfügen, Durchlaufen, Freigeben",
        "Memory Leak, Dangling Pointer, Use-After-Free, Double Free",
        "Altklausur-Drill: Fehler in C-Snippets sicher finden",
      ],
    },
    {
      id: "gp1-8",
      subject: "gp1",
      order: 8,
      code: "GP1-8",
      title: "Bitoperationen, Datei-I/O & argc/argv",
      details: [
        "Bitoperatoren (&, |, ^, ~, <<, >>) & 4 Bit-Idiome",
        "Datei-I/O: FILE*, fopen, fgets, fprintf, fclose",
        "Kommandozeilenargumente: int argc, char *argv[]",
      ],
    },

    // --- Informatik / INF1 (10) ---
    {
      id: "inf1-1",
      subject: "inf1",
      order: 1,
      code: "INF1-1",
      title: "Algorithmen, ggT & O-Notation (einf1-1)",
      details: [
        "Algorithmusbegriff & 5 Eigenschaften (Finitheit, Terminierung ...)",
        "Deterministisch vs. Determiniert",
        "Euklidischer Algorithmus (ggT, koprim, Pseudocode)",
        "Zeit-/Speichereffizienz & O-Notation (Komplexitätsklassen)",
      ],
    },
    {
      id: "inf1-2",
      subject: "inf1",
      order: 2,
      code: "INF1-2",
      title: "Zahlensysteme & Codierung (einf1-2)",
      details: [
        "Stellenwertsysteme: Dezimal, Dual, Oktal, Hexadezimal",
        "Umrechnungen (Restwertmethode, 3er-/4er-Blöcke, Horner)",
        "Bit-Bedarf ⌈log2(M)⌉, SI (kB) vs. IEC (KiB)",
        "ASCII, Unicode, UTF-8, Base64, Gray-Code",
        "Parität, Hamming-Distanz (Erkennung/Korrektur), Huffman",
      ],
    },
    {
      id: "inf1-3",
      subject: "inf1",
      order: 3,
      code: "INF1-3",
      title: "Negative Zahlen & Zweierkomplement (einf1-3)",
      details: [
        "Vorzeichen-Betrag vs. Einerkomplement vs. Zweierkomplement",
        "Wertebereich [-2^(n-1), 2^(n-1) - 1] & MSB-Gewicht (-2^(n-1))",
        "Bildung (Invertieren + 1) & Sign Extension",
        "Addition, Subtraktion & Overflow vs. Carry-Out",
      ],
    },
    {
      id: "inf1-4",
      subject: "inf1",
      order: 4,
      code: "INF1-4",
      title: "Festkomma- & Gleitkommazahlen (einf1-4)",
      details: [
        "Festkommazahlen (Qm.n): Umrechnung, Auflösung Δ = 2^(-n)",
        "Periodische Binärbrüche (0,1_10) & Rundungsfehler",
        "IEEE 754 Single Precision (32 Bit: 1V / 8E Bias 127 / 23M)",
        "Hidden Bit, Hin- & Rückrechnung (Dezimal ↔ Hex)",
        "Spezialwerte: ±0, Denormalisiert, ±∞, NaN",
      ],
    },
    {
      id: "inf1-5",
      subject: "inf1",
      order: 5,
      code: "INF1-5",
      title: "Halbleiter, Transistoren & CMOS (einf1-5)",
      details: [
        "Halbleiter, n-/p-Dotierung, Sperrschicht & Diode",
        "n-MOSFET (leitet bei 1) vs. p-MOSFET (leitet bei 0)",
        "CMOS-Prinzip: Pull-Up (pMOS) & Pull-Down (nMOS)",
        "Schaltungen: NOT (2T), NAND (4T), NOR (4T), AND/OR (6T)",
      ],
    },
    {
      id: "inf1-6",
      subject: "inf1",
      order: 6,
      code: "INF1-6",
      title: "Boolesche Algebra & Schaltnetze (einf1-7a)",
      details: [
        "Grundgatter, Gesetze (De Morgan, Absorption) & NAND/NOR-Basis",
        "Kanonische Normalformen: KDNF (Minterme) & KKNF (Maxterme)",
        "KV-Diagramme (Gray-Achsen, 2^k-Blöcke, Ränder, Don't-Care)",
        "Halb-/Volladdierer, 4-Bit Addierer/Subtraktor (XOR + sub), MUX",
      ],
    },
    {
      id: "inf1-7",
      subject: "inf1",
      order: 7,
      code: "INF1-7",
      title: "Schaltwerke, Flip-Flops & Automaten (einf1-7b)",
      details: [
        "Schaltnetz vs. Schaltwerk, Takt (Clock), Latch vs. Flip-Flop",
        "SR-FF, D-FF, JK-FF (Toggle) & T-FF inkl. Wahrheitstafeln",
        "n-Bit-Register, Schieberegister & Zähler",
        "Mealy- vs. Moore-Automat & Schaltwerksentwurf",
      ],
    },
    {
      id: "inf1-8",
      subject: "inf1",
      order: 8,
      code: "INF1-8",
      title: "Rechnerarchitektur & Assembler (einf1-8)",
      details: [
        "Von-Neumann- vs. Harvard-Architektur & Flaschenhals",
        "Fetch-Decode-Execute-Zyklus & 3-stufige Pipeline",
        "Register (PC, IR, SP, Statusflags Z/N/C/V, NX-Flag)",
        "Opcodes, Adressierungsarten, Sprünge, Stack & Tracing",
      ],
    },
    {
      id: "inf1-9",
      subject: "inf1",
      order: 9,
      code: "INF1-9",
      title: "Speicherhierarchie, Busse & Peripherie (einf1-9)",
      details: [
        "Speicherhierarchie (Register → Cache → RAM → SSD) & Lokalität",
        "SRAM vs. DRAM (Refresh) vs. ROM/EEPROM/Flash",
        "Systembus (Adress-, Daten-, Steuerbus) & Adressraum 2^n",
        "Peripherie & I/O: MMIO, Polling vs. Interrupts vs. DMA",
      ],
    },
    {
      id: "inf1-10",
      subject: "inf1",
      order: 10,
      code: "INF1-10",
      title: "Formale Sprachen & Automaten (einf1-9/10)",
      details: [
        "Alphabet Σ, Wörter, ε, Σ*, Σ⁺, Sprache L ⊆ Σ*",
        "Chomsky-Grammatik G=(V,Σ,P,S), Ableitung & Syntaxbaum",
        "Chomsky-Hierarchie Typ 0, 1, 2 & 3 & Automatenmodelle",
        "Reguläre Ausdrücke, DEA/NEA (5-Tupel), Wort-Akzeptanz & Pumping",
      ],
    },
  ];

  /* ========================================================================
     Date Helpers (local calendar dates, ISO YYYY-MM-DD, no DST bugs)
     ======================================================================== */
  function parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function toISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getSystemTodayISO() {
    return toISO(new Date());
  }

  function diffDays(fromISO, toISOVal) {
    const a = parseISO(fromISO);
    const b = parseISO(toISOVal);
    return Math.round((b - a) / 86400000);
  }

  function getAllDatesInRange(startISO, endISO) {
    const dates = [];
    const cur = parseISO(startISO);
    const end = parseISO(endISO);
    while (cur <= end) {
      dates.push(toISO(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return dates;
  }

  function formatShortDE(iso) {
    const [, m, d] = iso.split("-");
    return `${d}.${m}.`;
  }

  function formatFullDE(iso) {
    const d = parseISO(iso);
    return d.toLocaleDateString("de-DE", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function formatCompactDE(iso) {
    const d = parseISO(iso);
    return d.toLocaleDateString("de-DE", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
    });
  }

  const ALL_PLAN_DATES = getAllDatesInRange(START_DATE, END_DATE);

  /* ========================================================================
     Eligibility & Smart Holiday Check
     ======================================================================== */
  function isDateEligibleForSubject(iso, subjectId, blockedSet) {
    if (iso < START_DATE || iso >= SUBJECTS[subjectId].examDate) return false;
    if (EXAM_BY_DATE[iso]) return false;
    if (blockedSet && blockedSet.has(iso)) return false;
    const focusSub = FOCUS_BY_DATE[iso];
    if (focusSub && focusSub !== subjectId) return false;
    return true;
  }

  function computeSmartDefaultBlockedDates() {
    const holidayDates = Object.keys(DEFAULT_HOLIDAYS);
    const holidaySet = new Set(holidayDates);

    // Check if every subject has enough free study days even with all 5 holidays blocked
    const hasEnoughBuffer = Object.keys(SUBJECTS).every((subId) => {
      const unitCount = UNITS_CATALOG.filter((u) => u.subject === subId).length;
      const eligibleCount = ALL_PLAN_DATES.filter((d) =>
        isDateEligibleForSubject(d, subId, holidaySet)
      ).length;
      return eligibleCount >= unitCount;
    });

    return hasEnoughBuffer ? holidayDates : [];
  }

  /* ========================================================================
     Baseline Plan Generator (Immutable originalDate per unit)
     ~2 topics/day so all 3 subjects finish early with rich Review & Practice days
     ======================================================================== */
  function buildInitialBaseline(initialBlockedList) {
    const blockedSet = new Set(initialBlockedList);
    const baseline = {};

    const mg1Units = UNITS_CATALOG.filter((u) => u.subject === "mg1").sort((a, b) => a.order - b.order);
    const gp1Units = UNITS_CATALOG.filter((u) => u.subject === "gp1").sort((a, b) => a.order - b.order);
    const inf1Units = UNITS_CATALOG.filter((u) => u.subject === "inf1").sort((a, b) => a.order - b.order);

    // Phase 1 free days before MG1 Full-Focus (Dec 17 .. Jan 12, skipping blocked holidays)
    const phase1Days = ALL_PLAN_DATES.filter(
      (d) => d < "2027-01-13" && !blockedSet.has(d) && !EXAM_BY_DATE[d]
    );
    // Phase 2 free days after GP1 exam (Jan 19 .. Jan 27, skipping blocked days)
    const phase2Days = ALL_PLAN_DATES.filter(
      (d) => d > SUBJECTS.gp1.examDate && d < SUBJECTS.inf1.examDate && !blockedSet.has(d) && !EXAM_BY_DATE[d]
    );

    // Pair MG1 (14 units) with alternating GP1 (8 units) & INF1 first 6 units = 28 units across 14 days (2/day)
    // Exact partner sequence (14 slots: 8 GP1 + 6 INF1, strictly chronological within each subject)
    const partnerPattern = [
      "gp1", "inf1", "gp1", "inf1", "gp1", "inf1", "gp1",
      "inf1", "gp1", "gp1", "inf1", "gp1", "gp1", "inf1",
    ];
    let gpIdx = 0;
    let infIdx = 0;

    mg1Units.forEach((mgUnit, i) => {
      const day = phase1Days[Math.min(i, phase1Days.length - 1)];
      baseline[mgUnit.id] = day;

      const partnerSub = partnerPattern[i];
      if (partnerSub === "gp1" && gpIdx < gp1Units.length) {
        baseline[gp1Units[gpIdx].id] = day;
        gpIdx += 1;
      } else if (partnerSub === "inf1" && infIdx < inf1Units.length) {
        baseline[inf1Units[infIdx].id] = day;
        infIdx += 1;
      }
    });

    // Any remaining GP1 units (fallback)
    while (gpIdx < gp1Units.length) {
      baseline[gp1Units[gpIdx].id] = phase1Days[phase1Days.length - 1];
      gpIdx += 1;
    }

    // Remaining INF1 units (INF1-7..INF1-10) -> 2 units/day starting right after GP1 exam (Jan 19, Jan 20)
    const remainingInf = inf1Units.slice(infIdx);
    remainingInf.forEach((infUnit, i) => {
      const dayIdx = Math.min(Math.floor(i / 2), phase2Days.length - 1);
      baseline[infUnit.id] = phase2Days[dayIdx];
    });

    return baseline;
  }

  /* ========================================================================
     State Management & Persistence (with automatic v1 -> v2 migration)
     ======================================================================== */
  function createFreshState() {
    const defaultBlocked = computeSmartDefaultBlockedDates();
    const baselineDates = buildInitialBaseline(defaultBlocked);
    return {
      version: STATE_VERSION,
      baselineDates, // immutable map { [unitId]: originalDate }
      blockedDates: defaultBlocked, // array of ISO date strings
      completed: {}, // { [unitId]: isoDateWhenCompleted }
      manualDates: {}, // { [unitId]: isoDate } (manual drag-and-drop overrides)
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createFreshState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.baselineDates || Object.keys(parsed.baselineDates).length !== UNITS_CATALOG.length) {
        const fresh = createFreshState();
        saveState(fresh);
        return fresh;
      }
      parsed.blockedDates = Array.isArray(parsed.blockedDates) ? parsed.blockedDates : [];
      parsed.completed = parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {};
      parsed.manualDates = parsed.manualDates && typeof parsed.manualDates === "object" ? parsed.manualDates : {};

      // Seamless migration from v1 to v2 (2 topics/day baseline) while preserving checkmarks & blocked days
      if (parsed.version !== STATE_VERSION) {
        const defaultBlocked = computeSmartDefaultBlockedDates();
        parsed.baselineDates = buildInitialBaseline(defaultBlocked);
        parsed.manualDates = {};
        parsed.version = STATE_VERSION;
        saveState(parsed);
      }
      return parsed;
    } catch {
      const fresh = createFreshState();
      saveState(fresh);
      return fresh;
    }
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }
  }

  /* ========================================================================
     Dynamic Schedule Calculation (with originalDate restoration & catch-up)
     ======================================================================== */
  function computeSchedule(currentState) {
    const blockedSet = new Set(currentState.blockedDates);
    const scheduledUnits = [];
    const byDate = {};
    ALL_PLAN_DATES.forEach((d) => {
      byDate[d] = [];
    });

    // Track daily load so multiple displaced units distribute cleanly if needed
    const dailyLoad = {};
    ALL_PLAN_DATES.forEach((d) => {
      dailyLoad[d] = 0;
    });

    // Pre-count completed units on their pinned date
    UNITS_CATALOG.forEach((u) => {
      if (currentState.completed[u.id]) {
        const d = currentState.completed[u.id];
        if (dailyLoad[d] !== undefined) dailyLoad[d] += 1;
      }
    });

    // Process each subject in strict chronological order (1 -> N)
    Object.keys(SUBJECTS).forEach((subId) => {
      const subUnits = UNITS_CATALOG.filter((u) => u.subject === subId).sort((a, b) => a.order - b.order);
      const eligibleDates = ALL_PLAN_DATES.filter((d) => isDateEligibleForSubject(d, subId, blockedSet));
      const allTheoreticalDates = ALL_PLAN_DATES.filter((d) => isDateEligibleForSubject(d, subId, null));

      let minAllowedDate = START_DATE;

      subUnits.forEach((unit) => {
        const originalDate = currentState.baselineDates[unit.id];
        const manualDate = currentState.manualDates[unit.id] || null;
        const completedDate = currentState.completed[unit.id] || null;
        const isCompleted = Boolean(completedDate);

        let currentDate;

        if (isCompleted) {
          // Completed units remain untouched on the date they were checked off
          currentDate = completedDate;
        } else {
          const desiredDate = manualDate || originalDate;

          if (!blockedSet.has(desiredDate) && eligibleDates.includes(desiredDate)) {
            // Desired date (typically originalDate) is open -> stays or snaps right back!
            currentDate = desiredDate;
          } else {
            // Desired date is blocked -> shift forward chronologically to next free eligible date
            const afterCandidates = eligibleDates.filter((d) => d > desiredDate && d >= minAllowedDate);
            if (afterCandidates.length > 0) {
              // Pick the earliest free eligible day after desiredDate (strict chronological catch-up)
              // Prefer an empty day if within 2 days, otherwise earliest candidate
              const immediateWindow = afterCandidates.slice(0, 2);
              const emptyNearby = immediateWindow.find((d) => dailyLoad[d] === 0);
              currentDate = emptyNearby || afterCandidates[0];
            } else {
              // Zero data loss fallback: no open day after desiredDate before exam -> pick latest open day before desiredDate
              const beforeCandidates = eligibleDates.filter((d) => d < desiredDate);
              if (beforeCandidates.length > 0) {
                currentDate = beforeCandidates[beforeCandidates.length - 1];
              } else {
                // Extreme edge case: every single day before exam was blocked -> keep on last theoretical day before exam
                currentDate = allTheoreticalDates[allTheoreticalDates.length - 1] || originalDate;
              }
            }
          }

          if (currentDate > minAllowedDate) {
            minAllowedDate = currentDate;
          }
          if (dailyLoad[currentDate] !== undefined) {
            dailyLoad[currentDate] += 1;
          }
        }

        const isRescheduled = currentDate !== originalDate;
        const entry = {
          ...unit,
          difficulty: UNIT_DIFFICULTY[unit.id] || "medium",
          originalDate,
          manualDate,
          currentDate,
          isCompleted,
          isRescheduled,
          rescheduledFrom: isRescheduled ? originalDate : null,
        };

        scheduledUnits.push(entry);
        if (!byDate[currentDate]) byDate[currentDate] = [];
        byDate[currentDate].push(entry);
      });
    });

    // Sort units within each day: rescheduled catch-up items first (or chronological by subject & order)
    const subjectRank = { mg1: 1, gp1: 2, inf1: 3 };
    Object.keys(byDate).forEach((d) => {
      byDate[d].sort((a, b) => {
        if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
        if (subjectRank[a.subject] !== subjectRank[b.subject]) {
          return subjectRank[a.subject] - subjectRank[b.subject];
        }
        return a.order - b.order;
      });
    });

    return { scheduledUnits, byDate };
  }

  /* ========================================================================
     App Runtime State
     ======================================================================== */
  let state = loadState();
  let activeView = "calendar"; // "calendar" | "checklist"
  let activeFilter = "all";
  let activeDifficultyFilter = "all"; // "all" | "easy" | "medium" | "hard"
  let selectedDateISO = null;
  let recentlyDroppedUnitId = null;
  let suppressNextTileClick = false;
  let toastTimer = null;

  /* ========================================================================
     DOM References
     ======================================================================== */
  const els = {
    todaySubtitle: document.getElementById("todaySubtitle"),
    overallProgressText: document.getElementById("overallProgressText"),
    openTodayBtn: document.getElementById("openTodayBtn"),
    viewTabs: document.querySelectorAll(".view-tab"),
    calendarToolbar: document.getElementById("calendarToolbar"),
    calendarContainer: document.getElementById("calendarContainer"),
    checklistContainer: document.getElementById("checklistContainer"),
    rescheduledCountBadge: document.getElementById("rescheduledCountBadge"),
    filterPills: document.querySelectorAll(".filter-pill"),
    countdownCards: document.querySelectorAll(".countdown-card"),
    drawerBackdrop: document.getElementById("drawerBackdrop"),
    dayDrawer: document.getElementById("dayDrawer"),
    drawerBadges: document.getElementById("drawerBadges"),
    drawerTitle: document.getElementById("drawerTitle"),
    drawerSubtitle: document.getElementById("drawerSubtitle"),
    closeDrawerBtn: document.getElementById("closeDrawerBtn"),
    drawerLockBtn: document.getElementById("drawerLockBtn"),
    drawerLockIcon: document.getElementById("drawerLockIcon"),
    drawerLockLabel: document.getElementById("drawerLockLabel"),
    drawerDaySummary: document.getElementById("drawerDaySummary"),
    drawerBody: document.getElementById("drawerBody"),
    resetPlanBtn: document.getElementById("resetPlanBtn"),
    resetModalBackdrop: document.getElementById("resetModalBackdrop"),
    cancelResetBtn: document.getElementById("cancelResetBtn"),
    confirmResetBtn: document.getElementById("confirmResetBtn"),
    toast: document.getElementById("toast"),
  };

  /* ========================================================================
     SVG Icons
     ======================================================================== */
  const ICONS = {
    lockClosed: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    lockOpen: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.5"/></svg>`,
    check: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  };

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2800);
  }

  /* ========================================================================
     Actions
     ======================================================================== */
  function toggleBlockDate(iso) {
    if (EXAM_BY_DATE[iso]) {
      showToast("Prüfungstage können nicht gesperrt werden.");
      return;
    }

    const idx = state.blockedDates.indexOf(iso);
    if (idx === -1) {
      state.blockedDates.push(iso);
      state.blockedDates.sort();
      saveState(state);
      renderAll();
      showToast(`${formatShortDE(iso)} gesperrt · offene Themen wurden automatisch verschoben.`);
    } else {
      state.blockedDates.splice(idx, 1);
      saveState(state);
      renderAll();
      showToast(`${formatShortDE(iso)} entsperrt · ursprüngliche Themen wurden wiederhergestellt.`);
    }
  }

  function toggleCompleteUnit(unitId, currentDate) {
    if (state.completed[unitId]) {
      delete state.completed[unitId];
    } else {
      state.completed[unitId] = currentDate;
    }
    saveState(state);
    renderAll();
  }

  function moveUnitManually(unitId, targetISO) {
    const originalDate = state.baselineDates[unitId];
    if (!targetISO || targetISO === originalDate) {
      delete state.manualDates[unitId];
      showToast("Thema zurück auf seinen Ursprungstag gesetzt.");
    } else {
      state.manualDates[unitId] = targetISO;
      showToast(`Thema auf den ${formatShortDE(targetISO)} verschoben.`);
    }
    saveState(state);
    renderAll();
  }

  function resetAll() {
    state = createFreshState();
    activeFilter = "all";
    saveState(state);
    closeResetModal();
    renderAll();
    showToast("Lernplan wurde auf den Startzustand zurückgesetzt.");
  }

  /* ========================================================================
     Render: Header & Countdowns
     ======================================================================== */
  function renderHeaderAndCountdowns(schedule) {
    const todayISO = getSystemTodayISO();
    const dayNum = diffDays(START_DATE, todayISO) + 1;
    const todayFormatted = formatFullDE(todayISO);

    if (dayNum >= 1 && todayISO <= END_DATE) {
      els.todaySubtitle.textContent = `${todayFormatted} · Tag ${dayNum} von ${ALL_PLAN_DATES.length}`;
    } else {
      els.todaySubtitle.textContent = todayFormatted;
    }

    const totalDone = schedule.scheduledUnits.filter((u) => u.isCompleted).length;
    els.overallProgressText.textContent = `${totalDone} / ${UNITS_CATALOG.length}`;

    const rescheduledOpenCount = schedule.scheduledUnits.filter((u) => u.isRescheduled && !u.isCompleted).length;
    els.rescheduledCountBadge.textContent = String(rescheduledOpenCount);

    Object.keys(SUBJECTS).forEach((subId) => {
      const sub = SUBJECTS[subId];
      const daysLeft = diffDays(todayISO, sub.examDate);
      const daysEl = document.getElementById(`cd-${subId}-days`);
      const unitEl = document.getElementById(`cd-${subId}-unit`);

      if (daysLeft > 1) {
        daysEl.textContent = `Noch ${daysLeft}`;
        unitEl.textContent = "Tage";
      } else if (daysLeft === 1) {
        daysEl.textContent = "Morgen";
        unitEl.textContent = "1 Tag";
      } else if (daysLeft === 0) {
        daysEl.textContent = "Heute!";
        unitEl.textContent = "Prüfungstag";
      } else {
        daysEl.textContent = "Geschafft";
        unitEl.textContent = "Abgeschlossen";
      }

      const subUnits = schedule.scheduledUnits.filter((u) => u.subject === subId);
      const subDone = subUnits.filter((u) => u.isCompleted).length;
      const pct = Math.round((subDone / subUnits.length) * 100);

      document.getElementById(`prog-${subId}-count`).textContent = `${subDone} / ${subUnits.length} Einheiten erledigt`;
      document.getElementById(`prog-${subId}-pct`).textContent = `${pct} %`;
      document.getElementById(`prog-${subId}-bar`).style.width = `${pct}%`;
    });

    // Update filter visual state on pills & cards
    els.filterPills.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.filter === activeFilter);
    });
    els.countdownCards.forEach((card) => {
      card.classList.toggle("is-filtered", card.dataset.subjectCard === activeFilter);
    });
  }

  /* ========================================================================
     Render: Calendar (Dezember 2026 & Januar 2027)
     ======================================================================== */
  function getMonthGridDates(year, monthIndex, minISO, maxISO) {
    const first = new Date(year, monthIndex, 1);
    const last = new Date(year, monthIndex + 1, 0);

    // For December 2026, start on the Monday of the week containing START_DATE (Dec 14)
    const effectiveStart = parseISO(minISO) > first ? parseISO(minISO) : first;
    const startMonday = new Date(effectiveStart);
    const dayOfWeek = (startMonday.getDay() + 6) % 7; // Mon=0..Sun=6
    startMonday.setDate(startMonday.getDate() - dayOfWeek);

    const effectiveEnd = parseISO(maxISO) < last ? parseISO(maxISO) : last;
    const endSunday = new Date(effectiveEnd);
    const endDow = (endSunday.getDay() + 6) % 7;
    endSunday.setDate(endSunday.getDate() + (6 - endDow));

    const cells = [];
    const cur = new Date(startMonday);
    while (cur <= endSunday) {
      const iso = toISO(cur);
      const inRange = iso >= START_DATE && iso <= END_DATE && cur.getMonth() === monthIndex;
      cells.push({ iso, day: cur.getDate(), inRange });
      cur.setDate(cur.getDate() + 1);
    }
    return cells;
  }

  function matchesFilter(unit) {
    if (activeFilter === "all") return true;
    if (activeFilter === "rescheduled") return unit.isRescheduled && !unit.isCompleted;
    return unit.subject === activeFilter;
  }

  function renderCalendar(schedule) {
    const todayISO = getSystemTodayISO();
    const blockedSet = new Set(state.blockedDates);

    const months = [
      { year: 2026, month: 11, label: "Dezember 2026", minISO: START_DATE, maxISO: "2026-12-31" },
      { year: 2027, month: 0, label: "Januar 2027", minISO: "2027-01-01", maxISO: END_DATE },
    ];

    const weekdays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
    els.calendarContainer.innerHTML = "";

    months.forEach((m) => {
      const section = document.createElement("section");
      section.className = "month-section";

      const cells = getMonthGridDates(m.year, m.month, m.minISO, m.maxISO);
      const monthUnits = schedule.scheduledUnits.filter((u) => u.currentDate >= m.minISO && u.currentDate <= m.maxISO);
      const monthDone = monthUnits.filter((u) => u.isCompleted).length;

      section.innerHTML = `
        <div class="month-header">
          <h2 class="month-title">${m.label}</h2>
          <span class="month-meta">${monthDone} / ${monthUnits.length} Einheiten erledigt</span>
        </div>
        <div class="weekday-row">
          ${weekdays.map((w) => `<div class="weekday-label">${w}</div>`).join("")}
        </div>
        <div class="calendar-grid"></div>
      `;

      const grid = section.querySelector(".calendar-grid");

      cells.forEach((cell) => {
        const tile = document.createElement("div");
        tile.className = "day-tile";

        if (!cell.inRange) {
          tile.classList.add("is-out-of-range");
          tile.innerHTML = `<div class="day-tile-top"><span class="day-num">${cell.day}.</span></div>`;
          grid.appendChild(tile);
          return;
        }

        const iso = cell.iso;
        const units = schedule.byDate[iso] || [];
        const isBlocked = blockedSet.has(iso);
        const examSub = EXAM_BY_DATE[iso] || null;
        const focusSub = FOCUS_BY_DATE[iso] || null;
        const reviewInfo = REVIEW_BY_DATE[iso] || null;
        const isToday = iso === todayISO;
        const allDone = units.length > 0 && units.every((u) => u.isCompleted);
        const openCount = units.filter((u) => !u.isCompleted).length;
        const isOverloaded = !isBlocked && openCount >= 3;

        tile.dataset.date = iso;
        tile.setAttribute("role", "button");
        tile.setAttribute("tabindex", "0");
        tile.setAttribute("aria-label", formatFullDE(iso));

        if (isToday) tile.classList.add("is-today");
        if (isBlocked) tile.classList.add("is-blocked");
        if (examSub) tile.classList.add("is-exam", `exam-${examSub}`);
        if (focusSub && !isBlocked) tile.classList.add(`focus-${focusSub}`);
        else if (reviewInfo && !isBlocked && units.length === 0) tile.classList.add(`review-${reviewInfo.subject}`);
        if (allDone) tile.classList.add("is-all-done");

        // Top row
        const topHTML = `
          <div class="day-tile-top">
            <div class="day-date-group">
              <span class="day-num">${cell.day}.</span>
              ${isToday ? `<span class="today-badge">Heute</span>` : ""}
            </div>
            <div class="day-top-right">
              ${allDone ? `<span class="done-check-dot" title="Alle Themen erledigt">${ICONS.check}</span>` : ""}
              ${
                !examSub
                  ? `<button type="button" class="tile-lock-btn" data-lock-date="${iso}" title="${
                      isBlocked ? "Tag entsperren" : "Tag sperren"
                    }" aria-label="${isBlocked ? "Tag entsperren" : "Tag sperren"}">
                      ${isBlocked ? ICONS.lockClosed : ICONS.lockOpen}
                    </button>`
                  : ""
              }
            </div>
          </div>
        `;

        // Meta badges (Focus / Exam / Overload)
        const badges = [];
        if (examSub) {
          badges.push(`<span class="mini-badge mini-exam">Prüfung</span>`);
        } else if (focusSub && !isBlocked) {
          badges.push(`<span class="mini-badge mini-focus-${focusSub}">Full-Focus ${SUBJECTS[focusSub].shortName}</span>`);
        } else if (reviewInfo && !isBlocked && units.length === 0) {
          badges.push(`<span class="mini-badge mini-focus-${reviewInfo.subject}">Wiederholen · ${SUBJECTS[reviewInfo.subject].shortName}</span>`);
        }
        if (isOverloaded) {
          badges.push(`<span class="mini-badge mini-overload">Hohes Pensum</span>`);
        }

        const badgesHTML = badges.length > 0 ? `<div class="day-meta-badges">${badges.join("")}</div>` : "";

        // Body content
        let bodyHTML = "";
        if (examSub) {
          bodyHTML = `<div class="exam-card-label">${SUBJECTS[examSub].fullName}</div>`;
        } else if (isBlocked) {
          const reason = DEFAULT_HOLIDAYS[iso] ? DEFAULT_HOLIDAYS[iso] : "Gesperrt";
          bodyHTML = `<div class="blocked-label">${ICONS.lockClosed} ${reason}</div>`;
          if (units.length > 0) {
            bodyHTML =
              `<div class="tile-units">${units.map((u) => renderUnitPill(u)).join("")}</div>` + bodyHTML;
          }
        } else if (units.length > 0) {
          bodyHTML = `<div class="tile-units">${units.map((u) => renderUnitPill(u)).join("")}</div>`;
        } else if (reviewInfo) {
          const dimmed = activeFilter !== "all" && activeFilter !== reviewInfo.subject ? " is-dimmed" : "";
          bodyHTML = `
            <div class="review-tag sub-${reviewInfo.subject}${dimmed}">
              <strong>Wiederholen &amp; Üben</strong>
              <span>${reviewInfo.hint}</span>
            </div>
          `;
        } else {
          bodyHTML = `<div class="free-day-hint">Freier Puffer</div>`;
        }

        tile.innerHTML = topHTML + badgesHTML + bodyHTML;

        // Bind smooth pointer drag-and-drop on open unit pills
        tile.querySelectorAll(".unit-pill.is-draggable").forEach((pillEl) => {
          pillEl.addEventListener("pointerdown", (e) => startPillDrag(e, pillEl, schedule));
        });

        tile.addEventListener("click", (e) => {
          if (suppressNextTileClick) {
            suppressNextTileClick = false;
            return;
          }
          const lockBtn = e.target.closest("[data-lock-date]");
          if (lockBtn) {
            e.stopPropagation();
            toggleBlockDate(lockBtn.dataset.lockDate);
            return;
          }
          openDrawer(iso);
        });

        tile.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDrawer(iso);
          }
        });

        grid.appendChild(tile);
      });

      els.calendarContainer.appendChild(section);
    });
  }

  function renderUnitPill(unit) {
    const classes = ["unit-pill", `sub-${unit.subject}`];
    if (unit.isRescheduled && !unit.isCompleted) classes.push("is-rescheduled");
    if (unit.isCompleted) classes.push("is-done");
    else classes.push("is-draggable");
    if (!matchesFilter(unit)) classes.push("is-dimmed");
    if (unit.id === recentlyDroppedUnitId) classes.push("is-just-dropped");

    const tag = unit.isRescheduled && !unit.isCompleted ? ` · ↺ ${formatShortDE(unit.rescheduledFrom)}` : "";
    return `
      <div class="${classes.join(" ")}" data-unit-id="${unit.id}" data-unit-subject="${unit.subject}" title="${unit.code} – ${unit.title}${tag} (Zum Verschieben ziehen)">
        <span class="unit-pill-code">${unit.code}${tag}</span>
        <span class="unit-pill-title">${unit.title}</span>
      </div>
    `;
  }

  /* ========================================================================
     Smooth Pointer Drag & Drop Engine (Calendar Pills -> Day Tiles)
     ======================================================================== */
  function validateDropTarget(targetISO, subjectId) {
    const blockedSet = new Set(state.blockedDates);
    if (!targetISO) return { ok: false, reason: "" };
    if (EXAM_BY_DATE[targetISO]) return { ok: false, reason: "Prüfungstag" };
    if (blockedSet.has(targetISO)) return { ok: false, reason: "Tag gesperrt" };
    if (targetISO >= SUBJECTS[subjectId].examDate) return { ok: false, reason: "Nach Prüfungstermin" };
    const focusSub = FOCUS_BY_DATE[targetISO];
    if (focusSub && focusSub !== subjectId) {
      return { ok: false, reason: `Full-Focus ${SUBJECTS[focusSub].shortName}` };
    }
    return { ok: true, reason: "" };
  }

  function startPillDrag(downEvent, pillEl, schedule) {
    if (downEvent.button !== 0) return;
    const unitId = pillEl.dataset.unitId;
    const subjectId = pillEl.dataset.unitSubject;
    const unit = schedule.scheduledUnits.find((u) => u.id === unitId);
    if (!unit || unit.isCompleted) return;

    const startX = downEvent.clientX;
    const startY = downEvent.clientY;
    const rect = pillEl.getBoundingClientRect();
    const offsetX = startX - rect.left;
    const offsetY = startY - rect.top;

    let isDragging = false;
    let ghost = null;
    let tooltip = null;
    let hoveredTile = null;
    let hoveredDate = null;
    let hoveredValid = false;
    let hoveredReason = "";

    function clearTileHighlights() {
      if (hoveredTile) {
        hoveredTile.classList.remove("is-drop-target", "is-drop-invalid");
        hoveredTile = null;
      }
      hoveredDate = null;
      hoveredValid = false;
      hoveredReason = "";
    }

    function onPointerMove(e) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!isDragging) {
        if (Math.hypot(dx, dy) < 6) return;
        isDragging = true;
        document.body.classList.add("is-dragging");
        pillEl.classList.add("is-drag-source");

        ghost = pillEl.cloneNode(true);
        ghost.className = pillEl.className.replace("is-drag-source", "").replace("is-just-dropped", "") + " drag-ghost";
        ghost.style.width = `${rect.width}px`;
        ghost.style.height = `${rect.height}px`;
        document.body.appendChild(ghost);

        tooltip = document.createElement("div");
        tooltip.className = "drag-tooltip";
        document.body.appendChild(tooltip);
      }

      const x = e.clientX - offsetX;
      const y = e.clientY - offsetY;
      ghost.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.04) rotate(1.5deg)`;

      // Hit-test underlying calendar tile
      const hits = document.elementsFromPoint(e.clientX, e.clientY);
      const tile = hits.find((el) => el.classList && el.classList.contains("day-tile") && el.dataset.date);

      if (tile !== hoveredTile) {
        clearTileHighlights();
        if (tile) {
          const targetDate = tile.dataset.date;
          const check = validateDropTarget(targetDate, subjectId);
          hoveredTile = tile;
          hoveredDate = targetDate;
          hoveredValid = check.ok;
          hoveredReason = check.reason;

          if (targetDate !== unit.currentDate) {
            tile.classList.add(check.ok ? "is-drop-target" : "is-drop-invalid");
          }
        }
      }

      if (tooltip) {
        if (hoveredTile && !hoveredValid && hoveredReason) {
          tooltip.textContent = hoveredReason;
          tooltip.style.transform = `translate3d(${e.clientX + 14}px, ${e.clientY - 26}px, 0)`;
          tooltip.classList.add("is-visible");
        } else {
          tooltip.classList.remove("is-visible");
        }
      }
    }

    function cleanup() {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      document.body.classList.remove("is-dragging");
      pillEl.classList.remove("is-drag-source");
      clearTileHighlights();
      if (tooltip) tooltip.remove();
    }

    function onPointerUp() {
      if (!isDragging) {
        cleanup();
        return;
      }

      suppressNextTileClick = true;
      setTimeout(() => {
        suppressNextTileClick = false;
      }, 60);

      const finalTile = hoveredTile;
      const finalDate = hoveredDate;
      const canDrop = hoveredValid && finalDate && finalDate !== unit.currentDate;
      const rejectReason = !hoveredValid ? hoveredReason : "";

      cleanup();

      if (canDrop && finalTile && ghost) {
        const targetRect = finalTile.getBoundingClientRect();
        ghost.classList.add("is-dropping");
        ghost.style.transform = `translate3d(${targetRect.left + 11}px, ${targetRect.top + 38}px, 0) scale(1) rotate(0deg)`;
        ghost.style.opacity = "0.2";
        const ghostRef = ghost;
        setTimeout(() => {
          ghostRef.remove();
          recentlyDroppedUnitId = unitId;
          moveUnitManually(unitId, finalDate);
          setTimeout(() => {
            recentlyDroppedUnitId = null;
          }, 450);
        }, 200);
      } else {
        // Smooth snap-back to origin
        if (ghost) {
          ghost.classList.add("is-dropping");
          ghost.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0) scale(1) rotate(0deg)`;
          ghost.style.opacity = "0";
          const ghostRef = ghost;
          setTimeout(() => ghostRef.remove(), 210);
        }
        if (rejectReason) {
          showToast(`Ablegen nicht möglich: ${rejectReason}.`);
        }
      }
    }

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
  }

  function renderDifficultyBadge(diffKey) {
    const meta = DIFFICULTY_META[diffKey] || DIFFICULTY_META.medium;
    return `<span class="diff-badge ${meta.className}">${meta.label}</span>`;
  }

  /* ========================================================================
     Render: Themen-Übersicht (Compact Script Checklist View)
     ======================================================================== */
  function renderChecklist(schedule) {
    els.checklistContainer.innerHTML = "";

    // Compact difficulty filter bar at top of Themen-Übersicht
    const counts = {
      all: schedule.scheduledUnits.length,
      easy: schedule.scheduledUnits.filter((u) => u.difficulty === "easy").length,
      medium: schedule.scheduledUnits.filter((u) => u.difficulty === "medium").length,
      hard: schedule.scheduledUnits.filter((u) => u.difficulty === "hard").length,
    };

    const toolbar = document.createElement("div");
    toolbar.className = "checklist-toolbar";
    toolbar.innerHTML = `
      <div class="diff-filter-pills" role="tablist" aria-label="Nach Schwierigkeit filtern">
        <button type="button" class="diff-filter-pill ${activeDifficultyFilter === "all" ? "is-active" : ""}" data-diff-filter="all">
          Alle <span class="diff-filter-count">${counts.all}</span>
        </button>
        <button type="button" class="diff-filter-pill df-easy ${activeDifficultyFilter === "easy" ? "is-active" : ""}" data-diff-filter="easy">
          Machbar <span class="diff-filter-count">${counts.easy}</span>
        </button>
        <button type="button" class="diff-filter-pill df-medium ${activeDifficultyFilter === "medium" ? "is-active" : ""}" data-diff-filter="medium">
          Mittel <span class="diff-filter-count">${counts.medium}</span>
        </button>
        <button type="button" class="diff-filter-pill df-hard ${activeDifficultyFilter === "hard" ? "is-active" : ""}" data-diff-filter="hard">
          Schwer <span class="diff-filter-count">${counts.hard}</span>
        </button>
      </div>
    `;
    toolbar.querySelectorAll("[data-diff-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDifficultyFilter = btn.dataset.diffFilter;
        renderChecklist(computeSchedule(state));
      });
    });
    els.checklistContainer.appendChild(toolbar);

    Object.keys(SUBJECTS).forEach((subId) => {
      const sub = SUBJECTS[subId];
      const allSubUnits = schedule.scheduledUnits
        .filter((u) => u.subject === subId)
        .sort((a, b) => a.order - b.order);
      const visibleUnits =
        activeDifficultyFilter === "all"
          ? allSubUnits
          : allSubUnits.filter((u) => u.difficulty === activeDifficultyFilter);

      if (visibleUnits.length === 0) return;

      const doneCount = allSubUnits.filter((u) => u.isCompleted).length;

      const section = document.createElement("section");
      section.className = `checklist-section sec-${subId}`;

      section.innerHTML = `
        <div class="checklist-section-header">
          <div class="checklist-section-title-group">
            <span class="subject-badge badge-${subId}">${sub.shortName}</span>
            <h2 class="checklist-section-title">${sub.fullName}</h2>
            <span class="exam-date-label">Prüfung: ${formatShortDE(sub.examDate)}2027</span>
          </div>
          <span class="checklist-section-progress">${doneCount} / ${allSubUnits.length} erledigt</span>
        </div>
        <div class="checklist-grid"></div>
      `;

      const grid = section.querySelector(".checklist-grid");

      visibleUnits.forEach((unit) => {
        const card = document.createElement("article");
        card.className = "checklist-card";
        if (unit.isRescheduled && !unit.isCompleted) card.classList.add("is-rescheduled");
        if (unit.isCompleted) card.classList.add("is-done");

        card.innerHTML = `
          <div class="unit-card-header">
            <input
              type="checkbox"
              class="unit-checkbox"
              id="list-chk-${unit.id}"
              ${unit.isCompleted ? "checked" : ""}
              aria-label="${unit.code} als erledigt markieren"
            />
            <div class="unit-card-main">
              <div class="unit-card-badges">
                <span class="subject-badge badge-${unit.subject}">${unit.code}</span>
                ${renderDifficultyBadge(unit.difficulty)}
                <button type="button" class="checklist-date-pill" data-open-date="${unit.currentDate}" title="Tag im Detail öffnen">
                  Geplant: ${formatShortDE(unit.currentDate)}
                </button>
                ${
                  unit.isRescheduled && !unit.isCompleted
                    ? `<span class="resched-badge">Nachholen (vom ${formatShortDE(unit.rescheduledFrom)})</span>`
                    : ""
                }
              </div>
              <label class="unit-card-title" for="list-chk-${unit.id}">${unit.title}</label>
              <ul class="unit-details-list">
                ${unit.details.map((line) => `<li>${line}</li>`).join("")}
              </ul>
            </div>
          </div>
        `;

        card.querySelector(".unit-checkbox").addEventListener("change", () => {
          toggleCompleteUnit(unit.id, unit.currentDate);
        });

        card.querySelector("[data-open-date]").addEventListener("click", () => {
          openDrawer(unit.currentDate);
        });

        grid.appendChild(card);
      });

      els.checklistContainer.appendChild(section);
    });
  }

  /* ========================================================================
     Render: Day Detail Drawer
     ======================================================================== */
  function openDrawer(iso) {
    selectedDateISO = iso;
    renderDrawer(computeSchedule(state));
    els.drawerBackdrop.classList.add("is-open");
    els.drawerBackdrop.setAttribute("aria-hidden", "false");
    els.dayDrawer.classList.add("is-open");
    els.dayDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    selectedDateISO = null;
    els.drawerBackdrop.classList.remove("is-open");
    els.drawerBackdrop.setAttribute("aria-hidden", "true");
    els.dayDrawer.classList.remove("is-open");
    els.dayDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderDrawer(schedule) {
    if (!selectedDateISO) return;
    const iso = selectedDateISO;
    const blockedSet = new Set(state.blockedDates);
    const isBlocked = blockedSet.has(iso);
    const examSub = EXAM_BY_DATE[iso] || null;
    const focusSub = FOCUS_BY_DATE[iso] || null;
    const units = schedule.byDate[iso] || [];
    const dayNum = diffDays(START_DATE, iso) + 1;
    const isToday = iso === getSystemTodayISO();
    const openCount = units.filter((u) => !u.isCompleted).length;

    // Header badges
    const badges = [];
    if (isToday) badges.push(`<span class="today-badge">Heute</span>`);
    if (examSub) badges.push(`<span class="mini-badge mini-exam">Prüfungstag · ${SUBJECTS[examSub].shortName}</span>`);
    if (focusSub && !isBlocked) badges.push(`<span class="mini-badge mini-focus-${focusSub}">Full-Focus ${SUBJECTS[focusSub].name}</span>`);
    if (DEFAULT_HOLIDAYS[iso]) badges.push(`<span class="mini-badge" style="background:#F0EFEA;color:#5C5B63;">${DEFAULT_HOLIDAYS[iso]}</span>`);
    if (!isBlocked && openCount >= 3) badges.push(`<span class="mini-badge mini-overload">Hohes Pensum</span>`);
    els.drawerBadges.innerHTML = badges.join("");

    els.drawerTitle.textContent = formatFullDE(iso);
    els.drawerSubtitle.textContent = `Tag ${dayNum} im Lernplan`;

    // Lock / Unlock button
    if (examSub) {
      els.drawerLockBtn.disabled = true;
      els.drawerLockBtn.classList.remove("is-locked");
      els.drawerLockIcon.innerHTML = ICONS.lockClosed;
      els.drawerLockLabel.textContent = "Prüfungstag";
    } else {
      els.drawerLockBtn.disabled = false;
      els.drawerLockBtn.classList.toggle("is-locked", isBlocked);
      els.drawerLockIcon.innerHTML = isBlocked ? ICONS.lockOpen : ICONS.lockClosed;
      els.drawerLockLabel.textContent = isBlocked ? "Tag entsperren" : "Tag sperren";
    }

    const doneCount = units.filter((u) => u.isCompleted).length;
    els.drawerDaySummary.textContent =
      units.length > 0 ? `${doneCount} / ${units.length} erledigt` : isBlocked ? "Keine Lernzeit" : "Keine Einheiten";

    // Body
    els.drawerBody.innerHTML = "";

    if (examSub) {
      els.drawerBody.innerHTML = `
        <div class="drawer-state-box">
          <span class="subject-badge badge-${examSub}">${SUBJECTS[examSub].fullName}</span>
          <h3>Prüfungstag</h3>
          <p>Heute steht deine Prüfung in <strong>${SUBJECTS[examSub].fullName}</strong> an. Keine regulären Lerneinheiten eingeplant – viel Erfolg!</p>
        </div>
      `;
      return;
    }

    if (isBlocked) {
      const holidayName = DEFAULT_HOLIDAYS[iso] ? ` (${DEFAULT_HOLIDAYS[iso]})` : "";
      const box = document.createElement("div");
      box.className = "drawer-state-box is-blocked-box";
      box.innerHTML = `
        <div>${ICONS.lockClosed}</div>
        <h3>Tag gesperrt${holidayName}</h3>
        <p>Für diesen Tag ist keine Lernzeit eingeplant. Alle offenen Themen wurden automatisch auf die nächsten freien Tage verschoben. Mit <strong>„Tag entsperren“</strong> kehren ursprünglich hier geplante Themen wieder zurück.</p>
      `;
      els.drawerBody.appendChild(box);
    }

    if (units.length === 0 && !isBlocked) {
      const reviewInfo = REVIEW_BY_DATE[iso] || null;
      const box = document.createElement("div");
      box.className = "drawer-state-box";
      if (reviewInfo) {
        const sub = SUBJECTS[reviewInfo.subject];
        box.innerHTML = `
          <span class="subject-badge badge-${reviewInfo.subject}">${sub.fullName}</span>
          <h3>${focusSub ? `Full-Focus ${sub.name}` : `Wiederholen & Üben (${sub.shortName})`}</h3>
          <p><strong>Fokus heute:</strong> ${reviewInfo.hint}. Der reguläre Lernstoff ist abgeschlossen – ideal für Übungsaufgaben, Code-Drill, Altklausuren und gezieltes Nachschärfen.</p>
        `;
      } else {
        box.innerHTML = `
          <h3>Freier Puffer-Tag</h3>
          <p>An diesem Tag sind aktuell keine neuen Einheiten geplant. Nutze ihn als Puffer, zur Wiederholung oder zum Nachholen.</p>
        `;
      }
      els.drawerBody.appendChild(box);
      return;
    }

    // Render each unit card (no dropdown — drag directly in calendar!)
    units.forEach((unit) => {
      const card = document.createElement("article");
      card.className = "unit-card";
      if (unit.isRescheduled && !unit.isCompleted) card.classList.add("is-rescheduled");
      if (unit.isCompleted) card.classList.add("is-done");

      card.innerHTML = `
        <div class="unit-card-header">
          <input
            type="checkbox"
            class="unit-checkbox"
            id="chk-${unit.id}"
            ${unit.isCompleted ? "checked" : ""}
            aria-label="${unit.code} als erledigt markieren"
          />
          <div class="unit-card-main">
            <div class="unit-card-badges">
              <span class="subject-badge badge-${unit.subject}">${unit.code} · ${SUBJECTS[unit.subject].name}</span>
              ${renderDifficultyBadge(unit.difficulty)}
              ${
                unit.isRescheduled
                  ? `<span class="resched-badge">Nachholen (vom ${formatShortDE(unit.rescheduledFrom)})</span>`
                  : ""
              }
            </div>
            <label class="unit-card-title" for="chk-${unit.id}">${unit.title}</label>
            <ul class="unit-details-list">
              ${unit.details.map((line) => `<li>${line}</li>`).join("")}
            </ul>
          </div>
        </div>
        ${
          !unit.isCompleted
            ? `<div class="unit-card-footer">
                <span class="drawer-drag-hint">Zum Verschieben direkt im Kalender mit der Maus ziehen</span>
                ${
                  unit.manualDate
                    ? `<button type="button" class="btn-link-subtle" data-reset-unit="${unit.id}">Auf Ursprungstag (${formatShortDE(unit.originalDate)})</button>`
                    : ""
                }
              </div>`
            : ""
        }
      `;

      const checkbox = card.querySelector(".unit-checkbox");
      checkbox.addEventListener("change", () => {
        toggleCompleteUnit(unit.id, unit.currentDate);
      });

      const resetUnitBtn = card.querySelector("[data-reset-unit]");
      if (resetUnitBtn) {
        resetUnitBtn.addEventListener("click", () => {
          moveUnitManually(unit.id, unit.originalDate);
        });
      }

      els.drawerBody.appendChild(card);
    });
  }

  /* ========================================================================
     Reset Modal
     ======================================================================== */
  function openResetModal() {
    els.resetModalBackdrop.classList.add("is-open");
    els.resetModalBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeResetModal() {
    els.resetModalBackdrop.classList.remove("is-open");
    els.resetModalBackdrop.setAttribute("aria-hidden", "true");
  }

  /* ========================================================================
     Master Render & View Switcher
     ======================================================================== */
  function setActiveView(viewName) {
    activeView = viewName === "checklist" ? "checklist" : "calendar";
    const isCal = activeView === "calendar";

    els.viewTabs.forEach((tab) => {
      const active = tab.dataset.view === activeView;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    els.calendarToolbar.classList.toggle("is-hidden", !isCal);
    els.calendarContainer.classList.toggle("is-hidden", !isCal);
    els.checklistContainer.classList.toggle("is-hidden", isCal);
  }

  function renderAll() {
    const schedule = computeSchedule(state);
    renderHeaderAndCountdowns(schedule);
    renderCalendar(schedule);
    renderChecklist(schedule);
    if (selectedDateISO) {
      renderDrawer(schedule);
    }
  }

  // View Switcher (Kalender | Themen-Übersicht)
  els.viewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveView(tab.dataset.view);
    });
  });

  // Filter pills
  els.filterPills.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      renderAll();
    });
  });

  // Clicking countdown card toggles subject filter (and switches to calendar if in checklist)
  els.countdownCards.forEach((card) => {
    const handler = () => {
      const sub = card.dataset.subjectCard;
      if (activeView === "checklist") {
        setActiveView("calendar");
        activeFilter = sub;
      } else {
        activeFilter = activeFilter === sub ? "all" : sub;
      }
      renderAll();
    };
    card.addEventListener("click", handler);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handler();
      }
    });
  });

  // Open today button
  els.openTodayBtn.addEventListener("click", () => {
    const todayISO = getSystemTodayISO();
    const target = todayISO >= START_DATE && todayISO <= END_DATE ? todayISO : START_DATE;
    openDrawer(target);
  });

  // Drawer controls
  els.closeDrawerBtn.addEventListener("click", closeDrawer);
  els.drawerBackdrop.addEventListener("click", closeDrawer);
  els.drawerLockBtn.addEventListener("click", () => {
    if (selectedDateISO) toggleBlockDate(selectedDateISO);
  });

  // Reset modal controls
  els.resetPlanBtn.addEventListener("click", openResetModal);
  els.cancelResetBtn.addEventListener("click", closeResetModal);
  els.confirmResetBtn.addEventListener("click", resetAll);
  els.resetModalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.resetModalBackdrop) closeResetModal();
  });

  // Keyboard Escape closes drawer/modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (els.resetModalBackdrop.classList.contains("is-open")) {
        closeResetModal();
      } else if (selectedDateISO) {
        closeDrawer();
      }
    }
  });

  // Initial boot
  renderAll();
})();
