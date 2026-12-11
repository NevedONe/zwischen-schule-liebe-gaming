const DEFAULT_CHARACTERS = [
  { id:'deven', name:'Deven', role:'Hauptfigur', personality:'neugierig, loyal, etwas schüchtern bei Gefühlen',
    skin:'#e8b48a', hair:'#1d1a17', hairStyle:'curly', top:'#c92a3e', bottom:'#2b3350', acc:null,
    tts:'de-DE-ConradNeural', se:'Hans', seR:1.0, g:'m', wp:1.1, voice:{ pitch:1.0, rate:1.05 }, color:'#ff5570' },
  { id:'jonas', name:'Jonas', role:'Bester Freund', personality:'chaotisch, lustig, immer hungrig',
    skin:'#f0c69e', hair:'#7a4a1e', hairStyle:'cap', top:'#e8811f', bottom:'#3a3f4a', acc:'cap',
    tts:'de-DE-KillianNeural', se:'Hans', seR:1.22, g:'m', wp:1.9, voice:{ pitch:1.18, rate:1.18 }, color:'#ffa94d' },
  { id:'malik', name:'Malik', role:'Bester Freund', personality:'chill, Gamer-Profi, loyal',
    skin:'#8a5a34', hair:'#141210', hairStyle:'fade', top:'#2f9e44', bottom:'#242832', acc:null,
    tts:'de-DE-ChristophNeural', se:'Hans', seR:0.85, g:'m', wp:0.4, voice:{ pitch:0.82, rate:0.95 }, color:'#51cf66' },
  { id:'lena', name:'Lena', role:'Mitschülerin', personality:'schlau, selbstbewusst, strategisch',
    skin:'#efc9a6', hair:'#33261f', hairStyle:'long', top:'#7048e8', bottom:'#2b2b38', acc:'glasses',
    tts:'de-DE-KatjaNeural', se:'Marlene', seR:1.05, g:'f', wp:1.4, voice:{ pitch:1.22, rate:1.08 }, color:'#b58cff' },
  { id:'mia', name:'Mia', role:'Mitschülerin', personality:'schüchtern, künstlerisch, beobachtet viel',
    skin:'#e6b28c', hair:'#8c5a33', hairStyle:'braid', top:'#e64980', bottom:'#4a3f5c', acc:'headband',
    tts:'de-DE-AmalaNeural', se:'Vicki', seR:1.0, g:'f', wp:1.95, voice:{ pitch:1.35, rate:0.95 }, color:'#ff8fb3' },
  { id:'sophie', name:'Sophie', role:'Mitschülerin', personality:'populär, dramatisch, tief drunter unsicher',
    skin:'#f2d3ae', hair:'#e8c14d', hairStyle:'bob', top:'#f59f00', bottom:'#3d3550', acc:null,
    tts:'de-DE-KlarissaNeural', se:'Marlene', seR:1.18, g:'f', wp:1.7, voice:{ pitch:1.28, rate:1.12 }, color:'#ffd43b' },
  { id:'bauer', name:'Frau Bauer', role:'Lehrerin', personality:'streng, gerecht, Geheimplan für Klassenfeste',
    skin:'#e3b591', hair:'#5c5650', hairStyle:'bun', top:'#5c6470', bottom:'#33383f', acc:'glasses',
    tts:'de-DE-ElkeNeural', se:'Marlene', seR:0.88, g:'f', wp:0.85, voice:{ pitch:1.05, rate:0.9 }, color:'#8fa3b8' },
  { id:'koch', name:'Herr Koch', role:'Lehrer', personality:'entspannt, witzig, vergesslich',
    skin:'#d9a878', hair:'#4a3b2a', hairStyle:'messy', top:'#3b82c4', bottom:'#42423a', acc:null,
    tts:'de-AT-JonasNeural', se:'Hans', seR:0.92, g:'m', wp:0.65, voice:{ pitch:0.78, rate:0.95 }, color:'#74c0fc' },
  { id:'narrator', name:'Erzähler', role:'Erzähler', personality:'ruhig, filmisch',
    skin:'#e8b48a', hair:'#1d1a17', hairStyle:'short', top:'#222', bottom:'#222', acc:null,
    tts:'de-DE-ChristophNeural', se:'Hans', seR:0.88, g:'m', wp:0.5, voice:{ pitch:0.85, rate:0.98 }, color:'#9a93ad' }
];

const LOCATIONS = {
  classroom:  { name:'Klassenzimmer',  desc:'Zuhause von Frau Bauer\'s Strengen Regeln', day:true },
  schoolyard: { name:'Schulhof',       desc:'Basketball, Chaos und Pausengespräche',     day:true },
  home:       { name:'Zuhause',        desc:'Devens Wohnzimmer — zum Runterkommen',      day:true },
  gaming:     { name:'Gaming-Zimmer',  desc:'RGB-Licht, zwei Stühle, ein Traum',         day:false },
  city:       { name:'Stadt',          desc:'Läden, Eis und lange Abendspaziergänge',    day:true },
  park:       { name:'Park',           desc:'Bäume, Teich und Mias Skizzenbuch',         day:true }
};

const SEASON_EPISODES = [
{
  id:'ep1', title:'Neuer Start, alte Regeln',
  desc:'Erster Schultag nach den Ferien: Frau Bauer verteilt Regeln, Jonas verteilt Ausreden und abends wartet das Gaming-Zimmer.',
  state:{ devenMia:5, devenJonas:80, devenLena:35, sophieSecret:false, tournament:'offen' },
  scenes:[
    { loc:'classroom', time:'day', mood:'school', label:'Klassenzimmer — 7:58 Uhr',
      cast:[
        {id:'deven', x:420, y:540, pose:'sit', dir:1},
        {id:'jonas', x:620, y:540, pose:'sit', dir:1},
        {id:'malik', x:820, y:540, pose:'sit', dir:1},
        {id:'lena',  x:1010, y:540, pose:'sit', dir:-1},
        {id:'mia',   x:260, y:540, pose:'sit', dir:1},
        {id:'bauer', x:640, y:430, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'n', text:'Erster Schultag. Der Sommer ist vorbei, aber die Legenden, die man im Sommer erlebt hat, bleiben für immer.'},
        {t:'cam', zoom:1.15, dur:2500},
        {t:'d', who:'bauer', text:'Setzt euch! Willkommen in der 7b. Ein neues Schuljahr — und meine Regeln gelten immer noch.', e:'angry'},
        {t:'d', who:'jonas', text:'Frau Bauer, ich habe über die Sommerferien nachgeducht… äh… nachgedacht. Über die Regeln.', e:'happy'},
        {t:'d', who:'bauer', text:'Das bezweifle ich stark, Jonas. Aber schön, dass du den Mund aufbekommen hast.', e:'smug'},
        {t:'fx', kind:'laugh'},
        {t:'d', who:'lena', text:'Er hat die Hälfte der Mathe-Sommeraufgaben als Leerzeichen abgegeben. Ich hab\'s gesehen.', e:'smug'},
        {t:'d', who:'jonas', text:'LENA! Das war vertraulich! Das war unter Freunden!', e:'surprised'},
        {t:'d', who:'deven', text:'Wir waren nie Freunde. Ich hab nur zugehört und gelacht.', e:'laugh'},
        {t:'fx', kind:'shake', ms:300},
        {t:'d', who:'bauer', text:'RUHE! Deven, du bist mir bis jetzt positiv aufgefallen. Bitte lass dich nicht von diesen zwei anstecken.', e:'angry'},
        {t:'cam', zoom:1.0, dur:1500},
        {t:'n', text:'Ganz hinten sitzt Mia. Sie zeichnet schon wieder in ihr Skizzenbuch — als wäre der Rest der Welt nur Hintergrund.'},
        {t:'d', who:'mia', text:'…', e:'think'},
        {t:'d', who:'bauer', text:'Nächste Woche: Mathetest. Wer schwänzt, bekommt mein Spezial-Extra-Blatt. Mit Bonusaufgaben.', e:'smug'},
        {t:'d', who:'malik', text:'Bonusaufgaben? Das ist keine Strafe, das ist eine Drohung.', e:'scared'},
        {t:'d', who:'bauer', text:'Genau erkannt, Malik. Endlich versteht hier jemand mein System.', e:'happy'}
      ]},
    { loc:'schoolyard', time:'day', mood:'chill', label:'Schulhof — große Pause',
      cast:[
        {id:'deven', x:420, y:620, pose:'stand', dir:1},
        {id:'jonas', x:640, y:620, pose:'stand', dir:-1},
        {id:'malik', x:900, y:620, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'jonas', text:'Jungs. JUNGS. Ich habe gehört, da draußen gibt es ein Fortnite-Turnier. Mit echten Preisen!', e:'excited'},
        {t:'d', who:'malik', text:'Von wem hast du das gehört? Deiner Nase?', e:'smug'},
        {t:'d', who:'jonas', text:'Von Lena! Die liest wirklich alles, was so rumliegt. Sogar Aushänge!', e:'angry'},
        {t:'d', who:'deven', text:'Und was gewinnt man bei so einem Turnier?', e:'happy'},
        {t:'d', who:'jonas', text:'Ein Gaming-Setup. Komplettes Setup! Neue Maus, neue Tastatur, alles in LILA.', e:'excited'},
        {t:'d', who:'malik', text:'Okay. Das… okay. Das ist ernst. Wir machen ein Team. Name: Team Nachtrot.', e:'think'},
        {t:'d', who:'deven', text:'Team Nachtrot? Bist du sicher, dass wir nicht… Team Chaos heißen? Passen wir ja perfekt.', e:'laugh'},
        {t:'fx', kind:'shake', ms:250},
        {t:'d', who:'jonas', text:'AWW! Der Ball! Wer hat das warf— wer hat geworfen?!', e:'surprised'},
        {t:'d', who:'malik', text:'Du wolltest zeigen, wie man "skibidi" angelt. Das war keine gute Idee.', e:'laugh'},
        {t:'d', who:'deven', text:'Heute Abend. Mein Zimmer. Training. Wer kommt zuerst, darf Deven sein.', e:'smug'},
        {t:'d', who:'jonas', text:'Das ergibt keinen Sinn und ich komme trotzdem als erster.', e:'laugh'}
      ]},
    { loc:'gaming', time:'evening', mood:'gaming', label:'Devens Gaming-Zimmer — 19:30 Uhr',
      cast:[
        {id:'deven', x:480, y:520, pose:'sit', dir:1},
        {id:'malik', x:800, y:520, pose:'sit', dir:-1},
        {id:'jonas', x:1120, y:540, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'n', text:'Abends verwandelt sich Devens Zimmer in das Hauptquartier von Team Nachtrot.'},
        {t:'cam', zoom:1.12, dur:2200},
        {t:'d', who:'deven', text:'Okay, Malik, du baust, ich sammle, Jonas… Jonas macht einfach irgendwas.', e:'smug'},
        {t:'d', who:'jonas', text:'Danke! Endlich versteht mich jemand!', e:'happy'},
        {t:'d', who:'malik', text:'Jonas, nein. Du beobachtest und rufst nicht "da hinten!" ohne Richtung anzugeben.', e:'angry'},
        {t:'d', who:'jonas', text:'DA HINTEN!! …Ich weiß schon, ohne Richtung. Alte Gewohnheit.', e:'surprised'},
        {t:'fx', kind:'flash', ms:200},
        {t:'d', who:'deven', text:'Er ist raus! Er ist raus! Malik, bau, BAU!', e:'excited'},
        {t:'d', who:'malik', text:'Ich baue eine 1x1-Holzhütte. Das ist keine Strategie, das ist ein Versteck für Feiglinge.', e:'laugh'},
        {t:'fx', kind:'shake', ms:400},
        {t:'d', who:'jonas', text:'WIR HABEN GEWONNEN! 27 Kills! Ich hab 2! Also… fast 3! Einer war ein Baum, aber er war feindlich!', e:'excited'},
        {t:'d', who:'deven', text:'Gleich hört Lena eine Nachricht… schau mal.', e:'think'},
        {t:'d', who:'malik', text:'"Schul-Festival Turnier. Anmeldung bis Freitag. Teams: 3 Spieler." Das ist KEIN Zufall.', e:'think'},
        {t:'d', who:'deven', text:'Dann melden wir Team Nachtrot an. Das wird unsere Saison.', e:'excited'}
      ]},
    { loc:'home', time:'night', mood:'chill', label:'Zuhause — später Abend',
      cast:[ {id:'deven', x:640, y:600, pose:'stand', dir:1} ],
      shots:[
        {t:'d', who:'deven', text:'Erst der Test, dann das Turnier. Und irgendwo zwischen Mathe und Victory Royale… liegt ein ganz normales Leben.', e:'think'},
        {t:'n', text:'So beginnt es. Ein Schuljahr, drei Freunde und ein Gefühl, dass diese Saison anders werden wird als alle vorher.'}
      ]}
  ]
},
{
  id:'ep2', title:'Turniernacht',
  desc:'Das Online-Turnier läuft — bis Jonas den Stecker zieht. Danach spaziert Deven mit Lena durch die Stadt und lernt: Reden hilft.',
  state:{ devenMia:10, devenJonas:70, devenLena:45, sophieSecret:false, tournament:'quali' },
  scenes:[
    { loc:'gaming', time:'evening', mood:'gaming', label:'Gaming-Zimmer — Turnierabend',
      cast:[
        {id:'deven', x:480, y:520, pose:'sit', dir:1},
        {id:'malik', x:800, y:520, pose:'sit', dir:-1},
        {id:'jonas', x:1060, y:540, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'cam', zoom:1.15, dur:2000},
        {t:'d', who:'malik', text:'Halbfinale. Wir brauchen zwei Kills. ZWEI. Nicht zwölf, Jonas. Zwei.', e:'think'},
        {t:'d', who:'jonas', text:'Ich verstehe dich komplett. Ich werde heute der ruhigste, konzentrierteste Spieler von allen.', e:'smug'},
        {t:'d', who:'deven', text:'Das sagst du jede Woche und dann schreist du über einen Busch.', e:'laugh'},
        {t:'d', who:'jonas', text:'Der Busch hat es verdient!', e:'angry'},
        {t:'fx', kind:'shake', ms:300},
        {t:'d', who:'deven', text:'Moment… mein Internet… MALIK, MEIN INTERNET!', e:'surprised'},
        {t:'d', who:'jonas', text:'…Ahm. Ich habe den Router ausgemacht. Der Staubsauger brauchte die Steckdose.', e:'scared'},
        {t:'fx', kind:'shake', ms:500},
        {t:'d', who:'malik', text:'JONAS. Es gab WLAN. Es gab EIN FAKE WLAN. Du hast den FALSCHEN Stecker gezogen.', e:'angry'},
        {t:'d', who:'jonas', text:'Alle Stecker sehen gleich aus! Das ist Diskriminierung gegen Stecker!', e:'scared'},
        {t:'d', who:'deven', text:'Aus. Aus. Aus dem Turnier. Danke, Jonas.', e:'sad'},
        {t:'d', who:'jonas', text:'…Es tut mir leid. Wirklich. Ich kaufe dir was. Was willst du? Eis? Ein Eis macht alles gut.', e:'sad'},
        {t:'d', who:'malik', text:'Bring ihm morgen ein Eis. Und bring ZWEI mit. Eines zur Beruhigung für mich.', e:'smug'}
      ]},
    { loc:'city', time:'evening', mood:'chill', label:'Stadt — Abendspaziergang',
      cast:[
        {id:'deven', x:420, y:620, pose:'stand', dir:1},
        {id:'lena', x:760, y:620, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'lena', text:'Da bist du ja. Jonas hat in der Klasse-Gruppe geschrieben: "Katastrophe. Stecker. Amok." Viermal.', e:'laugh'},
        {t:'d', who:'deven', text:'Er hat den Router ausgemacht. FÜR EINEN STAUBSAUGER.', e:'angry'},
        {t:'d', who:'lena', text:'Deven. Atme. Weißt du, was ich mache, wenn etwas schiefgeht? Ich gehe spazieren und denke an den nächsten Schritt.', e:'think'},
        {t:'d', who:'deven', text:'Und wenn der nächste Schritt einfach "aufgeben" ist?', e:'sad'},
        {t:'d', who:'lena', text:'Dann denkst du noch einen Schritt weiter. Es gibt eine Qualifikationsrunde am Freitag. Im Computerraum der Schule.', e:'smug'},
        {t:'d', who:'deven', text:'Im Computerraum? Da sind die PCs langsam wie Kaffee kochen.', e:'surprised'},
        {t:'d', who:'lena', text:'Für ALLE gleich langsam. Fair. Und da braucht man keinen Router von Jonas\' Steckdosen-Logik.', e:'laugh'},
        {t:'d', who:'deven', text:'Wusstest du das die ganze Zeit und hast gewartet, dass ich fertig drama bin?', e:'smug'},
        {t:'d', who:'lena', text:'Natürlich. Du bist unterhaltsamer, wenn du erst wütend und dann dankbar bist.', e:'laugh'},
        {t:'d', who:'deven', text:'Danke, Lena. Wirklich. Du bist… gruselig schlau. Im guten Sinn.', e:'happy'},
        {t:'d', who:'lena', text:'Ich weiß. Geh schlafen. Freitag wird unser Tag.', e:'smug'}
      ]},
    { loc:'home', time:'night', mood:'chill', label:'Zuhause — Nacht',
      cast:[ {id:'deven', x:640, y:600, pose:'stand', dir:1} ],
      shots:[
        {t:'d', who:'deven', text:'Freitag. Computerraum. Team Nachtrot. Ich sollte die Nacht durchtrainieren… oder einfach schlafen wie ein normaler Mensch.', e:'think'},
        {t:'n', text:'Er wählte schlafen. Eine seltene, reife Entscheidung — für einen 13-Jährigen mit Turnier am nächsten Tag.'},
        {t:'fx', kind:'zzz'}
      ]}
  ]
},
{
  id:'ep3', title:'Das Geheimnis',
  desc:'Ein Zettel, ein Verdacht, ein falsch Beschuldigter. Deven hat gesehen, wer es war — und das Geheimnis wiegt schwerer als gedacht.',
  state:{ devenMia:15, devenJonas:75, devenLena:55, sophieSecret:true, tournament:'quali' },
  scenes:[
    { loc:'classroom', time:'day', mood:'tense', label:'Klassenzimmer — Mathetest',
      cast:[
        {id:'deven', x:420, y:540, pose:'sit', dir:1},
        {id:'jonas', x:620, y:540, pose:'sit', dir:1},
        {id:'lena',  x:1010, y:540, pose:'sit', dir:-1},
        {id:'mia',   x:260, y:540, pose:'sit', dir:1},
        {id:'sophie',x:1120, y:540, pose:'sit', dir:-1},
        {id:'bauer', x:640, y:430, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'bauer', text:'Stifte runter. Der Test beginnt JETZT. Ich sehe alles. Ich sehe IMMER alles.', e:'angry'},
        {t:'n', text:'Zwanzig Minuten später passierte es. Ein kleiner Zettel wanderte durch die Reihen — und blieb bei Jonas liegen.'},
        {t:'d', who:'bauer', text:'JONAS. Was ist DAS auf deinem Tisch?', e:'angry'},
        {t:'d', who:'jonas', text:'Das… äh… das ist ein Liebesbrief. An Mathe. Von mir. Für Mathe.', e:'scared'},
        {t:'d', who:'bauer', text:'Auf dem Zettel stehen LÖSUNGEN. Alle drei Aufgaben der Seite zwei. In einer Handschrift, die nicht deine ist.', e:'angry'},
        {t:'d', who:'jonas', text:'Vielleicht hat Mathe es mir geschickt?! Wir haben eine komplizierte Beziehung!', e:'surprised'},
        {t:'d', who:'bauer', text:'Nach dem Test. Mein Büro. Und für dich, Jonas, heißt das: Nachsitzen, bis die Wahrheit rauskommt.', e:'angry'},
        {t:'n', text:'Deven hatte es gesehen. Sophie hatte den Zettel geworfen — und Jonas war der Einzige, der es nicht gemerkt hatte.'},
        {t:'cam', zoom:1.2, x:1120, dur:1800},
        {t:'d', who:'sophie', text:'…', e:'scared'},
        {t:'d', who:'deven', text:'(nicht laut) Nicht. Ein. Wort.', e:'think'}
      ]},
    { loc:'schoolyard', time:'day', mood:'tense', label:'Schulhof — hinter der Turnhalle',
      cast:[
        {id:'deven', x:420, y:620, pose:'stand', dir:1},
        {id:'sophie', x:740, y:620, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'deven', text:'Ich hab alles gesehen, Sophie. Du hast den Zettel geworfen. Jonas sitzt dafür.', e:'angry'},
        {t:'d', who:'sophie', text:'Ich wusste nicht, dass er bei ihm landet! Ich habe PANIK bekommen, der Test war unmöglich!', e:'scared'},
        {t:'d', who:'deven', text:'Und deshalb kriegt Jonas Nachsitzen? Er denkt, alle halten ihn für dumm!', e:'angry'},
        {t:'d', who:'sophie', text:'Wenn ich das zugebe… glaubt mir das wieder niemand. Glaubt mir das überhaupt jemand?', e:'sad'},
        {t:'d', who:'deven', text:'Das ist nicht mein Problem. Jonas\' Problem ist mein Problem. Verstehen?', e:'angry'},
        {t:'d', who:'sophie', text:'Bitte, Deven. Wenn das rauskommt, bin ich für immer die Betrügerin.', e:'sad'},
        {t:'d', who:'deven', text:'Du BIST es. Der Unterschied ist nur: Jonas trägt deinen Strafzettel gerade durch die Schule.', e:'smug'},
        {t:'fx', kind:'shake', ms:300},
        {t:'n', text:'Deven ging. Aber das Gewicht eines Geheimnisses wurde mit jedem Schritt schwerer.'}
      ]},
    { loc:'home', time:'evening', mood:'sad', label:'Zuhause — Abend',
      cast:[ {id:'deven', x:640, y:600, pose:'stand', dir:1} ],
      shots:[
        {t:'d', who:'deven', text:'Wenn ich schweige, hilft das Jonas. Wenn ich rede, hilft das niemandem? So fühlt es sich an.', e:'sad'},
        {t:'n', text:'Er dachte an Jonas, wie der heute still gewesen war. Jonas. Still. Das war wie eine Sonne, die nicht aufgeht.'},
        {t:'d', who:'deven', text:'Morgen. Ich sage es morgen. Der richtigen Person. Und zwar so, dass es Jonas hilft — nicht mir.', e:'think'}
      ]},
    { loc:'classroom', time:'day', mood:'school', label:'Klassenzimmer — nächster Morgen',
      cast:[
        {id:'deven', x:640, y:430, pose:'stand', dir:-1},
        {id:'bauer', x:780, y:430, pose:'stand', dir:1},
        {id:'jonas', x:620, y:540, pose:'sit', dir:1},
        {id:'sophie', x:1120, y:540, pose:'sit', dir:-1}
      ],
      shots:[
        {t:'d', who:'deven', text:'Frau Bauer. Können wir kurz sprechen? Es geht um den Zettel von gestern.', e:'think'},
        {t:'d', who:'bauer', text:'Deven. Wenn du weißt, wer es war, dann sag es. Gerechtigkeit ist keine Verrat-Aktion.', e:'think'},
        {t:'d', who:'deven', text:'Es war Sophie. Ich hab es gesehen. Sie hat Panik gehabt. Das entschuldigt es nicht — aber Jonas ist unschuldig.', e:'sad'},
        {t:'d', who:'bauer', text:'Danke, Deven. Das war mutig und richtig. Sophie wird nachsitzen und einen Entschuldigungsbrief schreiben.', e:'smug'},
        {t:'d', who:'bauer', text:'Jonas! Deine Handschrift ist so schlecht, dass kein Zettel der Welt von dir stammen kann. Entschuldigt!', e:'laugh'},
        {t:'d', who:'jonas', text:'Das ist… das schönste Ding, was je über meine Schrift gesagt wurde!', e:'laugh'},
        {t:'d', who:'sophie', text:'…Tut mir leid, Jonas.', e:'sad'},
        {t:'d', who:'jonas', text:'Ist gut. Aber du schuldest mir einen Zettel mit LÖSUNGEN, nicht mit Sorgen.', e:'smug'}
      ]}
  ]
},
{
  id:'ep4', title:'Herzklopfen im Park',
  desc:'Mias Skizzenbuch fliegt, Devens Herz auch. Jonas und Malik haben ein Timing wie ein schlechter Witz — und sind genau deshalb beste Freunde.',
  state:{ devenMia:45, devenJonas:80, devenLena:60, sophieSecret:true, tournament:'quali' },
  scenes:[
    { loc:'park', time:'day', mood:'romance', label:'Park — Nachmittag',
      cast:[
        {id:'deven', x:420, y:620, pose:'stand', dir:1},
        {id:'mia', x:820, y:557, pose:'sit', dir:-1, chair:false}
      ],
      shots:[
        {t:'n', text:'Samstag. Deven wollte eigentlich nur Skateboard fahren. Stattdessen fand er einen Teich, einen Windstoß — und Mias Skizzen auf dem Boden.'},
        {t:'fx', kind:'wind'},
        {t:'d', who:'mia', text:'Oh nein… meine Zeichnungen!', e:'surprised'},
        {t:'d', who:'deven', text:'Ich hab sie! Ich hab alle! …Wow. Die sind… wirklich gut.', e:'surprised'},
        {t:'d', who:'mia', text:'Danke… zeig nicht zu viele. Niemand sieht die normalerweise.', e:'scared'},
        {t:'d', who:'deven', text:'Das ist eine Schule mit uns beiden drin. Das ist deren Verlust.', e:'smug'},
        {t:'d', who:'mia', text:'(lacht kurz) Das hast du jetzt ernst gesagt, oder?', e:'happy'},
        {t:'cam', zoom:1.18, dur:2500},
        {t:'d', who:'mia', text:'Das hier ist der Teich. Ich zeichne ihn immer wieder. Er sieht jeden Tag anders aus.', e:'think'},
        {t:'d', who:'deven', text:'Ich seh nur Wasser. Aber in deinen Bildern sieht es aus wie… wie ein Gesicht, das träumt.', e:'think'},
        {t:'d', who:'mia', text:'Das ist das Netteste, was je jemand über meine Bilder gesagt hat.', e:'love'},
        {t:'fx', kind:'hearts'},
        {t:'d', who:'deven', text:'(nicht laut) Okay. Herz. Beruhig dich. Wir reden über einen Teich. EINEN TEICH.', e:'surprised'},
        {t:'d', who:'mia', text:'Kommst du Dienstag nochmal? Ich zeig dir, wie man schattiert.', e:'happy'},
        {t:'d', who:'deven', text:'Ja. Auf jeden Fall. Bin da. Sehr da. Extrem da.', e:'laugh'}
      ]},
    { loc:'park', time:'day', mood:'funny', label:'Park — 20 Minuten später',
      cast:[
        {id:'deven', x:520, y:620, pose:'stand', dir:1},
        {id:'mia', x:860, y:557, pose:'sit', dir:-1, chair:false},
        {id:'jonas', x:-70, y:620, pose:'stand', dir:1, enter:true},
        {id:'malik', x:-70, y:620, pose:'stand', dir:1, enter:true}
      ],
      shots:[
        {t:'d', who:'jonas', text:'DEVEN! Wir haben gesucht! Wir dachten, du wurdest von einem Swan entführt!', e:'surprised', act:'walkTo:400'},
        {t:'d', who:'malik', text:'Er meint: Wir haben Eis gekauft und du warst nicht da, also haben wir deinen Anteil geplant zu essen.', e:'laugh', act:'walkTo:220'},
        {t:'d', who:'deven', text:'Könnt ihr mal… hm. Muss das JETZT sein?', e:'scared'},
        {t:'d', who:'jonas', text:'Ohhh. OHHH. Ist das ein DATE? Ein T-E-I-C-H Date?!', e:'excited'},
        {t:'d', who:'mia', text:'Es ist ein Schattenplatz. Er ist einfach… richtig gut zum Zeichnen.', e:'scared'},
        {t:'d', who:'malik', text:'Wir gehen. Wir gehen SOFORT. Jonas. Beine. Jetzt.', e:'smug'},
        {t:'d', who:'jonas', text:'Deviiiien und Miiiaaa, sitzend im Gras, K-I-S-S—', e:'laugh'},
        {t:'fx', kind:'shake', ms:300},
        {t:'d', who:'deven', text:'JONAS! Das nächste Eis ist von deinem Taschengeld und wird von einem Swan gegessen!', e:'angry'},
        {t:'d', who:'mia', text:'(lacht) Eure Freundschaft ist wie eine Comedy-Serie.', e:'laugh'},
        {t:'d', who:'deven', text:'Leider ohne Drehbuch und mit sehr schlechten Witzen.', e:'smug'}
      ]},
    { loc:'gaming', time:'evening', mood:'gaming', label:'Gaming-Zimmer — Abend',
      cast:[
        {id:'deven', x:480, y:520, pose:'sit', dir:1},
        {id:'malik', x:800, y:520, pose:'sit', dir:-1},
        {id:'jonas', x:1060, y:540, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'jonas', text:'Also… Teich-Date. Wie war es? Details! Wir wollen DETAILS!', e:'excited'},
        {t:'d', who:'deven', text:'Es war kein Date. Wir haben über Schattierung geredet. SCHATTIERUNG, Jonas.', e:'angry'},
        {t:'d', who:'malik', text:'Deven. Bruder. Wenn du mit einem Mädchen über Schatten sprichst und lächelst wie ein IDIOT, ist das ein Date.', e:'laugh'},
        {t:'d', who:'jonas', text:'Ich hab ein Foto gemacht! Beweisfoto! Dein Gesicht sieht aus wie ein glücklicher Kartoffel!', e:'laugh'},
        {t:'d', who:'deven', text:'LÖSCH DAS.', e:'angry'},
        {t:'d', who:'malik', text:'Ernsthaft, Deven: Wenn du sie magst, sag es ihr. Irgendwann. Vielleicht. Aber echt.', e:'think'},
        {t:'d', who:'deven', text:'Und wenn\'s alles kaputt macht? Wir sitzen im gleichen Klassenraum, Mann.', e:'sad'},
        {t:'d', who:'jonas', text:'Oder es wird das beste Kapitel der ganzen Serie. Und wir, deine zwei chaotischen Freunde, sind dann FANGemeinde.', e:'happy'},
        {t:'fx', kind:'hearts'},
        {t:'d', who:'deven', text:'…Ihr seid Idioten. Aber ihr habt recht.', e:'love'}
      ]}
  ]
},
{
  id:'ep5', title:'Zwei Gesichter',
  desc:'Ein Missverständnis, ein Gerücht und ein Gespräch, das hätte früher passieren müssen. Mia, Deven und Sophie — drei Perspektiven auf dieselbe Wahrheit.',
  state:{ devenMia:55, devenJonas:80, devenLena:65, sophieSecret:false, tournament:'final' },
  scenes:[
    { loc:'classroom', time:'day', mood:'sad', label:'Klassenzimmer — Morgen',
      cast:[
        {id:'deven', x:420, y:540, pose:'sit', dir:1},
        {id:'mia', x:260, y:540, pose:'sit', dir:1},
        {id:'sophie', x:1120, y:540, pose:'sit', dir:-1},
        {id:'lena', x:1010, y:540, pose:'sit', dir:-1},
        {id:'koch', x:640, y:430, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'koch', text:'Morgen, ihr Lieben. Ich habe eure Tests benotet. Ich habe auch vergessen, wo ich die Brille hingelegt. Fragen?', e:'laugh'},
        {t:'n', text:'Mia sprach an diesem Morgen kein einziges Wort mit Deven. Nicht beim Auspacken, nicht in der Pause, nicht beim Weggehen.'},
        {t:'d', who:'deven', text:'Mia? Hey… ist alles okay?', e:'scared'},
        {t:'d', who:'mia', text:'Alles okay. Frag Sophie. Die weiß ja anscheinend alles über dich.', e:'sad'},
        {t:'d', who:'sophie', text:'Ich hab nichts gemacht!', e:'surprised'},
        {t:'d', who:'lena', text:'Mia. Bevor du Dinge glaubst, die durch die Klasse laufen wie ein Feuer: Frag die Quelle.', e:'smug'},
        {t:'d', who:'koch', text:'Also ich hab keine Ahnung, was los ist, aber mein Bauch sagt: Klassenrat. Oder Pause. Einer von beiden.', e:'laugh'}
      ]},
    { loc:'schoolyard', time:'day', mood:'tense', label:'Schulhof — große Pause',
      cast:[
        {id:'deven', x:380, y:620, pose:'stand', dir:1},
        {id:'mia', x:660, y:620, pose:'stand', dir:-1},
        {id:'sophie', x:940, y:620, pose:'stand', dir:-1},
        {id:'lena', x:1120, y:620, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'sophie', text:'Ich hab gesagt: Deven und ich waren zusammen im Park! Ich hab NICHT gesagt, dass es ein Date war!', e:'scared'},
        {t:'d', who:'deven', text:'WAS? Ich war letzten SAMSTAG im Park! Mit dir? Ich war mit MIA im Park!', e:'surprised'},
        {t:'d', who:'sophie', text:'Ich wollte klingen… interessanter. Für die Klasse. Es war dumm. Es war SEHR dumm.', e:'sad'},
        {t:'d', who:'mia', text:'Du hast mir das am Montag in die Gruppe geschrieben. "Deven und Sophie, ganz allein im Park." Das war keine kleine Lüge.', e:'angry'},
        {t:'d', who:'lena', text:'Sophie. Du machst das öfter. Kleine Storys, um größer zu wirken. Es funktioniert nie und es tut immer weh.', e:'angry'},
        {t:'d', who:'sophie', text:'Ich weiß. Ich weiß es. Ich war beliebt in meiner alten Schule, weil ich Geschichten erzählt hab. Hier hab ich vergessen, dass echte Freunde keine Storys brauchen.', e:'sad'},
        {t:'d', who:'deven', text:'Mia. Es war nur dich. Samstag. Teich. Skizzenbuch. Das ist alles, was ich aus dieser Woche wirklich behalten will.', e:'sad'},
        {t:'fx', kind:'hearts'},
        {t:'d', who:'mia', text:'…Warum hast du dann nicht einfach geredet, als ich still war?', e:'sad'},
        {t:'d', who:'deven', text:'Weil ich Angst hatte, den einzigen Menschen zu verlieren, mit dem Reden sich wirklich gut anfühlt.', e:'think'}
      ]},
    { loc:'city', time:'evening', mood:'romance', label:'Stadt — Eisdielen-Ecke',
      cast:[
        {id:'deven', x:420, y:620, pose:'stand', dir:1},
        {id:'mia', x:720, y:620, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'mia', text:'Ein Eis. Du kaufst mir ein Eis und alles ist wieder gut? So einfach?', e:'smug'},
        {t:'d', who:'deven', text:'Nein. Das Eis ist nur ein Brücken-Objekt. Der Rest ist das Gespräch.', e:'laugh'},
        {t:'d', who:'mia', text:'(lacht) Okay. Das war gut. Du wirst immer besser in dem Reden-Ding.', e:'happy'},
        {t:'d', who:'deven', text:'Übung. Du und die anderen. Ihr habt mich trainiert, ohne es zu wissen.', e:'smug'},
        {t:'d', who:'mia', text:'Deven. Danke, dass du bei Frau Bauer die Wahrheit gesagt hast. Jonas hat es mir erzählt. Das war echt mutig.', e:'happy'},
        {t:'d', who:'deven', text:'Er ist mein bester Freund. Man lässt Freunde nicht alleine mit einem Strafzettel sitzen.', e:'think'},
        {t:'d', who:'mia', text:'Und ich? Bin ich auch so eine Freundin? Oder… mehr?', e:'scared'},
        {t:'cam', zoom:1.2, dur:2200},
        {t:'d', who:'deven', text:'Ich bin 13 und habe keine Ahnung, wie man das sagt. Aber wenn du lachst, vergesse ich, dass irgendwo ein Mathe-Test existiert.', e:'love'},
        {t:'d', who:'mia', text:'Das ist… ehrlich gesagt das Netteste, was je ein Junge zu mir gesagt hat.', e:'love'},
        {t:'fx', kind:'hearts'},
        {t:'n', text:'Kein Kuss. Kein Drama. Nur zwei Eises und ein Anfang, der sich langsam und richtig anfühlt.'}
      ]}
  ]
},
{
  id:'ep6', title:'Alles auf eine Karte',
  desc:'Schul-Festival, großes Finale: Team Nachtrot gegen Clan ProX. Ein Sieg, ein Geständnis und ein Überraschungsende, das alles verändert.',
  state:{ devenMia:80, devenJonas:90, devenLena:70, sophieSecret:false, tournament:'sieger' },
  scenes:[
    { loc:'gaming', time:'evening', mood:'gaming', label:'Computerraum — Festival-Turnier, Finale',
      cast:[
        {id:'deven', x:480, y:520, pose:'sit', dir:1},
        {id:'malik', x:800, y:520, pose:'sit', dir:-1},
        {id:'jonas', x:1060, y:540, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'n', text:'Schul-Festival. Computerraum. Finale. Team Nachtrot gegen Clan ProX — die Mannschaft, die noch nie verloren hat.'},
        {t:'d', who:'malik', text:'Das ist es. Die letzten zwei Runden. Kein Handy, kein Staubsauger, KEIN STECKER, JONAS.', e:'angry'},
        {t:'d', who:'jonas', text:'Ich sitze auf meinen Händen. Meine Hände sitzen auf MEINEN Händen. Wir sind sicher.', e:'scared'},
        {t:'d', who:'deven', text:'Wir spielen nicht um das Setup. Wir spielen, weil wir die letzte Woche durchgestanden haben. Zusammen.', e:'think'},
        {t:'fx', kind:'flash', ms:250},
        {t:'d', who:'malik', text:'Links! JONAS, LINKS! Mit Richtung! Du hast es gelernt!', e:'excited'},
        {t:'d', who:'jonas', text:'LINKS IST EINE RICHTUNG! ICH BIN EIN STRATEG!', e:'excited'},
        {t:'fx', kind:'shake', ms:400},
        {t:'d', who:'deven', text:'Letzter Gegner. Malik, Hütte. Jonas, laut sein. Ich mache den Rest.', e:'think'},
        {t:'d', who:'jonas', text:'DAS MACH ICH GUT! DAS IST MEIN MOMENT!', e:'excited'},
        {t:'fx', kind:'flash', ms:300},
        {t:'d', who:'malik', text:'…Gewonnen. WIR HABEN GEWONNEN.', e:'surprised'},
        {t:'fx', kind:'shake', ms:500},
        {t:'d', who:'jonas', text:'TEAM NACHTROT! WIR SIND UNBESIEGT! EIN MAL! ABER UNBESIEGT!', e:'excited'},
        {t:'d', who:'deven', text:'Ein Setup für die Schule, ein Trophäe für uns. Und ein Bild, das Jonas nie vergisst.', e:'laugh'}
      ]},
    { loc:'schoolyard', time:'evening', mood:'romance', label:'Schulfestival — abends, Lichterketten',
      cast:[
        {id:'deven', x:420, y:620, pose:'stand', dir:1},
        {id:'mia', x:700, y:620, pose:'stand', dir:-1},
        {id:'jonas', x:980, y:620, pose:'stand', dir:-1},
        {id:'malik', x:1120, y:620, pose:'stand', dir:-1},
        {id:'sophie', x:1140, y:620, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'mia', text:'Du hast gewonnen. Wirklich gewonnen. Und ich hab ein Bild davon gemacht — natürlich.', e:'happy'},
        {t:'d', who:'deven', text:'Zeigst du\'s mir? Ich will sehen, wie ich aussehe, wenn ich grade der Glücklichste auf der Welt bin.', e:'love'},
        {t:'d', who:'mia', text:'Das Bild ist nicht nötig. Du machst das Gesicht gerade.', e:'love'},
        {t:'cam', zoom:1.2, dur:2500},
        {t:'d', who:'deven', text:'Mia. Ich muss dir was sagen. Ohne Eis als Brücke. Ohne Teich als Hintergrund.', e:'think'},
        {t:'d', who:'mia', text:'Dann sag es. Genau so.', e:'scared'},
        {t:'d', who:'deven', text:'Ich mag dich. Seit dem Park. Vielleicht seit dem ersten Tag, als du im Skizzenbuch gezeichnet hast, als hätte niemand zugeschaut.', e:'love'},
        {t:'fx', kind:'hearts'},
        {t:'d', who:'mia', text:'…Dann ist das jetzt unser Kapitel. Eins, das niemand für uns geschrieben hat.', e:'love'},
        {t:'d', who:'jonas', text:'(flüstert) MALIK. FANG MEINE TRÄNEN. ICH HAB KEINE TASCHENTÜCHER!', e:'laugh'},
        {t:'d', who:'malik', text:'Ich hab sie gefangen. digital. Ich mach ein Foto.', e:'laugh'},
        {t:'d', who:'sophie', text:'Hey… ich hab ein Geschenk. Ich hab eine Geschichte geschrieben. Eine echte. Ohne Lügen. Über euch.', e:'happy'},
        {t:'d', who:'deven', text:'…Lesen kannst du sie uns später. Heute lassen wir den Moment einfach so stehen.', e:'smug'}
      ]},
    { loc:'classroom', time:'day', mood:'school', label:'Klassenzimmer — Montag',
      cast:[
        {id:'deven', x:420, y:540, pose:'sit', dir:1},
        {id:'jonas', x:620, y:540, pose:'sit', dir:1},
        {id:'malik', x:820, y:540, pose:'sit', dir:1},
        {id:'bauer', x:640, y:430, pose:'stand', dir:-1}
      ],
      shots:[
        {t:'d', who:'bauer', text:'Setzt euch. Ich habe eine Ankündigung. Ab morgen haben wir eine neue Schülerin in der 7b.', e:'smug'},
        {t:'d', who:'jonas', text:'Eine Neue?! Frau Bauer, wie heißt sie? Woher kommt sie? Hat sie einen Bruder? Spielen die Fortnite?', e:'excited'},
        {t:'d', who:'bauer', text:'Jonas. Deine Fragen sind ein eigenes Kapitel. Aber ja — sie kommt aus deiner alten Schule.', e:'smug'},
        {t:'cam', zoom:1.25, dur:2000},
        {t:'d', who:'deven', text:'Meine alte Schule? Warte… die kenne ich. Die… oh nein. OH NEIN.', e:'surprised'},
        {t:'n', text:'Und genau hier hört Staffel 1 auf. Denn manche Geschichten enden nie — sie starten nur neu.'},
        {t:'fx', kind:'flash', ms:400}
      ]}
  ]
}
];
