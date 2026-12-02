// Standalone German mission data for Mission Fitness. No UI or state-engine dependencies.

export const sources = [
  'DGE: Kohlenhydrate — Referenzwerte und ausgewogene Ernährung, https://www.dge.de/wissenschaft/referenzwerte/kohlenhydrate/',
  'DGE: Protein — Referenzwerte für die Proteinzufuhr, https://www.dge.de/wissenschaft/referenzwerte/protein/',
  'DGE: Wasser — Referenzwerte für die Flüssigkeitszufuhr, https://www.dge.de/wissenschaft/referenzwerte/wasser/',
  'WHO: Physical activity fact sheet (26 June 2024), https://www.who.int/news-room/fact-sheets/detail/physical-activity',
  'ACSM: Progression Models in Resistance Training for Healthy Adults, Medicine & Science in Sports & Exercise (2009), https://doi.org/10.1249/MSS.0b013e3181915670'
];

export const teacherNotes = `Die sechs Missionen sind fiktive, nicht personenbezogene Fallbeispiele. Nutze sie als Anlass, nicht als individuelle Ernährungs- oder Trainingsberatung. DGE-Referenzwerte beschreiben Bevölkerungsgruppen und ersetzen keine medizinische Abklärung. Trinkmengen, Energiebedarf und Belastungsverträglichkeit unterscheiden sich; Durst, Hitze, Belastungsdauer und individuelle Risiken sind zu berücksichtigen. Keine Gewichtsbewertungen, kein Diätzwang und keine moralische Einteilung von Lebensmitteln.

Die Energiesysteme wirken immer gleichzeitig; die Balken der Simulation sind ein vereinfachtes didaktisches Modell relativer Beiträge, keine Messung von ATP-Flüssen. Superkompensation ist ebenfalls ein schematisches Erklärmodell. Die WHO-Empfehlungen in dieser Mission beziehen sich auf Erwachsene; sie sind nicht pauschal auf alle Q2-Alter übertragbar. Für 17–19-Jährige sollte die Lehrkraft altersgerechte Empfehlungen und den individuellen Entwicklungsstand berücksichtigen. Die Atemübung ist freiwillig und beeinflusst den Spielerfolg nicht. Quellen und Abrufhinweise stehen in sources.`;

export const missions = [
  {
    id: 'nutrition', title: 'Mission 1 – Das Ernährungslabor', minutes: 5,
    description: 'Ordne sieben Nährstoffklassen ihren Funktionen zu und stelle eine begründete, vielfältige Auswahl zusammen.',
    hints: ['Ordne nach Funktion, nicht nach „gut“ oder „schlecht“: Die sieben Klassen haben unterschiedliche Rollen.', 'Eine passende Begründung beschreibt Kontext und Vielfalt statt eines einzelnen Wundermittels.'],
    scientificFeedback: 'Kohlenhydrate, Protein und Fett liefern Energie; Wasser, Vitamine, Mineralstoffe und Ballaststoffe erfüllen weitere wichtige Funktionen. DGE-Referenzwerte sind Orientierungen, keine individuelle Punktzahl.',
    nutrientClasses: [
      { name: 'Kohlenhydrate', function: 'Liefern besonders bei intensiver Bewegung schnell verfügbare Energie.' },
      { name: 'Proteine', function: 'Dienen unter anderem als Baustoff für Gewebe und Enzyme.' },
      { name: 'Fette', function: 'Liefern Energie und sind Bestandteil von Zellstrukturen.' },
      { name: 'Vitamine', function: 'Unterstützen zahlreiche Stoffwechsel- und Regulationsprozesse.' },
      { name: 'Mineralstoffe', function: 'Beteiligen sich zum Beispiel an Knochen, Nerven und Flüssigkeitshaushalt.' },
      { name: 'Wasser', function: 'Ist Lösungs- und Transportmittel und hilft, Flüssigkeitsverluste auszugleichen.' },
      { name: 'Ballaststoffe', function: 'Unterstützen unter anderem Sättigung und eine normale Darmfunktion.' }
    ],
    activities: [
      { type: 'sort', prompt: 'Ordne die sieben Nährstoffklassen ihrer treffendsten Funktion zu.', options: ['Energie bereitstellen', 'Gewebe aufbauen', 'Regulation und Schutz', 'Flüssigkeitshaushalt', 'Verdauung unterstützen'], answers: ['Kohlenhydrate', 'Proteine', 'Vitamine', 'Wasser', 'Ballaststoffe'] },
      { type: 'choice', prompt: 'Welche Auswahl ist für die fiktive Schülerin Mira am plausibelsten?', options: ['Haferbrot, Joghurt, Obst und Nüsse: mehrere Lebensmittel tragen verschiedene Nährstoffe bei.', 'Ein Pulver ersetzt immer alle Lebensmittel.', 'Training verlangt den Verzicht auf ganze Nährstoffklassen.'], answer: 0, rationale: 'Eine vielfältige Auswahl kann mehrere Nährstoffe beitragen; passende Mengen und Verträglichkeit hängen von Alltag, Hunger und Belastung ab.' }
    ]
  },
  {
    id: 'energy', title: 'Mission 2 – Die Energiezentrale', minutes: 6,
    description: 'Interaktiver Energiegenerator: Vergleiche fünf Belastungsszenarien mit Reglern für Intensität und Dauer und beantworte zwei Verständnisfragen.',
    hints: ['Alle Energiesysteme wirken gleichzeitig; Intensität und Dauer verschieben nur ihre relativen Beiträge.', 'Die Balken sind ein Modell, keine individuelle Messung und keine harte physiologische Grenze.'],
    scientificFeedback: 'ATP-PCr-System, Glykolyse und aerober Stoffwechsel tragen gemeinsam zur Energiebereitstellung bei. Die relativen Anteile verändern sich mit Intensität, Dauer und Trainingszustand.',
    activities: [
      { type: 'simulation', prompt: 'Wähle ein Szenario, verändere Belastungsintensität und Belastungsdauer und vergleiche die Modellbalken.', scenarios: [
        { name: '30-Meter-Sprint', intensity: 95, duration: 5, atpPcr: 60, glycolysis: 30, aerobic: 10 },
        { name: '400-Meter-Lauf', intensity: 88, duration: 70, atpPcr: 20, glycolysis: 55, aerobic: 25 },
        { name: '30-minütiger Dauerlauf', intensity: 65, duration: 1800, atpPcr: 3, glycolysis: 17, aerobic: 80 },
        { name: 'Hochintensive Dance-HIIT-Intervalle', intensity: 92, duration: 30, atpPcr: 25, glycolysis: 50, aerobic: 25 },
        { name: '90-minütige Radtour', intensity: 55, duration: 5400, atpPcr: 2, glycolysis: 13, aerobic: 85 }
      ], modelCaveat: 'Vereinfachtes didaktisches Modell relativer Beiträge, keine exakte physiologische Messung und keine individuelle Leistungsdiagnostik.' },
      { type: 'controls', prompt: 'Verändere beide Regler und beobachte die relative Verschiebung.', controls: [{ id: 'intensity', label: 'Belastungsintensität', min: 1, max: 100, default: 70 }, { id: 'duration', label: 'Belastungsdauer', min: 5, max: 5400, default: 300 }] },
      { type: 'choice', prompt: 'Was geschieht mit den Energiesystemen?', options: ['Sie arbeiten gleichzeitig, ihre relativen Beiträge variieren.', 'Immer arbeitet nur ein System.'], answer: 0 },
      { type: 'choice', prompt: 'Was bedeutet ein hoher aerober Modellanteil?', options: ['In diesem Modell ist der aerobe Beitrag relativ größer, nicht exklusiv.', 'ATP-PCr und Glykolyse sind ausgeschaltet.'], answer: 0 }
    ]
  },
  {
    id: 'fitness', title: 'Mission 3 – Das Fitnesslabor', minutes: 7,
    description: 'Übertrage Trainingsprinzipien auf konkrete Beispiele, ordne Superkompensation als Modell ein und plane eine bewegte Woche.',
    hints: ['Progression, Individualisierung, Variation und Erholung müssen zusammen betrachtet werden.', 'Superkompensation ist eine schematische Lernhilfe, keine Garantie für einen festen Anpassungszeitpunkt.'],
    scientificFeedback: 'Ein sinnvoller Trainingsreiz wird dosiert, beobachtet und mit Erholung verbunden. Die WHO empfiehlt regelmäßige Aktivität für Erwachsene; für Q2-Alter ist altersgerechte Einordnung nötig.',
    trainingPrinciples: [
      { principle: 'Progression', example: 'Eine zusätzliche Wiederholung oder wenige Minuten, wenn die bisherige Belastung gut vertragen wird.' },
      { principle: 'Individualisierung', example: 'Eine Aufgabe an Erfahrung, Gesundheit und Tagesform der Person anpassen.' },
      { principle: 'Variation', example: 'Lauf-, Kraft- und Technikreize abwechseln, statt immer dasselbe zu tun.' },
      { principle: 'Erholung', example: 'Nach einer intensiven Einheit einen leichteren Tag oder Pausentag einplanen.' }
    ],
    activities: [
      { type: 'timeline', prompt: 'Ordne Trainingsreiz, Ermüdung, Erholung und mögliche Anpassung als schematisches Superkompensationsmodell.', options: ['Trainingsreiz', 'Ermüdung', 'Erholung', 'mögliche Anpassung'], answers: [0, 1, 2, 3], modelNote: 'Schematische Lernkurve, keine Messung und keine Garantie für einen festen Zeitpunkt.' },
      { type: 'plan', prompt: 'Verschiebe die Trainingskarten in eine ausgewogene Wochenübersicht. Mehrere Pläne sind fachlich sinnvoll.', days: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], cards: [
        { id: 'strength', label: 'Kraft: Ganzkörper, moderat', category: 'strength' }, { id: 'intervals', label: 'Intervalle: intensiv', category: 'intense' }, { id: 'walk', label: 'Zügiger Spaziergang', category: 'moderate' }, { id: 'mobility', label: 'Beweglichkeit und Technik', category: 'recovery' }, { id: 'rest', label: 'Pausentag / freie Erholung', category: 'rest' }, { id: 'cycle', label: 'Lockeres Radfahren', category: 'moderate' }], validPlans: [['strength', 'walk', 'rest', 'intervals', 'mobility', 'cycle', 'rest'], ['walk', 'strength', 'mobility', 'rest', 'intervals', 'cycle', 'rest']], acceptance: 'Mindestens ein Pausentag, keine zwei intensiven Karten direkt nacheinander und eine Begründung.' },
      { type: 'choice', prompt: 'Welche Änderung ist ein Beispiel für sichere Progression?', options: ['Eine kleine Steigerung mit ausreichender Pause.', 'Alle Belastungsgrößen gleichzeitig verdoppeln.'], answer: 0 }
    ]
  },
  {
    id: 'sports-kitchen', title: 'Mission 4 – Die Sportlerküche', minutes: 6,
    description: 'Stelle aus auswählbaren Zutaten passende Pre-Workout- und Post-Workout-Mahlzeiten zusammen. Mehrere Kombinationen sind richtig.',
    hints: ['Verträglichkeit, zeitlicher Abstand und Alltag zählen mehr als ein magisches Produkt.', 'Nach dem Training können normale Lebensmittel Kohlenhydrate, Protein und Flüssigkeit beitragen; eine starre Uhrzeit ist nicht nötig.'],
    scientificFeedback: 'Eine geeignete Auswahl hängt von Ziel, Zeitabstand, Hunger und Verträglichkeit ab. Proteinshakes können praktisch sein, sind aber keine Voraussetzung.',
    activities: [
      { type: 'meal-builder', prompt: 'Wähle Zutaten für eine fiktive Person vor dem Training und danach. Begründe jeweils eine Auswahl.', phase: 'Pre-Workout und Post-Workout', ingredients: [
        { id: 'banana', label: 'Banane', roles: ['carbohydrate'] }, { id: 'bread', label: 'Brot', roles: ['carbohydrate'] }, { id: 'oats', label: 'Haferflocken', roles: ['carbohydrate', 'fibre'] }, { id: 'yoghurt', label: 'Joghurt', roles: ['protein'] }, { id: 'beans', label: 'Bohnen', roles: ['protein', 'fibre'] }, { id: 'hummus', label: 'Hummus', roles: ['protein', 'fat'] }, { id: 'nuts', label: 'Nüsse', roles: ['fat', 'protein'] }, { id: 'water', label: 'Wasser', roles: ['fluid'] }], validCombinations: [['banana', 'yoghurt', 'water'], ['bread', 'hummus', 'water'], ['oats', 'beans', 'water']], alternatives: ['Brot mit Hummus und Wasser', 'Haferflocken mit Joghurt und Obst'], answerRationale: 'Mehrere Kombinationen können passen, wenn sie verträglich sind und zur zeitlichen Nähe der Belastung passen.' },
      { type: 'myth', prompt: '„Ein Proteinshake ist für jeden Trainingserfolg unverzichtbar.“', options: ['Wissenschaftlich nicht zutreffend', 'Wissenschaftlich zutreffend', 'Nur unter bestimmten Bedingungen zutreffend'], classification: 'Wissenschaftlich nicht zutreffend', answer: 0, rationale: 'Ein Shake kann praktisch sein, aber Protein kann auch über normale Lebensmittel aufgenommen werden; Bedarf und Alltag sind entscheidend.' }
    ]
  },
  {
    id: 'regeneration', title: 'Mission 5 – Die Regenerationskammer', minutes: 6,
    description: 'Analysiere den fiktiven Fall einer Schülerin mit Schlafmangel, schulischem Stress und hoher Trainingslast und plane kurzfristige und langfristige Schritte.',
    hints: ['Kurzfristig helfen Belastung reduzieren, Essen/Trinken, Schlafgelegenheit und Unterstützung; langfristig braucht es einen realistischen Plan.', 'Erholung ist flexibel: Tagesform, Stress und verfügbare Zeit dürfen die Auswahl verändern.'],
    scientificFeedback: 'Schlaf, Stress und Ermüdung beeinflussen Wohlbefinden und Trainingsverträglichkeit. Bei anhaltender Erschöpfung, Schmerzen oder Unsicherheit ist Unterstützung durch Vertrauenspersonen und Fachpersonal sinnvoll.',
    caseStudy: { subject: 'Eine fiktive Schülerin', facts: ['Schläft regelmäßig nur fünf Stunden', 'Hat hohen schulischen Stress', 'Trainiert fast täglich intensiv'], question: 'Welche Warnsignale und nächsten Schritte erkennst du?' },
    shortTermActions: ['Heute intensive Einheit auslassen oder deutlich reduzieren.', 'Eine vertrauensvolle erwachsene Person über Schlaf, Stress und Ermüdung informieren.', 'Eine normale Mahlzeit, passende Flüssigkeit und eine frühe Ruhephase einplanen.'],
    longTermActions: ['Trainingswoche mit mindestens einem echten Pausentag und leichteren Einheiten planen.', 'Schlafrhythmus und schulische Belastung gemeinsam mit Unterstützung überprüfen.', 'Bei anhaltender Erschöpfung medizinische oder psychologische Beratung suchen.'],
    activities: [
      { type: 'breathing', prompt: 'Optional: Probiere eine kurze Atemübung.', voluntary: true, affectsSuccess: false, note: 'Die Atemübung ist freiwillig und hat keinen Einfluss auf den Spielerfolg.' },
      { type: 'flexible-daily-plan', prompt: 'Ordne für heute Schlaf, Pause, leichte Bewegung, Essen/Trinken und Unterstützung nach Bedarf. Der Plan darf mehrere sinnvolle Reihenfolgen haben.', options: ['Schlaf verlängern', 'Intensive Einheit reduzieren', 'Leichte Bewegung nach Befinden', 'Normale Mahlzeit und trinken', 'Unterstützung ansprechen'], validPlans: [['Schlaf verlängern', 'Intensive Einheit reduzieren', 'Normale Mahlzeit und trinken', 'Unterstützung ansprechen'], ['Intensive Einheit reduzieren', 'Leichte Bewegung nach Befinden', 'Normale Mahlzeit und trinken', 'Schlaf verlängern']], acceptance: 'Mehrere flexible Pläne sind richtig, wenn Schlaf, Belastungsreduktion und Unterstützung berücksichtigt werden.' },
      { type: 'choice', prompt: 'Welche Aussage ist am vorsichtigsten?', options: ['Anhaltende starke Ermüdung ist ein Anlass, Belastung anzupassen und Unterstützung zu holen.', 'Wer müde ist, muss immer härter trainieren.'], answer: 0 }
    ]
  },
  {
    id: 'myths', title: 'Mission 6 – Der Raum der Fitnessmythen', minutes: 5,
    description: 'Ordne sechs Aussagen einer wissenschaftlichen Klassifikation zu und wähle jeweils eine erklärende Begründung.',
    hints: ['„Immer“ und „nie“ sind Warnsignale: Viele Aussagen hängen von Kontext, Dosis und Person ab.', 'Eine Klassifikation ohne Begründung reicht nicht; nenne die Bedingung oder die Grenze der Aussage.'],
    scientificFeedback: 'Die Klassifikationen unterscheiden zutreffende Grundsätze, falsche Pauschalaussagen und kontextabhängige Aussagen. Sie sind keine individuellen Diagnosen.',
    activities: [
      { type: 'myth', prompt: '„Regelmäßige Bewegung unterstützt Gesundheit.“', classification: 'Wissenschaftlich zutreffend', options: ['Wissenschaftlich zutreffend', 'Wissenschaftlich nicht zutreffend', 'Nur unter bestimmten Bedingungen zutreffend'], answer: 0, rationale: 'Regelmäßige Bewegung kann Gesundheit unterstützen; Art, Umfang und individuelle Voraussetzungen müssen dennoch passen.' },
      { type: 'myth', prompt: '„Ohne Muskelkater war das Training nutzlos.“', classification: 'Wissenschaftlich nicht zutreffend', options: ['Wissenschaftlich zutreffend', 'Wissenschaftlich nicht zutreffend', 'Nur unter bestimmten Bedingungen zutreffend'], answer: 1, rationale: 'Muskelkater ist kein notwendiger Nachweis für eine wirksame Anpassung und kein verlässlicher Qualitätsmesser.' },
      { type: 'myth', prompt: '„Kohlenhydrate sind vor jeder Belastung verboten.“', classification: 'Wissenschaftlich nicht zutreffend', options: ['Wissenschaftlich zutreffend', 'Wissenschaftlich nicht zutreffend', 'Nur unter bestimmten Bedingungen zutreffend'], answer: 1, rationale: 'Kohlenhydrate können je nach Belastung, Abstand und Verträglichkeit Energie beitragen; ein generelles Verbot ist nicht begründet.' },
      { type: 'myth', prompt: '„Mehr Training ist immer besser.“', classification: 'Nur unter bestimmten Bedingungen zutreffend', options: ['Wissenschaftlich zutreffend', 'Wissenschaftlich nicht zutreffend', 'Nur unter bestimmten Bedingungen zutreffend'], answer: 2, rationale: 'Mehr kann bei passender Dosierung und Erholung ein sinnvoller Reiz sein, aber zu viel Belastung kann Ermüdung und Beschwerden verstärken.' },
      { type: 'myth', prompt: '„Proteinshakes sind unverzichtbar.“', classification: 'Wissenschaftlich nicht zutreffend', options: ['Wissenschaftlich zutreffend', 'Wissenschaftlich nicht zutreffend', 'Nur unter bestimmten Bedingungen zutreffend'], answer: 1, rationale: 'Ein Shake ist eine mögliche praktische Option, aber kein notwendiger Bestandteil; normale Lebensmittel können Protein beitragen.' },
      { type: 'myth', prompt: '„Trinken sollte zur Situation und zum individuellen Bedarf passen.“', classification: 'Nur unter bestimmten Bedingungen zutreffend', options: ['Wissenschaftlich zutreffend', 'Wissenschaftlich nicht zutreffend', 'Nur unter bestimmten Bedingungen zutreffend'], answer: 2, rationale: 'Durst, Hitze, Dauer und Belastung beeinflussen den Bedarf; bei besonderen Bedingungen können zusätzliche fachliche Hinweise nötig sein.' }
    ]
  }
];
