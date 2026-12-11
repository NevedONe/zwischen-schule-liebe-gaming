class StoryEngine {
  constructor() {
    this.titles = {
      gaming: ['Der Abend, als alles schiefging', 'Controller-Krieg', 'Ein Match für die Geschichte', 'Lags, Lacher, Legends'],
      school: ['Schulaufgaben-Chaos', 'Der Test', 'Hausaufgaben-Hölle', 'Zwei Stunden bis zur Deadline'],
      city: ['Ein Tag in der Stadt', 'Eis, Chaos und Wege', 'Die Stadt ruft', 'Abenteuer Innenstadt'],
      new: ['Neues Gesicht', 'Die Neuer', 'Fremder am Tisch', 'Wer bist du eigentlich?'],
      drama: ['Missverständnisse', 'Zwei Wahrheiten', 'Was wirklich passiert ist', 'Zwischen den Zeilen'],
      party: ['Überraschung!', 'Die Party-Operation', 'Plan P wie Party', 'Nichts geht schief (Doch.)'],
      rematch: ['Rückkampf', 'Die Revanche', 'Noch ein Mal, mit Gefühl', 'Final Round']
    };
  }
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  byTraits(characters, trait) {
    return characters.filter(c => c.id !== 'narrator' && (c.personality || '').toLowerCase().includes(trait));
  }
  line(char, mood) {
    const p = (char.personality || '').toLowerCase();
    if (p.includes('chaotisch') || p.includes('lustig')) return this.pick(LINES.funny[mood]);
    if (p.includes('chill')) return this.pick(LINES.chill[mood]);
    if (p.includes('schlau') || p.includes('selbstbewusst')) return this.pick(LINES.smart[mood]);
    if (p.includes('schüchtern')) return this.pick(LINES.shy[mood]);
    if (p.includes('dramatisch')) return this.pick(LINES.dramatic[mood]);
    if (p.includes('streng')) return this.pick(LINES.strict[mood]);
    if (p.includes('entspannt')) return this.pick(LINES.relaxed[mood]);
    return this.pick(LINES.neutral[mood]);
  }
  opening(state, epNum) {
    const bits = [];
    if (state.tournament === 'sieger') bits.push('Team Nachtrot war immer noch ungeschlagen — und die ganze Schule wusste es.');
    if (state.tournament === 'offen') bits.push('Das Turnier lag noch vor ihnen, aber die Nervosität war längst da.');
    if (state.devenMia >= 60) bits.push('Deven und Mia waren inzwischen ein Thema — auf die gute Art.');
    else if (state.devenMia >= 30) bits.push('Zwischen Deven und Mia lag eine Geschichte, die noch nicht fertig erzählt war.');
    if (state.sophieSecret) bits.push('Und Sophies Geheimnis lag noch immer unterm Teppich, wie Glas unter einem Teppich.');
    return bits.length ? bits : ['Eine ganz normale Woche an der Schule — was bei dieser Truppe heißt: nichts geht normal.'];
  }
  generate(epNum, characters, locations, state) {
    const plots = ['gaming', 'school', 'city', 'new', 'drama', 'party', 'rematch'];
    const plot = this.pick(plots);
    const cast = characters.filter(c => c.id !== 'narrator');
    const friends = cast.filter(c => ['jonas', 'malik'].includes(c.id));
    const girls = cast.filter(c => ['mia', 'lena', 'sophie'].includes(c.id));
    const teachers = cast.filter(c => ['bauer', 'koch'].includes(c.id));
    const deven = cast.find(c => c.id === 'deven') || cast[0];
    const friend1 = friends[0] || cast[1];
    const friend2 = friends[1] || friend1;
    const mainGirl = girls.find(g => g.id === 'mia') || girls[0];
    const otherGirl = girls.find(g => g !== mainGirl) || mainGirl;
    const teacher = this.pick(teachers.length ? teachers : cast);
    const S = [];
    let newChar = null;
    const dia = (who, text, e, act) => ({ t: 'd', who: who.id ? who.id : who, text, e: e || 'neutral', act });
    const nar = (text) => ({ t: 'n', text });
    const cam = (zoom, dur, x) => ({ t: 'cam', zoom, dur, x });
    const fx = (kind, ms) => ({ t: 'fx', kind, ms });

    if (plot === 'gaming') {
      S.push({ loc: 'gaming', time: 'evening', mood: 'gaming', label: 'Gaming-Zimmer — ' + this.pick(['Freitagabend', 'Samstagabend', 'Turnier-Vorbereitung']),
        cast: [
          { id: deven.id, x: 480, y: 520, pose: 'sit', dir: 1 },
          { id: friend1.id, x: 800, y: 520, pose: 'sit', dir: -1 },
          { id: friend2.id, x: 1060, y: 540, pose: 'stand', dir: -1 }
        ],
        shots: [
          nar(this.opening(state, epNum)[0]),
          cam(1.12, 2000),
          dia(deven, this.pick(['Heute trainieren wir richtig. RICHTIG richtig. Keine Pause, keine Ausreden.', 'Neues Spiel, neues Glück. Malik, bau die Strategie, ich mach den Rest.']), 'excited'),
          dia(friend1, this.pick(['Ich hab Snacks. Der Plan steht und fällt mit den Snacks.', 'Ich hab mir vorgenommen, heute unter 47 Mal "da hinten!" zu rufen.']), 'happy'),
          dia(friend2, this.pick(['Ich hab mir vorgenommen, heute NICHTS auszumachen. Gar nichts. Kein Stecker.', 'Mein Ziel: nicht wieder das schwächste Glied sein. Das zweite schwächste reicht.']), 'smug'),
          fx('flash', 200),
          dia(deven, this.pick(['ER IST FAST TOT! Fast! Fast tot zählt nicht!', 'Wir schaffen das. Wir SCHAFFEN das. …wir schaffen das nicht.']), 'excited'),
          dia(friend1, this.pick(['Kleiner Tipp: Der Gegner ist nicht im Boden. Er ist auf dem Boden.', 'Mein Held ist gestorben, während er getanzt hat. Passend.']), 'laugh'),
          fx('shake', 400),
          dia(friend2, this.pick(['KATASTROPHE! Aber eine schöne!', 'Ich hab nichts angerührt! Der Fehler war thermisch! Oder geisterhaft!']), 'surprised'),
          dia(deven, this.pick(['Nächstes Mal. Nächstes Mal gewinnen wir. Wieder.', 'Ok. Rundenverlust. Aber wir haben als TEAM verloren. Das ist… auch was.']), 'angry'),
          dia(friend1, this.pick(['Teamgeist! Das ist der wahre Sieg. Nach dem echten Sieg.', 'Ich hab Bier… äh… LIMONADE geholt. Feierabend-Runde!']), 'laugh')
        ]});
      S.push({ loc: 'home', time: 'night', mood: 'chill', label: 'Zuhause — später Abend',
        cast: [{ id: deven.id, x: 640, y: 600, pose: 'stand', dir: 1 }],
        shots: [
          dia(deven, this.pick(['Verloren. Aber morgen ist Schule. Und Schule bedeutet: neue Chancen, neues Drama.', 'Ein Abend, ein Match, ein Lesson learned. Das Leben als 13-Jähriger.']), 'think'),
          nar(this.pick(['Und so ging ein Abend zu Ende, der niemanden umbrachte, aber alle näher zusammenbrachte.', 'Manche Abende gewinnt man, indem man einfach zusammen alt wird auf dem Sofa.']))
        ]});
    }

    if (plot === 'school') {
      S.push({ loc: 'classroom', time: 'day', mood: 'school', label: 'Klassenzimmer — ' + this.pick(['Mathe-Doppelstunde', 'Test-Tag', 'Projekt-Vorstellung']),
        cast: [
          { id: deven.id, x: 420, y: 540, pose: 'sit', dir: 1 },
          { id: friend1.id, x: 620, y: 540, pose: 'sit', dir: 1 },
          { id: mainGirl.id, x: 260, y: 540, pose: 'sit', dir: 1 },
          { id: otherGirl.id, x: 1010, y: 540, pose: 'sit', dir: -1 },
          { id: teacher.id, x: 640, y: 430, pose: 'stand', dir: -1 }
        ],
        shots: [
          nar(this.opening(state, epNum)[0]),
          dia(teacher, this.pick(['Setzt euch. Heute wird gerechnet, gelesen oder beides. Ich sehe alles.', 'Ich habe eure Hefte gesehen. Einige von euch haben… interessante Philosophien.']), (teacher.personality || '').includes('streng') ? 'angry' : 'laugh'),
          dia(friend1, this.pick(['Frau Lehrer, Herr Lehrer — ich hab die Aufgaben verstanden. Ich hab nur die Antworten nicht.', 'Ich hab gestern gelernt. Zwei Minuten. Das war anstrengend.']), 'scared'),
          dia(otherGirl, this.pick(['Er hat wirklich gelernt. Ich hab’s gesehen. Zwei Minuten, gestoppt.', 'Kann jemand bitte diesem Chaos Struktur geben? Danke. Ich. Ich gebe Struktur.']), 'smug'),
          dia(deven, this.pick(['Ich hab eine Strategie: einfach anfangen und hoffen.', 'Konzentration. Ich bin ein Fels. Ein nervöser Fels.']), 'think'),
          dia(mainGirl, this.pick(['Du schaffst das. Und wenn nicht, zeichne ich dein Trauerporträt.', 'Wenn du’s nicht kannst, helfe ich dir. Still. Heimlich. Wie immer.']), 'happy'),
          fx('laugh'),
          dia(teacher, this.pick(['Die Ergebnisse werden sein: überraschend. Für euch alle. Für mich nicht.', 'Wer fertig ist, leise sein. Wer nicht fertig ist, auch leise sein. Alles ist leise.']), 'smug'),
          cam(1.15, 2000),
          dia(deven, this.pick(['(nicht laut) Ich geb mein Bestes. Mehr kann ich nicht. Weniger wäre bequem, aber nein.', '(nicht laut) Okay. Fokus. Denken. Denken ist mein Superpower. Manchmal.']), 'think')
        ]});
      S.push({ loc: 'schoolyard', time: 'day', mood: 'chill', label: 'Schulhof — danach',
        cast: [
          { id: deven.id, x: 420, y: 620, pose: 'stand', dir: 1 },
          { id: friend1.id, x: 660, y: 620, pose: 'stand', dir: -1 },
          { id: friend2.id, x: 900, y: 620, pose: 'stand', dir: -1 }
        ],
        shots: [
          dia(friend2, this.pick(['Und? Wie war’s? Ich hab’s nicht mitgeschrieben, ich hab’s gefühlt.', 'Also… sind wir durchgefallen oder stylish durchgefallen?']), 'surprised'),
          dia(deven, this.pick(['Ich glaub, ich hab’s bestanden. Bestehen ist mein neues Lieblingswort.', 'Ich hab 12 von 20. Das ist wie… ein C mit Charakter.']), 'smug'),
          dia(friend1, this.pick(['Das ist der Geist! Wir sind legendarisch mittelmäßig!', '12 von 20? Krass. Ich hab 4. Von 20. Aber die 4 ist gut geschrieben.']), 'laugh'),
          dia(deven, this.pick(['Nächstes Mal machen wir eine Lerngruppe. Ernsthaft. Mit Snacks.', 'Nächstes Mal. Mit Plan. Und mit weniger Chaos. Okay, mit gleich viel Chaos.']), 'happy')
        ]});
    }

    if (plot === 'city') {
      S.push({ loc: 'city', time: this.pick(['day', 'evening']), mood: this.pick(['chill', 'romance']), label: 'Stadt — ' + this.pick(['Nachmittagstour', 'Abendspaziergang', 'Eis-Diplomatie']),
        cast: [
          { id: deven.id, x: 420, y: 620, pose: 'stand', dir: 1 },
          { id: mainGirl.id, x: 720, y: 620, pose: 'stand', dir: -1 },
          { id: friend1.id, x: 1000, y: 620, pose: 'stand', dir: -1, enter: false }
        ],
        shots: [
          nar(this.opening(state, epNum)[0]),
          dia(mainGirl, this.pick(['Ein Eis. Ein Spaziergang. Perfekter Nachmittag.', 'Die Stadt ist anders, wenn man sie ohne Stress läuft.']), 'happy'),
          dia(deven, this.pick(['Stimmt. Kein Turnier, kein Test, kein Chaos. Nur… das hier.', 'Ich mag das. Einfach laufen und reden. Reden ist unterschätzt.']), 'think'),
          dia(friend1, this.pick(['Hey! Hey ihr zwei! Ich hab einen ganzen Beutel Pommes und null Plan, wo ich bin!', 'Wartet auf mich! Meine Beine sind kürzer als mein Enthusiasmus!']), 'excited'),
          fx('shake', 250),
          dia(deven, this.pick(['Wie immer perfektes Timing, ' + friend1.name + '.', 'Und da ist das Chaos. Pünktlich wie immer.']), 'smug'),
          dia(mainGirl, this.pick(['(lacht) Eure Freundschaft ist echt eine Serie für sich.', '(lacht) Ich hab nichts gesagt. Das ist zu gut, um es zu stören.']), 'laugh'),
          cam(1.18, 2200),
          dia(deven, this.pick(['Weißt du, was komisch ist? Vor einem Jahr war Schule nur Schule. Jetzt ist da… mehr.', 'Manchmal denkt ich, das Beste an dieser Schule sind die Menschen. Klingt cheesy. Ist aber so.']), 'love'),
          fx('hearts'),
          dia(mainGirl, this.pick(['Das ist cheesy. Und trotzdem genau richtig.', 'Dann lass es uns noch ein bisschen cheesy halten. Für die Statistik.']), 'love')
        ]});
    }

    if (plot === 'new') {
      const newName = this.pick(['Lea', 'Nico', 'Emre', 'Jana', 'Tim', 'Aylin']);
      const g = ['Lea', 'Jana', 'Aylin'].includes(newName) ? 'f' : 'm';
      newChar = {
        id: 'new_' + Date.now(), name: newName, role: 'Neu in der Klasse',
        personality: this.pick(['neugierig, lustig, etwas chaotisch', 'schlau, ruhig, beobachtet viel', 'chill, sportlich, loyal']),
        skin: this.pick(['#e8b48a', '#f0c69e', '#8a5a34', '#d9a878']),
        hair: this.pick(['#1d1a17', '#7a4a1e', '#33261f', '#4a3b2a']),
        hairStyle: this.pick(['short', 'curly', 'bob', 'long', 'messy']),
        top: this.pick(['#3b82c4', '#2f9e44', '#e8811f', '#7048e8']),
        bottom: '#2b3350', acc: null,
        voice: { pitch: rand(0.8, 1.4), rate: rand(0.95, 1.2) },
        tts: choice(EDGE_TTS.voices)[0],
        se: g === 'f' ? this.pick(['Marlene', 'Vicki']) : 'Hans',
        seR: g === 'f' ? rand(0.95, 1.2) : rand(0.85, 1.25),
        wp: g === 'f' ? rand(1.5, 1.95) : rand(0.45, 1.2),
        g,
        color: this.pick(['#74c0fc', '#51cf66', '#ffa94d', '#b58cff'])
      };
      S.push({ loc: 'classroom', time: 'day', mood: 'school', label: 'Klassenzimmer — ' + newName + '’s erster Tag',
        cast: [
          { id: deven.id, x: 420, y: 540, pose: 'sit', dir: 1 },
          { id: friend1.id, x: 620, y: 540, pose: 'sit', dir: 1 },
          { id: mainGirl.id, x: 260, y: 540, pose: 'sit', dir: 1 },
          { id: teacher.id, x: 640, y: 430, pose: 'stand', dir: -1 }
        ],
        shots: [
          dia(teacher, this.pick(['Setzt euch. Wir haben Zuwachs. ' + newName + ' ist neu hier und verdient einen ordentlichen Start.', 'Kinder, wir haben Verstärkung. Seid nett. Oder wenigstens leise.']), (teacher.personality || '').includes('streng') ? 'smug' : 'happy'),
          { t: 'd', who: newChar.id, text: this.pick(['Hi… ich bin ' + newName + '. Schön, dass ihr so nett seid.', 'Hallo alle! Ich bin ' + newName + '. Zeigt mir alles!']), e: 'happy', act: 'walkTo:900' },
          nar(newName + ' trat herein. Neue Schule, neue Regeln, null Ahnung, wo der Klassenraum-Chaos-Grad liegt.'),
          dia(friend1, this.pick(['Hi! Ich bin ' + friend1.name + '. Ich rede viel. Du wirst es merken. Sofort.', 'Willkommen! Die Sitzecke hinten ist die beste. Hier vorne überlebt man nur.']), 'excited'),
          dia(deven, this.pick(['Hey. Wenn du Fragen hast — frag. Außer nach Mathe. Da frag Lena.', 'Willkommen in 7b. Hier ist jeden Tag irgendwas. Meistens lustig. Manchmal Drama.']), 'happy'),
          dia(mainGirl, this.pick(['Setz dich gerne zu mir. Ich zeichne viel und rede wenig. Gute Kombi.', 'Die hier ist frei. Warnung: neben mir wird oft gelacht.']), 'happy'),
          cam(1.2, 2000),
          nar('Und so begann ein neues Kapitel der 7b — mit einem neuen Gesicht und hundert neuen Möglichkeiten.')
        ]});
      S.push({ loc: 'schoolyard', time: 'day', mood: 'chill', label: 'Schulhof — große Pause',
        cast: [
          { id: deven.id, x: 420, y: 620, pose: 'stand', dir: 1 },
          { id: friend1.id, x: 660, y: 620, pose: 'stand', dir: -1 },
          { id: friend2.id, x: 900, y: 620, pose: 'stand', dir: -1 },
          { id: newChar.id, x: -70, y: 620, pose: 'stand', dir: 1, enter: true }
        ],
        shots: [
          { t: 'd', who: newChar.id, text: this.pick(['Hey! Dacht ich mir, dass ihr hier seid.', 'Da seid ihr ja! Ich hab schon gedacht, ich verlauf mich auf dem Schulhof.']), e: 'happy', act: 'walkTo:1100' },
          dia(friend2, this.pick(['Der Neue/Die Neue ist cool. Reserviert, aber cool.', 'Ich sag’s dir: Da kommt was. Ich spüre es in meinem Bauch. Oder das war das Pausenbrot.']), 'think'),
          dia(deven, this.pick(['Geben wir ihm/ihr eine Woche. Dann wissen wir mehr.', 'Jeder verdient einen fairen Start. Auch wenn dein Bauch schlecht rät.']), 'think'),
          dia(friend1, this.pick(['Ich hab ihm/ihr schon Sticker gegeben. Freundschaft gesichert.', 'Freundschaftstest bestanden: Er/Sie hat gelacht über meinen Witz. SELTEN.']), 'happy')
        ]});
    }

    if (plot === 'drama') {
      S.push({ loc: 'classroom', time: 'day', mood: 'tense', label: 'Klassenzimmer — ' + this.pick(['Ein Gerücht macht die Runde', 'Nach dem Streit', 'Zwei Sichtweisen']),
        cast: [
          { id: deven.id, x: 420, y: 540, pose: 'sit', dir: 1 },
          { id: mainGirl.id, x: 260, y: 540, pose: 'sit', dir: 1 },
          { id: otherGirl.id, x: 1010, y: 540, pose: 'sit', dir: -1 },
          { id: teacher.id, x: 640, y: 430, pose: 'stand', dir: -1 }
        ],
        shots: [
          nar(this.opening(state, epNum)[0]),
          dia(otherGirl, this.pick(['Ich hab was gehört. Und NEIN, ich sag’s nicht laut. Aber es ist WICHTIG.', 'Leute. Leute. Es gab eine Situation. Eine SITUATION.']), 'surprised'),
          dia(mainGirl, this.pick(['Gerüchte sind wie Konfetti — leicht zu streuen, schwer aufzuwischen.', 'Ich hab kein Bock auf Drama heute. Ich hab Klassenarbeit-Drama zuhause.']), 'angry'),
          dia(deven, this.pick(['Wartet. Bevor wir spekulieren: Was WIRKLICH passiert ist, weiß niemand. Oder?', 'Okay. Stop. Atmen. Fragen statt schreien. Wer war dabei?']), 'think'),
          dia(teacher, this.pick(['Ich verstehe nur Bahnhof. Aber Bahnhof mit Disziplin.', 'Wenn hier jemand etwas zu sagen hat, dann ordentlich und nicht als Flüsterkette.']), 'angry'),
          cam(1.2, 2200),
          dia(deven, this.pick(['Wir klären das. Unter uns. Ohne Zettel, ohne Gruppe, ohne Gerüchte.', 'Wahrheit braucht keine Lautstärke. Sie braucht nur jemanden, der sie sagt.']), 'smug'),
          nar(this.pick(['Manchmal ist der härteste Teil nicht die Wahrheit — sondern der Weg, sie auszusprechen.', 'Konflikte sind wie Mathe: unangenehm, aber lösbar.']))
        ]});
      S.push({ loc: 'park', time: 'day', mood: 'romance', label: 'Park — Versöhnungsrunde',
        cast: [
          { id: deven.id, x: 420, y: 620, pose: 'stand', dir: 1 },
          { id: mainGirl.id, x: 700, y: 557, pose: 'sit', dir: -1, chair: false }
        ],
        shots: [
          dia(mainGirl, this.pick(['Danke, dass du nicht einfach meinst, sondern fragst.', 'Weißt du, was ich mag? Dass du bleibst, auch wenn’s unangenehm wird.']), 'happy'),
          dia(deven, this.pick(['Freundschaft ist nicht, wenn’s einfach ist. Freundschaft ist, wenn’s nicht einfach ist und man trotzdem bleibt.', 'Ich hab keine Ahnung, was ich tue. Aber ich tue es gerne mit euch.']), 'think'),
          fx('hearts'),
          nar(this.pick(['Und der Park war still. Der gute Stil von Still.', 'Manche Wunden heilen nicht durch Worte — sondern durchs Dabeisein.']))
        ]});
    }

    if (plot === 'party') {
      S.push({ loc: 'home', time: 'evening', mood: 'funny', label: 'Zuhause — ' + this.pick(['Überraschungsplan', 'Operation Party', 'Planungslager']),
        cast: [
          { id: deven.id, x: 420, y: 600, pose: 'stand', dir: 1 },
          { id: friend1.id, x: 660, y: 600, pose: 'stand', dir: -1 },
          { id: friend2.id, x: 900, y: 600, pose: 'stand', dir: -1 }
        ],
        shots: [
          dia(friend1, this.pick(['Ich hab einen Plan. Der Plan ist: Party. Das ist der ganze Plan.', 'Leute. Ich hab 40 Luftballons. Kein Grund. Einfach so gekauft.']), 'excited'),
          dia(friend2, this.pick(['Wir brauchen Struktur. Und Musik. Und Kuchen. Und Struktur.', 'Ich hab eine Liste. Die Liste hat eine Liste.']), 'think'),
          dia(deven, this.pick(['Okay. Wir machen das. Aber bitte OHNE Feuer. bitte. OHNE. FEUER.', 'Wir brauchen nur eins: dass niemand es verrät. Also NICHT du, ' + friend1.name + '.']), 'smug'),
          dia(friend1, this.pick(['Ich würde NIE etwas verraten! …Ich hab der Hälfte der Klasse schon geschrieben.', 'Ich hab nichts verraten! Ich hab nur eine Umfrage gemacht!']), 'surprised'),
          fx('laugh'),
          dia(deven, this.pick(['…Wir passen den Plan an. Sehr spontan. Sehr chaotisch. Typisch wir.', 'Neues Plan: Es ist keine Überraschung mehr. Es ist eine Party mit Ahnung.']), 'laugh')
        ]});
      S.push({ loc: 'schoolyard', time: 'evening', mood: 'funny', label: 'Schulfest / Feier — später Nachmittag',
        cast: [
          { id: deven.id, x: 380, y: 620, pose: 'stand', dir: 1 },
          { id: friend1.id, x: 620, y: 620, pose: 'stand', dir: -1 },
          { id: friend2.id, x: 840, y: 620, pose: 'stand', dir: -1 },
          { id: mainGirl.id, x: 1060, y: 620, pose: 'stand', dir: -1 }
        ],
        shots: [
          nar(this.pick(['Es war kein perfektes Fest. Es war ein perfektes Chaos. Und genau richtig.', 'Die Musik war zu laut, der Kuchen zu klein, die Stimmung perfekt.'])),
          dia(mainGirl, this.pick(['Ihr habt das organisiert? Das ist… wirklich schön von euch.', 'Ich hab keine Ahnung, was hier passiert. Aber ich lächle. Also passt es.']), 'happy'),
          dia(deven, this.pick(['Nur für dich. Und für die anderen. Aber hauptsächlich für dich.', 'Wir geben unser Bestes. Unser Bestes ist chaotisch. Aber ehrlich.']), 'love'),
          fx('hearts'),
          dia(friend2, this.pick(['Und ich hab die Liste eingehalten. Fast. Eine Sache nicht. Aber fast!', 'Gruppenfoto! Wer blinkt, wird dokumentiert!']), 'excited')
        ]});
    }

    if (plot === 'rematch') {
      S.push({ loc: 'gaming', time: 'evening', mood: 'gaming', label: 'Gaming-Zimmer — ' + this.pick(['Rückkampf-Training', 'Final Round', 'Die Revanche']),
        cast: [
          { id: deven.id, x: 480, y: 520, pose: 'sit', dir: 1 },
          { id: friend2.id, x: 800, y: 520, pose: 'sit', dir: -1 },
          { id: friend1.id, x: 1060, y: 540, pose: 'stand', dir: -1 }
        ],
        shots: [
          nar(this.opening(state, epNum)[0]),
          dia(friend2, this.pick(['Heute holen wir uns zurück, was uns gehört. Der Titel. Der Ruhm. Die Ehre.', 'Taktik: Ich baue, du schießt, ' + friend1.name + ' … existiert. Motivierend.']), 'think'),
          dia(friend1, this.pick(['Existieren ist mein Talent! Ich bin ein Existenz-Profi!', 'Ich hab heut einen guten Tag. Ich fühl’s. In meinen Daumen.']), 'excited'),
          fx('flash', 250),
          dia(deven, this.pick(['Gegner unten! unten! MALIK-BAU, JETZT!', 'Links ist eine Richtung! Ich kann’s beweisen! Ich hab’s gelernt!']), 'excited'),
          fx('shake', 400),
          dia(friend2, this.pick(['Sauber. Sehr sauber. Das war fast professionell.', 'So sieht Teamarbeit aus. Auch wenn ein Teil des Teams nur schreit.']), 'smug'),
          dia(friend1, this.pick(['Schreien IST Teamarbeit. Emotionale Unterstützung!', 'Ich hab 3 Kills! DREI! Ihr habt das gesehen, oder?!']), 'excited'),
          dia(deven, this.pick(['Wir haben’s. Zusammen. Immer noch die beste Saison überhaupt.', 'Das Team ist nicht aus Spielern. Das Team ist aus Freunden. Klingt cheesy. Gewinnt trotzdem.']), 'laugh'),
          fx('hearts')
        ]});
    }

    const statePatch = {
      devenJonas: clamp((state.devenJonas || 60) + (Math.random() < 0.7 ? 5 : -5), 20, 100),
      devenLena: clamp((state.devenLena || 40) + (plot === 'city' ? 8 : 2), 20, 100),
      sophieSecret: false,
      tournament: state.tournament
    };
    if (mainGirl) statePatch.devenMia = clamp((state.devenMia || 10) + (['city', 'drama', 'party'].includes(plot) ? 12 : 4), 0, 100);
    if (plot === 'rematch') statePatch.tournament = 'sieger';

    const title = this.pick(this.titles[plot]);
    return {
      id: 'gen' + Date.now(), title, auto: true,
      desc: 'Automatisch generierte Folge ' + epNum + ' — Basierend auf allem, was bisher passiert ist.',
      scenes: S, state: statePatch,
      newCharacters: newChar ? [newChar] : []
    };
  }
}

const LINES = {
  funny: {
    cool: ['Ich bin zu cool für diese Situation.', 'Chaos? Ich nenn es spontane Energie.'],
    excited: ['LEUTE. Ich hab KEINE AHNUNG, was passiert, aber ich bin DABEI!', 'Das ist entweder genial oder katastrophal. Beides gut!'],
    happy: ['Ich hab Snacks. Problem gelöst. Nächstes Problem!', 'Ich lache, also existiere ich.'],
    angry: ['Das ist NICHT was ich geplant habe! Mein Plan war SO GUT!', 'Wer hat das gemacht? Es war nicht ich. Es war der Wind.'],
    sad: ['Ich bin traurig. Das passiert selten. Speichert den Moment.', 'Heute ist kein guter Tag für Witze. Also nur ZWEI.'],
    scared: ['Ich hab nichts gemacht! ICH HAB NICHTS GEMACHT!', 'Warum riecht es hier nach Panik? Ach. Das bin ich.'],
    think: ['Denken. Denken. Ich hab einen Gedanken. Nein, weg.', 'Mein Gehirn macht gerade Blauzimmer.'],
    laugh: ['HAHAHA! Ich hab nichts verstanden, aber HAHAHA!', 'Das war der schlechteste beste Moment ever.'],
    love: ['Ich fühle was. Unangenehm. Ist das… Reife?', 'Kann jemand mir helfen, ich hab Gefühle und keinen Plan.'],
    smug: ['Ich hab’s gewusst. Ich hab’s IMMER gewusst. Meistens.', 'Ich bin einfach besser. Fakt.'],
    neutral: ['Was auch immer. Hauptsache dabei.', 'Ich bin für gutes Karma hier. Und Snacks.']
  },
  chill: {
    cool: ['Alles gut. Läuft.', 'Kein Stress. Es wird schon gut.'],
    excited: ['Okay, das ist tatsächlich cool.', 'Jooo, das hab ich nicht erwartet.'],
    happy: ['Solide Leistung. Respekt.', 'Gefällt mir. Richtig gut sogar.'],
    angry: ['Nicht cool, Leute. Nicht cool.', 'Ok. Das war un fair. Sehr unfair.'],
    sad: ['Mann. Das tut weh.', 'Hm. Das ist… nicht leicht.'],
    scared: ['Ich hab’s geahnt. Leider.', 'Bruder. Das ist kritisch.'],
    think: ['Denk mal drüber nach, dann redn wir.', 'Da ist was dran. Vielleicht.'],
    laugh: ['Gut. Sehr gut.', 'Lächerlich gut. Im positiven Sinn.'],
    love: ['Das ist… respekt. Von Herzen.', 'Bruder, das war tief.'],
    smug: ['Knew it. Äh — gewusst.', 'Hab ich gesagt.'],
    neutral: ['Jo. Einverstanden.', 'Passt.']
  },
  smart: {
    cool: ['Interessant. Aber vorhersehbar.', 'Logik gewinnt. Wie immer.'],
    excited: ['Das ist strategisch Brilliant. Ich hab’s geplant.', 'Endlich. Ein Plan, der funktioniert.'],
    happy: ['Seht ihr? Plan. Struktur. Erfolg.', 'Ich hab’s dokumentiert. Ihr könnt mich später fragen.'],
    angry: ['Das war irrational. Und gefährlich.', 'Ich bin nicht wütend. Ich bin enttäuscht. Und wütend.'],
    sad: ['Das war vermeidbar. Das ist das Traurige.', 'Statistisch gesehen war das klar. Emotionell trotzdem hart.'],
    scared: ['Das war unklar. Und unklar ist gefährlich.', 'Ich berechne alles. Das hier hab ich nicht berechnet.'],
    think: ['Interessant. Lass mich das sortieren.', 'Es gibt zwei Möglichkeiten. Beide kompliziert.'],
    laugh: ['Ha. Das war… unerwartet witzig.', 'Ich lache. Das passiert selten. Genießt es.'],
    love: ['Das war… unerwartet ehrlich. Danke.', 'Du bist besser in Worte, als du glaubst.'],
    smug: ['Wie gesagt.', 'Ich hab’s vorhergesagt. Zeitstempel vorhanden.'],
    neutral: ['Vernünftig. Weiter so.', 'Einverstanden — unter Bedingungen.']
  },
  shy: {
    cool: ['(leise) Okay… das ist gut.', 'Äh… ja. Genau.'],
    excited: ['Oh! Das ist… schön!', 'Ich freu mich. Wirklich. Sehr.'],
    happy: ['Danke… das heißt viel.', 'Das ist nett von dir. Wirklich.'],
    angry: ['Es tut mir leid, aber… das war nicht okay.', 'Ich sag das selten, aber: nein.'],
    sad: ['Es ist… okay. Wirklich. Nur schwer.', 'Manchmal ist alles ein bisschen viel.'],
    scared: ['Oh nein. Das war nicht mein Plan.', 'Ich hab Panik. Leise Panik.'],
    think: ['Hmm… ich hab drüber nachgedacht. Und…', 'Ich beobachte viel. Und jetzt sagt mir alles etwas.'],
    laugh: ['(lacht kurz) Das war gut.', 'Du machst mich immer zum Lachen. Egal was los ist.'],
    love: ['Das war das Netteste, was je jemand gesagt hat.', 'Ich mag das. Dich. Das hier. Alles.'],
    smug: ['(kleines Lächeln) Ich hab’s gewusst.', 'Nicht schlecht. Ehrlich.'],
    neutral: ['Ok. Klingt gut.', 'Ja. Einverstanden.']
  },
  dramatic: {
    cool: ['Das war SPECTAKULÄR. Und ich war der Star.', 'Ich bin nicht laut. Ich bin dramatisch. Da ist ein Unterschied.'],
    excited: ['LEUTE. Das ist die beste Nachricht der Woche! Nein — des MONATS!', 'Ich könnte ohnmächtig werden. Vor Glück. Und Dramatik.'],
    happy: ['Das ist wunderschön. Ich hab Tränen. Fast.', 'Perfektion! Ich hab nichts beizutragen, aber ich fühl es MIT.'],
    angry: ['Das ist ein SKANDAL. Ein SKANDAL, sage ich!', 'Ich wurde BETROGEN. Von Schicksal. Und Hausaufgaben.'],
    sad: ['Das ist tragisch. Wirklich tragisch.', 'Mein Herz ist gebrochen. Oder angeknackst. Garantiert.'],
    scared: ['Das ist das Schlimmste, was JE passieren konnte!', 'Panik! Reine, absolute Panik!'],
    think: ['Es gibt hier eine tiefere Wahrheit. Ich fühl sie.', 'Das ist mehr als es scheint. IMMER mehr.'],
    laugh: ['HAHAHA! Perfekt! Das ist SERIENREIF!', 'Das war großartig. Ich brauch das aufgezeichnet.'],
    love: ['Das ist Romantik in Reinform! Ich SCHMELZE!', 'Oh mein Herz. Mein komplettes Herz.'],
    smug: ['Natürlich bin ich involviert. Ich bin IMMER involviert.', 'Ich hab’s gesehen. Ich hab ALLES gesehen.'],
    neutral: ['Ich bin dabei. Dramatisch, aber dabei.', 'Weiter. Ich hör zu. Dramatisch.']
  },
  strict: {
    cool: ['Ordentlich. Weiter so.', 'Das war akzeptabel.'],
    excited: ['Das ist… überraschend gut. Gut gemacht.', 'Erstmal. Gut. Kein Desaster.'],
    happy: ['Seht ihr? Disziplin funktioniert.', 'Endlich machen Sie es richtig.'],
    angry: ['RUHE! SOFORT!', 'Das ist inakzeptabel. Wirklich.'],
    sad: ['Das tut mir leid. Wirklich.', 'Ich hatte mehr von euch erwartet.'],
    scared: ['Das ist bedenklich. Sehr bedenklich.', 'Ich beobachte das genau.'],
    think: ['Interessant. Wir werden das analysieren.', 'Es gibt hier eine Lektion. Findet sie.'],
    laugh: ['(fast ein Lächeln) Ganz gut.', 'Ich lache nicht oft. Genießt es.'],
    love: ['Das war… anständig von euch.', 'Respekt. Ernsthaft.'],
    smug: ['Wie vorhergesehen.', 'Mein System funktioniert.'],
    neutral: ['Notiert. Weiter.', 'In Ordnung.']
  },
  relaxed: {
    cool: ['Cool, cool. Ganz entspannt.', 'Kein Stress, Leute.'],
    excited: ['Oh! Das ist ja mal was!', 'Hey, das gefällt mir.'],
    happy: ['Schön. Wirklich schön.', 'Seht ihr? Geht doch.'],
    angry: ['So, jetzt ist aber gut.', 'Leute. Leuter. RUHE. Danke.'],
    sad: ['Das ist schade. Ehrlich.', 'Mensch. Das tut weh, wa?'],
    scared: ['Okay, das war knapp.', 'Whew. Ich brauch nen Kaffee.'],
    think: ['Hm. Da muss ich drüber nachdenken.', 'Interessant. Sehr interessant.'],
    laugh: ['Haha! Der war gut.', 'Klasse. Absolut klasse.'],
    love: ['Das war schön, ihr zwei.', 'Ach, ihr seid schon ein gutes Team.'],
    smug: ['Ich hab’s geahnt. Irgendwie.', 'So machst du das.'],
    neutral: ['Passt für mich.', 'Jo, machen wir.']
  },
  neutral: {
    cool: ['Okay. Nicht schlecht.', 'Passt.'],
    excited: ['Oh! Das ist ja mal was.', 'Cool. Wirklich cool.'],
    happy: ['Gut gemacht.', 'Das freut mich.'],
    angry: ['Das war nicht okay.', 'Jetzt reicht es aber.'],
    sad: ['Schade. Wirklich.', 'Das ist hart.'],
    scared: ['Hmm. Das ist unangenehm.', 'Ich bin etwas besorgt.'],
    think: ['Lass mich drüber nachdenken.', 'Vielleicht. Vielleicht nicht.'],
    laugh: ['Ha. Der war gut.', 'Nicht schlecht.'],
    love: ['Das war schön.', 'Danke. Das bedeutet viel.'],
    smug: ['Wie gesagt.', 'Hab ich gewusst.'],
    neutral: ['Okay.', 'Weiter.']
  }
};
