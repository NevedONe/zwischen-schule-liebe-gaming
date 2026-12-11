const SAVE_KEY = 'zslg_save_v1';

const App = {
  state: null,
  stage: null,
  player: null,
  story: new StoryEngine(),
  currentEp: null,
  playing: false,

  defaultState() {
    return {
      characters: JSON.parse(JSON.stringify(DEFAULT_CHARACTERS)),
      locations: Object.fromEntries(Object.keys(LOCATIONS).map(k => [k, true])),
      episodes: JSON.parse(JSON.stringify(SEASON_EPISODES)),
      watched: [],
      current: 'ep1',
      epCounter: 7,
      seriesState: { devenMia: 5, devenJonas: 80, devenLena: 35, sophieSecret: false, tournament: 'offen' },
      settings: { subs: true, voices: true, music: true, volume: 0.6, speed: 1 }
    };
  },

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        const def = this.defaultState();
        this.state = { ...def, ...s };
        this.state.settings = { ...def.settings, ...(s.settings || {}) };
        this.state.locations = { ...def.locations, ...(s.locations || {}) };
        const defaultTts = {};
        const defaultSe = {};
        const defaultSeR = {};
        const defaultG = {};
        const defaultWp = {};
        def.characters.forEach(c => { defaultTts[c.id] = c.tts; defaultSe[c.id] = c.se; defaultSeR[c.id] = c.seR; defaultG[c.id] = c.g; defaultWp[c.id] = c.wp; });
        this.state.characters.forEach(c => {
          if (!c.tts) c.tts = defaultTts[c.id] || 'de-DE-KatjaNeural';
          if (!c.se) c.se = defaultSe[c.id] || 'Hans';
          if (!c.seR) c.seR = defaultSeR[c.id] || 1;
          if (!c.g) c.g = defaultG[c.id] || 'm';
          if (!c.wp) c.wp = defaultWp[c.id] || 1;
          if (!c.voice) c.voice = { pitch: 1, rate: 1 };
        });
        if (!this.state.episodes.length) this.state.episodes = def.episodes;
        return;
      }
    } catch (e) {}
    this.state = this.defaultState();
    this.save();
  },

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (e) {}
  },

  charMap() {
    const m = {};
    for (const c of this.state.characters) m[c.id] = c;
    return m;
  },

  init() {
    this.load();
    this.stage = new Stage(document.getElementById('stage'));
    this.player = new Player(this.stage, this.uiCallbacks());
    this.applySettingsToPlayer();
    this.bindUI();
    this.renderEpisodeList();
    this.selectEpisode(this.state.current);
  },

  applySettingsToPlayer() {
    const st = this.state.settings;
    this.player.settings = { subs: st.subs, voices: st.voices, music: st.music };
    this.player.speed = st.speed || 1;
    this.player.music.setVolume(st.volume ?? 0.6);
  },

  async voiceDiagnosis() {
    const lines = ['🎙️ Stimmen-Diagnose', ''];
    lines.push('1) Edge KI (beste Qualität): teste …');
    const blob = await Promise.race([
      EDGE_TTS.synth.synthesize('Test', 'de-DE-KatjaNeural', 0, 0),
      new Promise(r => setTimeout(() => r(null), 8000))
    ]);
    lines[lines.length - 1] = '1) Edge KI: ' + (blob ? 'FUNKTIONIERT ✓' : 'blockiert ✗');
    lines.push('2) Polly (StreamElements): teste …');
    const seOk = await new Promise(res => {
      try {
        const a = new Audio('https://api.streamelements.com/kappa/v2/speech?voice=Hans&text=Test');
        const to = setTimeout(() => res(false), 6000);
        a.addEventListener('canplay', () => { clearTimeout(to); res(true); });
        a.addEventListener('error', () => { clearTimeout(to); res(false); });
        a.load();
      } catch (e) { res(false); }
    });
    lines[lines.length - 1] = '2) Polly: ' + (seOk ? 'FUNKTIONIERT ✓' : 'blockiert ✗');
    TTS.load();
    const de = TTS.deVoices.length;
    lines.push('3) Browser-Stimmen (Deutsch): ' + de + (de ? ' → ' + TTS.deVoices.map(v => v.name).slice(0, 5).join(', ') : ' ✗ keine gefunden'));
    lines.push('', 'Beim Abspielen zeigt der Untertitel ein 🎙️-Tag, welche Stufe gerade spricht: Edge KI / Polly / Browser.');
    lines.push('Geht nur eine Stufe, werden Tonlage & Tempo pro Charakter stark unterschieden.');
    alert(lines.join('\n'));
  },

  uiCallbacks() {
    const sub = document.getElementById('subtitle');
    const subName = document.getElementById('subName');
    const subText = document.getElementById('subText');
    return {
      subtitle: (name, text, color, narr) => {
        if (!this.state.settings.subs || !text) { sub.classList.add('hidden'); return; }
        sub.classList.remove('hidden');
        subName.textContent = name;
        subName.style.color = color || '#b58cff';
        subText.textContent = text;
        subText.className = narr ? 'narr' : '';
      },
      sceneLabel: (text) => {
        const el = document.getElementById('sceneLabel');
        el.textContent = '📍 ' + text;
        el.classList.add('show');
        setTimeout(() => el.classList.remove('show'), 4200);
      },
      status: (t) => { document.getElementById('status').textContent = t; },
      onPlayStart: (ep) => {
        this.playing = true;
        document.getElementById('playingBadge').classList.remove('hidden');
        for (const id of ['btnPlay', 'btnGenerate', 'btnChars', 'btnLocs', 'btnSave']) document.getElementById(id).disabled = true;
        for (const id of ['btnPause', 'btnSkip', 'btnStop']) document.getElementById(id).disabled = false;
      },
      onPlayEnd: (stoppedEarly) => {
        this.playing = false;
        document.getElementById('playingBadge').classList.add('hidden');
        for (const id of ['btnPlay', 'btnGenerate', 'btnChars', 'btnLocs', 'btnSave']) document.getElementById(id).disabled = false;
        for (const id of ['btnPause', 'btnSkip', 'btnStop']) { document.getElementById(id).disabled = true; }
        document.getElementById('btnPause').innerHTML = '&#10073;&#10073; Pause';
        document.getElementById('status').textContent = stoppedEarly ? 'Gestoppt.' : 'Folge beendet.';
        if (!stoppedEarly && this.currentEp) {
          if (!this.state.watched.includes(this.currentEp.id)) this.state.watched.push(this.currentEp.id);
          if (this.currentEp.state) this.state.seriesState = { ...this.state.seriesState, ...this.currentEp.state };
          this.save();
          this.renderEpisodeList();
        }
      }
    };
  },

  bindUI() {
    const $ = id => document.getElementById(id);
    $('btnPlay').onclick = () => this.startPlayback();
    $('btnPause').onclick = () => {
      if (!this.player) return;
      if (this.player.paused) { this.player.resume(); $('btnPause').innerHTML = '&#10073;&#10073; Pause'; $('status').textContent = 'Läuft weiter …'; }
      else { this.player.pause(); $('btnPause').innerHTML = '&#9654; Weiter'; $('status').textContent = 'Pausiert.'; }
    };
    $('btnSkip').onclick = () => this.player.skip();
    $('btnStop').onclick = () => this.player.stop();
    $('optSpeed').onchange = (e) => {
      this.state.settings.speed = parseFloat(e.target.value);
      this.applySettingsToPlayer(); this.save();
    };
    $('optSubs').onchange = e => { this.state.settings.subs = e.target.checked; this.applySettingsToPlayer(); this.save(); };
    $('optVoices').onchange = e => { this.state.settings.voices = e.target.checked; this.applySettingsToPlayer(); this.save(); };
    $('optMusic').onchange = e => { this.state.settings.music = e.target.checked; this.applySettingsToPlayer(); if (!e.target.checked) this.player.music.stop(); this.save(); };
    $('optVolume').oninput = e => { this.state.settings.volume = e.target.value / 100; this.applySettingsToPlayer(); this.save(); };
    $('btnGenerate').onclick = () => this.generateEpisode();
    $('btnChars').onclick = () => { this.renderCharModal(); this.showModal('charModal'); };
    $('btnLocs').onclick = () => { this.renderLocModal(); this.showModal('locModal'); };
    $('btnSave').onclick = () => { this.renderSaveInfo(); this.showModal('saveModal'); };
    $('btnVoiceDiag').onclick = () => this.voiceDiagnosis();
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => this.hideModal(b.dataset.close));
    document.querySelectorAll('.modal').forEach(m => m.onclick = e => { if (e.target === m) m.classList.add('hidden'); });
    $('btnExport').onclick = () => this.exportJSON();
    $('btnImport').onclick = () => $('fileImport').click();
    $('fileImport').onchange = e => this.importJSON(e);
    $('btnReset').onclick = () => {
      if (!confirm('Wirklich alles zurücksetzen? Alle generierten Folgen und Änderungen gehen verloren.')) return;
      localStorage.removeItem(SAVE_KEY);
      location.reload();
    };
    $('optSubs').checked = this.state.settings.subs;
    $('optVoices').checked = this.state.settings.voices;
    $('optMusic').checked = this.state.settings.music;
    $('optVolume').value = Math.round((this.state.settings.volume ?? 0.6) * 100);
    $('optSpeed').value = String(this.state.settings.speed || 1);
  },

  showModal(id) { document.getElementById(id).classList.remove('hidden'); },
  hideModal(id) { document.getElementById(id).classList.add('hidden'); },

  renderEpisodeList() {
    const list = document.getElementById('epList');
    list.innerHTML = '';
    this.state.episodes.forEach((ep, i) => {
      const card = document.createElement('div');
      card.className = 'ep-card' + (this.state.current === ep.id ? ' active' : '');
      const watched = this.state.watched.includes(ep.id);
      const auto = ep.auto || !ep.id.startsWith('ep');
      card.innerHTML = `
        <div class="ep-num">Folge ${i + 1}${auto ? ' · KI' : ''}</div>
        <div class="ep-name">${ep.title}${watched ? '<span class="badge watched">gesehen</span>' : ''}${auto ? '<span class="badge auto">generiert</span>' : ''}</div>
        <div class="ep-meta">${ep.scenes.length} Szenen</div>`;
      card.onclick = () => this.selectEpisode(ep.id);
      list.appendChild(card);
    });
  },

  selectEpisode(epId) {
    const ep = this.state.episodes.find(e => e.id === epId);
    if (!ep) return;
    this.currentEp = ep;
    this.state.current = epId;
    this.save();
    document.getElementById('epTitle').innerHTML = `<b>Folge:</b> ${ep.title}`;
    document.getElementById('epDesc').textContent = ep.desc;
    const badges = document.getElementById('epBadges');
    badges.innerHTML = '';
    for (const s of ep.scenes) {
      const span = document.createElement('span');
      span.textContent = (LOCATIONS[s.loc] ? LOCATIONS[s.loc].name : s.loc) + (s.time === 'night' ? ' 🌙' : s.time === 'evening' ? ' 🌆' : ' ☀️');
      badges.appendChild(span);
    }
    this.renderEpisodeList();
    document.getElementById('btnPlay').disabled = this.playing;
  },

  async startPlayback() {
    if (!this.currentEp || this.playing) return;
    this.player.cancelSpeech();
    await this.player.play(this.currentEp, this.charMap());
  },

  generateEpisode() {
    const epNum = this.state.epCounter;
    const enabledLocs = this.state.locations;
    const ep = this.story.generateEpisode(epNum, this.state.characters, enabledLocs, this.state.seriesState);
    ep.scenes = ep.scenes.filter(s => enabledLocs[s.loc] !== false);
    if (ep.newCharacters) {
      for (const nc of ep.newCharacters) {
        if (!this.state.characters.find(c => c.id === nc.id)) this.state.characters.push(nc);
      }
      delete ep.newCharacters;
    }
    if (!ep.scenes.length) ep.scenes = JSON.parse(JSON.stringify(SEASON_EPISODES[0].scenes.slice(0, 1)));
    this.state.episodes.push(ep);
    this.state.epCounter = epNum + 1;
    this.save();
    this.renderEpisodeList();
    this.selectEpisode(ep.id);
    document.getElementById('status').textContent = `Neue Folge ${epNum} generiert: „${ep.title}“ — jetzt abspielen!`;
  },

  renderCharModal() {
    const grid = document.getElementById('charGrid');
    grid.innerHTML = '';
    for (const ch of this.state.characters) {
      const card = document.createElement('div');
      card.className = 'char-card';
      card.innerHTML = `
        <div class="cc-head">
          <div class="char-avatar" style="background:${ch.color}">${ch.name.charAt(0)}</div>
          <input type="text" value="${ch.name.replace(/"/g, '&quot;')}" data-f="name">
        </div>
        <canvas class="char-canvas" width="250" height="120"></canvas>
        <div class="cc-field">Persönlichkeit (bestimmt Dialoge & Stimme)
          <input type="text" value="${(ch.personality || '').replace(/"/g, '&quot;')}" data-f="personality">
        </div>
        <div class="cc-field">Frisur
          <select data-f="hairStyle">
            ${['short','curly','fade','long','bob','bun','braid','messy','cap'].map(s => `<option value="${s}" ${ch.hairStyle === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="cc-field">Accessoire
          <select data-f="acc">
            <option value="" ${!ch.acc ? 'selected' : ''}>keins</option>
            ${['glasses','cap','headband'].map(s => `<option value="${s}" ${ch.acc === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="cc-field">Farben: Haut · Haar · Oberteil · Hose</div>
        <div class="row" style="gap:6px;margin:2px 0 8px">
          ${['skin','hair','top','bottom'].map(f => `<input type="color" value="${ch[f]}" data-f="${f}" style="width:44px;height:28px;border:none;background:none;cursor:pointer">`).join('')}
        </div>
        <div class="cc-field">KI-Stimme (neural)
          <select data-f="tts">
            ${EDGE_TTS.voices.map(([id, label]) => `<option value="${id}" ${ch.tts === id ? 'selected' : ''}>${label}</option>`).join('')}
          </select>
        </div>
        <div class="cc-field">Stimme — Tonlage <span class="cc-slider"><input type="range" min="0.5" max="1.8" step="0.05" value="${ch.voice.pitch}" data-f="pitch"><span>${ch.voice.pitch.toFixed(2)}</span></span></div>
        <div class="cc-field">Stimme — Tempo <span class="cc-slider"><input type="range" min="0.7" max="1.5" step="0.05" value="${ch.voice.rate}" data-f="rate"><span>${ch.voice.rate.toFixed(2)}</span></span></div>
        <div class="row" style="gap:6px">
          <button class="btn" data-act="test">🔊 Teststimme</button>
          ${ch.id !== 'deven' && ch.id !== 'narrator' ? '<button class="btn danger" data-act="del">🗑 Löschen</button>' : ''}
        </div>`;
      const bind = () => {
        card.querySelectorAll('[data-f]').forEach(inp => {
          inp.oninput = () => {
            const f = inp.dataset.f;
            if (f === 'pitch') ch.voice.pitch = parseFloat(inp.value);
            else if (f === 'rate') ch.voice.rate = parseFloat(inp.value);
            else ch[f] = inp.value;
            card.querySelector('.char-avatar').style.background = ch.color;
            card.querySelector('.char-avatar').textContent = ch.name.charAt(0);
            drawCharPreview(card.querySelector('canvas'), ch);
            this.save();
          };
        });
      };
      bind();
      card.querySelector('[data-act="test"]').onclick = async () => {
        const btn = card.querySelector('[data-act="test"]');
        btn.disabled = true; btn.textContent = '⏳ generiere …';
        const pitch = Math.round(clamp((ch.voice.pitch - 1) * 30, -25, 30));
        const rate = Math.round(clamp((ch.voice.rate - 1) * 100, -20, 40));
        const blob = await EDGE_TTS.synth.synthesize(`Hallo, ich bin ${ch.name}. ${ch.role}.`, ch.tts, pitch, rate);
        btn.disabled = false; btn.textContent = '🔊 Teststimme';
        if (blob) {
          const a = new Audio(URL.createObjectURL(blob));
          a.play().catch(() => {});
        } else if (ch.se) {
          const a = new Audio('https://api.streamelements.com/kappa/v2/speech?voice=' + encodeURIComponent(ch.se) + '&text=' + encodeURIComponent(`Hallo, ich bin ${ch.name}. ${ch.role}.`));
          a.playbackRate = clamp(ch.seR || ch.voice.rate, 0.6, 1.6);
          a.preservesPitch = false;
          a.mozPreservesPitch = false;
          a.webkitPreservesPitch = false;
          a.play().catch(() => {});
          TTS.load();
        } else {
          TTS.load();
          try { speechSynthesis.cancel(); } catch (e) {}
          const u = new SpeechSynthesisUtterance(`Hallo, ich bin ${ch.name}. ${ch.role}.`);
          if (TTS.deVoices.length) u.voice = TTS.deVoices[0];
          u.lang = 'de-DE';
          u.pitch = clamp(ch.voice.pitch, 0.1, 2);
          u.rate = clamp(ch.voice.rate, 0.5, 2);
          speechSynthesis.speak(u);
        }
      };
      const del = card.querySelector('[data-act="del"]');
      if (del) del.onclick = () => {
        if (!confirm(`${ch.name} wirklich löschen? Alte Folgen behalten die Figur als Daten.`)) return;
        this.state.characters = this.state.characters.filter(c => c.id !== ch.id);
        this.save(); this.renderCharModal();
      };
      grid.appendChild(card);
      drawCharPreview(card.querySelector('canvas'), ch);
    }
    document.getElementById('btnAddChar').onclick = () => {
      const n = this.state.characters.filter(c => c.id.startsWith('custom')).length + 1;
      this.state.characters.push({
        id: 'custom' + Date.now(), name: 'Neu ' + n, role: 'Mitschüler/in',
        personality: 'lustig, loyal', skin: '#e8b48a', hair: '#33261f', hairStyle: 'short',
        top: '#3b82c4', bottom: '#2b3350', acc: null,
        voice: { pitch: 1.05, rate: 1.05 }, tts: 'de-DE-KatjaNeural', color: '#74c0fc'
      });
      this.save(); this.renderCharModal();
    };
  },

  renderLocModal() {
    const list = document.getElementById('locList');
    list.innerHTML = '';
    for (const [key, meta] of Object.entries(LOCATIONS)) {
      const used = this.state.episodes.filter(e => e.scenes.some(s => s.loc === key)).length;
      const enabled = this.state.locations[key] !== false;
      const div = document.createElement('div');
      div.className = 'loc-item' + (used ? ' used' : '');
      div.innerHTML = `
        <div>
          <div class="loc-name">${meta.name} ${used ? `· in ${used} Folgen` : ''}</div>
          <div class="loc-desc">${meta.desc}</div>
        </div>
        <button class="btn">${enabled ? 'Aktiv ✓' : 'Deaktiviert'}</button>`;
      div.querySelector('button').onclick = () => {
        this.state.locations[key] = !enabled;
        this.save(); this.renderLocModal();
      };
      list.appendChild(div);
    }
  },

  renderSaveInfo() {
    const info = document.getElementById('saveInfo');
    info.innerHTML = `
      <b>Gespeichert:</b> ${this.state.episodes.length} Folgen (davon ${this.state.episodes.filter(e => e.auto || !e.id.startsWith('ep')).length} KI-generiert)<br>
      <b>Charaktere:</b> ${this.state.characters.length} · <b>Gesehene Folgen:</b> ${this.state.watched.length}<br>
      <b>Kontinuität:</b> Deven↔Mia ${this.state.seriesState.devenMia ?? 0}% · Deven↔Jonas ${this.state.seriesState.devenJonas ?? 0}% · Turnier-Status: ${this.state.seriesState.tournament || 'offen'}`;
  },

  exportJSON() {
    const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'zwischen-schule-liebe-gaming-serie.json';
    a.click();
    URL.revokeObjectURL(a.href);
  },

  importJSON(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const s = JSON.parse(reader.result);
        if (!s.episodes || !s.characters) throw new Error('ungültig');
        this.state = s;
        this.save();
        location.reload();
      } catch (err) {
        alert('Datei konnte nicht gelesen werden — ist es ein Export dieser App?');
      }
    };
    reader.readAsText(file);
  }
};

function drawCharPreview(canvas, ch) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0d0b14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const cx = canvas.width / 2, ground = canvas.height - 10;
  ctx.save();
  ctx.translate(cx, ground);
  ctx.scale(0.55, 0.55);
  const fake = {
    ch, x: 0, y: 0, pose: 'stand', dir: 1, emotion: 'happy', talking: false,
    gesture: null, gestureUntil: 0, moving: null, walkPhase: 1.2, enter: false
  };
  const tmpStage = { drawActor: Stage.prototype.drawActor, drawChair: Stage.prototype.drawChair,
    roundRect: Stage.prototype.roundRect, drawHair: Stage.prototype.drawHair,
    drawFace: Stage.prototype.drawFace, t: 1.3 };
  tmpStage.drawActor(ctx, fake);
  ctx.restore();
}

window.addEventListener('DOMContentLoaded', () => App.init());
