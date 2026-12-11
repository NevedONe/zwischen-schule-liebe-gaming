const W = 1280, H = 720, GROUND = 620;

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function rand(a, b) { return a + Math.random() * (b - a); }
function choice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

class MusicEngine {
  constructor() {
    this.ctx = null; this.timer = null; this.step = 0; this.nextTime = 0;
    this.moodKey = 'chill'; this.mood = MOODS.chill; this.volume = 0.6; this.enabled = true;
    this.noiseBuf = null;
  }
  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.14 * this.volume;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 0.4;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = 0.14 * v; }
  setMood(key) { this.moodKey = key; this.mood = MOODS[key] || MOODS.chill; }
  start() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (this.timer) return;
    this.step = 0; this.nextTime = ctx.currentTime + 0.08;
    this.timer = setInterval(() => this.schedule(), 40);
  }
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }
  pause() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); }
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
  schedule() {
    const ctx = this.ctx; if (!ctx) return;
    const spb = 60 / this.mood.bpm / 2;
    while (this.nextTime < ctx.currentTime + 0.2) {
      this.playStep(this.step, this.nextTime, spb);
      this.nextTime += spb; this.step++;
    }
  }
  freq(rootHz, semi) { return rootHz * Math.pow(2, semi / 12); }
  note(f, t, dur, type, gain, attack = 0.01) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  hat(t) {
    const ctx = this.ctx;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 6000;
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t); s.stop(t + 0.08);
  }
  playStep(step, t, spb) {
    const m = this.mood, bar = Math.floor(step / 8) % m.chords.length;
    const chord = m.chords[bar], inBar = step % 8;
    if (inBar === 0) {
      for (const semi of chord) this.note(this.freq(m.root, semi + 12), t, spb * 7.5, m.padWave, m.padGain, 0.4);
    }
    const arpSemi = chord[(step + Math.floor(step / 8)) % chord.length] + (Math.floor(step / 8) % 2 ? 12 : 12);
    this.note(this.freq(m.root, arpSemi + 12), t, spb * 0.9, m.arpWave, m.arpGain);
    if (step % 4 === 0) this.note(this.freq(m.root, chord[0] - 12), t, spb * 3.4, m.bassWave, m.bassGain, 0.02);
    if (step % 8 === 6 && m.bass2) this.note(this.freq(m.root, chord[2] - 12), t, spb * 1.5, m.bassWave, m.bassGain, 0.02);
    if (m.hat && step % 2 === 1) this.hat(t);
  }
}
const MOODS = {
  school:  { bpm: 96,  root: 261.63, chords: [[0,4,7],[-5,-1,2],[-7,-3,0],[-5,-1,2]], arpWave:'square',  padWave:'triangle', bassWave:'triangle', arpGain:0.045, padGain:0.035, bassGain:0.08, hat:false, bass2:true },
  chill:   { bpm: 84,  root: 220.0,  chords: [[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],     arpWave:'sine',    padWave:'sine',     bassWave:'sine',     arpGain:0.05,  padGain:0.04,  bassGain:0.08, hat:false, bass2:false },
  gaming:  { bpm: 128, root: 164.81, chords: [[0,3,7],[-4,0,3],[-2,2,5],[3,7,10]],     arpWave:'sawtooth',padWave:'square',   bassWave:'sawtooth', arpGain:0.04,  padGain:0.03,  bassGain:0.09, hat:true,  bass2:true },
  tense:   { bpm: 100, root: 146.83, chords: [[0,3,7],[0,3,8],[-2,1,5],[-4,0,3]],      arpWave:'triangle',padWave:'sine',     bassWave:'triangle', arpGain:0.035, padGain:0.04,  bassGain:0.09, hat:false, bass2:false },
  romance: { bpm: 72,  root: 174.61, chords: [[0,4,7],[-5,-1,2],[-4,0,4],[-7,-3,0]],   arpWave:'triangle',padWave:'sine',     bassWave:'sine',     arpGain:0.05,  padGain:0.045, bassGain:0.07, hat:false, bass2:false },
  funny:   { bpm: 110, root: 196.0,  chords: [[0,4,7],[-5,-1,2],[-7,-3,0],[-5,-1,2]],  arpWave:'square',  padWave:'triangle', bassWave:'triangle', arpGain:0.045, padGain:0.03,  bassGain:0.08, hat:true,  bass2:true },
  sad:     { bpm: 66,  root: 220.0,  chords: [[0,3,7],[-4,0,3],[-7,-3,0],[-5,-1,2]],   arpWave:'sine',    padWave:'sine',     bassWave:'sine',     arpGain:0.045, padGain:0.045, bassGain:0.07, hat:false, bass2:false },
  epic:    { bpm: 104, root: 164.81, chords: [[0,3,7],[-4,0,3],[-2,2,5],[5,9,12]],     arpWave:'sawtooth',padWave:'sawtooth', bassWave:'sawtooth', arpGain:0.05,  padGain:0.035, bassGain:0.1,  hat:true,  bass2:true }
};

const TTS = {
  voices: [], deVoices: [], ready: false,
  load() {
    const update = () => {
      this.voices = speechSynthesis.getVoices();
      this.deVoices = this.voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('de'));
      const rank = v => /natural/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : /microsoft/i.test(v.name) ? 2 : 3;
      this.deVoices.sort((a, b) => rank(a) - rank(b));
      this.ready = true;
    };
    update();
    speechSynthesis.onvoiceschanged = update;
  }
};
TTS.load();

const EDGE_TTS = {
  voices: [
    ['de-DE-KatjaNeural', 'Katja — weiblich, warm'],
    ['de-DE-AmalaNeural', 'Amala — weiblich, sanft'],
    ['de-DE-ElkeNeural', 'Elke — weiblich, ruhig'],
    ['de-DE-KlarissaNeural', 'Klarissa — weiblich, hell'],
    ['de-AT-LenaNeural', 'Lena (AT) — weiblich'],
    ['de-CH-LeniNeural', 'Leni (CH) — weiblich'],
    ['de-DE-ConradNeural', 'Conrad — männlich, jung'],
    ['de-DE-KillianNeural', 'Killian — männlich, freundlich'],
    ['de-DE-ChristophNeural', 'Christoph — männlich, reif'],
    ['de-AT-JonasNeural', 'Jonas (AT) — männlich, locker'],
    ['de-CH-JanNeural', 'Jan (CH) — männlich']
  ],
  cache: new Map(),
  enabled: true
};
function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
async function gecToken() {
  const WIN_EPOCH = 11644473600;
  let s = Math.floor(Date.now() / 1000) + WIN_EPOCH;
  s = s - (s % 300);
  const ticks = s * 10000000;
  const data = new TextEncoder().encode(String(ticks) + '6A5AA1D4EAFF4E9FB37E23D68491D6F4');
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}
EDGE_TTS.synth = null;
class EdgeSynth {
  async synthesize(text, voice, pitchPct, ratePct) {
    if (!EDGE_TTS.enabled || typeof WebSocket === 'undefined' || !window.isSecureContext) return null;
    const key = [voice, pitchPct, ratePct, text].join('|');
    if (EDGE_TTS.cache.has(key)) return EDGE_TTS.cache.get(key);
    try {
      const token = await gecToken();
      const ws = new WebSocket('wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EAFF4E9FB37E23D68491D6F4&Sec-MS-GEC=' + token + '&Sec-MS-GEC-Version=1-130.0.2849.68');
      const chunks = [];
      const result = await new Promise((res) => {
        const to = setTimeout(() => { try { ws.close(); } catch (e) {} res(null); }, 12000);
        ws.binaryType = 'arraybuffer';
        let opened = false;
        ws.onopen = () => {
          opened = true;
          const ts = new Date().toISOString();
          ws.send('X-Timestamp:' + ts + '\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}');
          const reqId = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
          const ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='de-DE'><voice name='" + voice + "'><prosody pitch='" + (pitchPct >= 0 ? '+' : '') + pitchPct + "%' rate='" + (ratePct >= 0 ? '+' : '') + ratePct + "%'>" + escapeXml(text) + '</prosody></voice></speak>';
          ws.send('X-RequestId:' + reqId + '\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:' + ts + 'Z\r\nPath:ssml\r\n\r\n' + ssml);
        };
        ws.onmessage = (ev) => {
          if (ev.data instanceof ArrayBuffer) {
            const dv = new DataView(ev.data);
            const headerLen = dv.getUint16(0);
            if (ev.data.byteLength > 2 + headerLen) chunks.push(new Uint8Array(ev.data, 2 + headerLen));
          } else if (String(ev.data).includes('Path:turn.end')) {
            clearTimeout(to);
            try { ws.close(); } catch (e) {}
            res(chunks.length ? new Blob(chunks, { type: 'audio/mpeg' }) : null);
          }
        };
        ws.onerror = () => { clearTimeout(to); res(null); };
        ws.onclose = () => { clearTimeout(to); if (!opened) res(null); };
      });
      if (result) EDGE_TTS.cache.set(key, result);
      return result;
    } catch (e) {
      return null;
    }
  }
}
EDGE_TTS.synth = new EdgeSynth();


class Stage {
  constructor(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.actors = new Map();
    this.cam = { x: W/2, y: H/2, zoom: 1 };
    this.camT = { x: W/2, y: H/2, zoom: 1 };
    this.camDur = 1;
    this.locKey = null; this.time = 'day'; this.t = 0;
    this.shake = 0; this.flashA = 0; this.fadeA = 1;
    this.particles = [];
    this.last = performance.now();
    requestAnimationFrame(() => this.loop());
  }
  setScene(locKey, time) {
    this.locKey = locKey; this.time = time;
    this.actors.clear(); this.particles = [];
    this.cam = { x: W/2, y: H/2, zoom: 1 };
    this.camT = { x: W/2, y: H/2, zoom: 1 };
  }
  addActor(ch, o = {}) {
    this.actors.set(ch.id, {
      ch, x: o.x ?? W/2, y: o.y ?? GROUND, pose: o.pose || 'stand',
      dir: o.dir || 1, emotion: 'neutral', talking: false, gesture: null, gestureUntil: 0,
      moving: null, walkPhase: 0, enter: !!o.enter
    });
  }
  get(id) { return this.actors.get(id); }
  async walkTo(id, targetX) {
    const a = this.actors.get(id); if (!a) return;
    a.moving = targetX;
    a.pose = 'stand';
    if (a.enter) { a.x = a.x < W/2 ? -70 : W + 70; }
    a.enter = false;
    await new Promise(res => {
      const iv = setInterval(() => {
        if (!this.actors.get(id) || a.moving === null) { clearInterval(iv); res(); }
      }, 60);
    });
  }
  setCam(o = {}) { this.camT = { x: o.x ?? W/2, y: o.y ?? H/2, zoom: o.zoom ?? 1 }; }
  fx(kind, ms = 400) {
    if (kind === 'shake') this.shake = 14;
    if (kind === 'flash') this.flashA = 0.8;
    if (kind === 'hearts') for (let i = 0; i < 7; i++) this.particles.push({ kind:'heart', x: rand(W*0.35, W*0.65), y: rand(300, 480), vy: rand(-40,-70), life: rand(1.6,2.6), t:0, s: rand(0.7,1.3) });
    if (kind === 'zzz') for (let i = 0; i < 3; i++) this.particles.push({ kind:'zzz', x: rand(W*0.45, W*0.55), y: 420, vy:-22, life: 3, t: -i*0.7, s:1 });
    if (kind === 'wind') for (let i = 0; i < 10; i++) this.particles.push({ kind:'leaf', x: rand(0,W), y: rand(100,500), vx: rand(60,140), vy: rand(10,40), life: rand(1.5,3), t:0, s: rand(0.7,1.4) });
    if (kind === 'laugh') for (let i = 0; i < 4; i++) this.particles.push({ kind:'ha', x: rand(W*0.2, W*0.8), y: rand(250,450), vy:-45, life:1.4, t:0, s: rand(0.8,1.2) });
  }
  setFade(v) { this.fadeA = v; }
  loop() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now; this.t += dt;
    this.update(dt); this.draw();
    requestAnimationFrame(() => this.loop());
  }
  update(dt) {
    for (const a of this.actors.values()) {
      if (a.moving !== null) {
        const dx = a.moving - a.x, speed = 150;
        if (Math.abs(dx) < 4) { a.x = a.moving; a.moving = null; }
        else { a.x += Math.sign(dx) * speed * dt; a.dir = Math.sign(dx) || a.dir; a.walkPhase += dt * 9; }
      } else { a.walkPhase += dt * 1.4; }
      if (a.gestureUntil && this.t > a.gestureUntil) a.gesture = null;
    }
    const k = 1 - Math.pow(0.001, dt / (this.camDur || 1));
    this.cam.x += (this.camT.x - this.cam.x) * k * 3;
    this.cam.y += (this.camT.y - this.cam.y) * k * 3;
    this.cam.zoom += (this.camT.zoom - this.cam.zoom) * k * 3;
    this.shake = Math.max(0, this.shake - dt * 40);
    this.flashA = Math.max(0, this.flashA - dt * 2.2);
    this.fadeA = clamp(this.fadeA, 0, 1);
    for (const p of this.particles) {
      p.t += dt;
      p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
    }
    this.particles = this.particles.filter(p => p.t < p.life);
  }
  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    const shx = this.shake ? rand(-this.shake, this.shake) : 0;
    const shy = this.shake ? rand(-this.shake, this.shake) : 0;
    ctx.translate(W/2 + shx, H/2 + shy);
    ctx.scale(this.cam.zoom, this.cam.zoom);
    ctx.translate(-this.cam.x, -this.cam.y);
    const loc = SCENE_DRAW[this.locKey] || SCENE_DRAW.classroom;
    loc.back(ctx, this.time, this.t);
    const list = [...this.actors.values()].sort((a, b) => a.y - b.y);
    for (const a of list) this.drawActor(ctx, a);
    if (loc.front) loc.front(ctx, this.time, this.t);
    for (const p of this.particles) this.drawParticle(ctx, p);
    ctx.restore();
    if (this.time === 'evening') { ctx.fillStyle = 'rgba(255,110,40,0.09)'; ctx.fillRect(0,0,W,H); }
    if (this.time === 'night') { ctx.fillStyle = 'rgba(8,8,40,0.34)'; ctx.fillRect(0,0,W,H); }
    if (this.flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${this.flashA})`; ctx.fillRect(0,0,W,H); }
    if (this.fadeA > 0) { ctx.fillStyle = `rgba(0,0,0,${this.fadeA})`; ctx.fillRect(0,0,W,H); }
  }
  drawParticle(ctx, p) {
    ctx.save(); ctx.globalAlpha = clamp(1 - p.t / p.life, 0, 1);
    if (p.kind === 'heart') {
      ctx.translate(p.x, p.y); ctx.scale(p.s, p.s); ctx.fillStyle = '#ff4d7d';
      ctx.beginPath();
      ctx.moveTo(0, 6); ctx.bezierCurveTo(-10, -4, -6, -14, 0, -6);
      ctx.bezierCurveTo(6, -14, 10, -4, 0, 6); ctx.fill();
    } else if (p.kind === 'zzz') {
      ctx.fillStyle = '#b58cff'; ctx.font = `bold ${28 * p.s}px Segoe UI`;
      ctx.fillText('z', p.x + p.t * 12, p.y - p.t * 8);
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = '#7fb069'; ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.t * 4);
      ctx.fillRect(-4, -2, 9, 4); ctx.restore();
    } else if (p.kind === 'ha') {
      ctx.fillStyle = '#ffd43b'; ctx.font = `bold ${26 * p.s}px Segoe UI`;
      ctx.fillText('HA!', p.x, p.y);
    }
    ctx.restore();
  }
  drawActor(ctx, a) {
    const ch = a.ch, t = this.t;
    const sitting = a.pose === 'sit';
    const bob = a.moving !== null ? 0 : Math.sin(t * 2 + a.x) * 2;
    const dir = a.dir;
    ctx.save();
    ctx.translate(a.x, a.y);
    if (sitting && a.chair !== false) this.drawChair(ctx, ch, dir);
    ctx.translate(0, sitting ? 0 : bob);
    ctx.scale(dir, 1);
    const hipY = sitting ? -52 : -96;
    const swing = a.moving !== null ? Math.sin(a.walkPhase) : 0;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ch.bottom; ctx.lineWidth = 11;
    if (sitting) {
      ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(26, hipY + 6); ctx.lineTo(26, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(16, hipY + 2); ctx.lineTo(14, 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-4, hipY); ctx.lineTo(-4 + swing * 16, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, hipY); ctx.lineTo(4 - swing * 16, 0); ctx.stroke();
    }
    ctx.fillStyle = '#2a2a30';
    if (sitting) { ctx.fillRect(22, -6, 18, 8); ctx.fillRect(10, -4, 18, 7); }
    else { ctx.fillRect(-12 + swing * 16, -8, 20, 8); ctx.fillRect(-4 - swing * 16, -8, 20, 8); }
    ctx.fillStyle = ch.top;
    this.roundRect(ctx, -22, hipY - 74, 44, 76, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    this.roundRect(ctx, -22, hipY - 74, 44, 20, 10); ctx.fill();
    const shoulderY = hipY - 62;
    ctx.strokeStyle = ch.top; ctx.lineWidth = 9;
    const gest = a.gesture;
    if (gest === 'point') {
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(38, shoulderY + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(-14, hipY - 8); ctx.stroke();
    } else if (gest === 'shrug') {
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(30, shoulderY - 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(-30, shoulderY - 18); ctx.stroke();
    } else if (gest === 'jump') {
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(26, shoulderY - 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(-26, shoulderY - 30); ctx.stroke();
    } else if (a.talking && Math.sin(t * 3) > 0) {
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(24 + Math.sin(t * 6) * 6, shoulderY - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(-14, hipY - 8 + swing * 10); ctx.stroke();
    } else {
      const armSw = a.moving !== null ? -swing * 14 : Math.sin(t * 1.5 + a.x) * 3;
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(10 + armSw, hipY - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, shoulderY); ctx.lineTo(-10 - armSw, hipY - 6); ctx.stroke();
    }
    ctx.fillStyle = ch.skin;
    ctx.beginPath(); ctx.arc(10, hipY - 6, 5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, hipY - 6, 5, 0, 7); ctx.fill();
    const headY = hipY - 74 - 24;
    ctx.fillStyle = ch.skin;
    ctx.beginPath(); ctx.arc(0, headY, 24, 0, 7); ctx.fill();
    this.drawHair(ctx, ch, headY, sitting, t);
    this.drawFace(ctx, a, headY, t);
    ctx.restore();
  }
  drawChair(ctx, ch, dir) {
    ctx.save();
    ctx.fillStyle = '#3a3548';
    this.roundRect(ctx, -18, -60, 36, 70, 6); ctx.fill();
    ctx.fillStyle = ch.top === '#2f9e44' ? '#1f7a33' : '#4a4458';
    this.roundRect(ctx, -24, -58, 48, 12, 5); ctx.fill();
    this.roundRect(ctx, -20, -120, 40, 14, 5); ctx.fill();
    ctx.restore();
  }
  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  drawHair(ctx, ch, headY, sitting, t) {
    ctx.fillStyle = ch.hair;
    const s = ch.hairStyle;
    ctx.beginPath();
    if (s === 'curly') {
      for (const [dx, dy, r] of [[-16,-10,12],[0,-16,14],[16,-10,12],[-8,-2,10],[8,-2,10]]) {
        ctx.moveTo(0 + dx + r, headY + dy); ctx.arc(dx, headY + dy, r, 0, 7);
      }
    } else if (s === 'fade') {
      ctx.arc(0, headY - 4, 24.5, Math.PI, 0);
      ctx.rect(-24.5, headY - 4, 49, 7);
    } else if (s === 'long') {
      ctx.arc(0, headY - 4, 25, Math.PI, 0);
      ctx.rect(-25, headY - 4, 50, 52);
    } else if (s === 'bob') {
      ctx.arc(0, headY - 4, 25, Math.PI * 0.95, Math.PI * 0.05, true);
      ctx.rect(-25, headY - 6, 50, 30);
    } else if (s === 'bun') {
      ctx.arc(0, headY - 4, 24.5, Math.PI, 0);
      ctx.arc(0, headY - 30, 11, 0, 7);
    } else if (s === 'braid') {
      ctx.arc(0, headY - 4, 24.5, Math.PI, 0);
      ctx.rect(-25, headY - 8, 50, 12);
      ctx.arc(24, headY + 12, 7, 0, 7); ctx.arc(24, headY + 26, 6, 0, 7);
    } else if (s === 'messy') {
      for (const [dx, dy, r] of [[-14,-10,10],[2,-16,11],[15,-8,9],[-2,-4,9]]) {
        ctx.moveTo(dx + r, headY + dy); ctx.arc(dx, headY + dy, r, 0, 7);
      }
    } else {
      ctx.arc(0, headY - 4, 24.5, Math.PI, 0);
      ctx.rect(-24.5, headY - 6, 49, 9);
    }
    ctx.fill();
    if (ch.acc === 'cap') {
      ctx.fillStyle = '#c92a3e';
      ctx.beginPath(); ctx.arc(0, headY - 8, 25, Math.PI, 0); ctx.fill();
      ctx.fillRect(0, headY - 12, 34, 7);
    } else if (ch.acc === 'headband') {
      ctx.fillStyle = '#f06595'; ctx.fillRect(-24, headY - 12, 48, 6);
    }
  }
  drawFace(ctx, a, headY, t) {
    const e = a.emotion, talk = a.talking;
    const ex = 9, blink = (Math.sin(t * 0.7) > 0.985) ? 0.15 : 1;
    ctx.strokeStyle = '#2b2320'; ctx.fillStyle = '#2b2320'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const eye = (x) => {
      if (e === 'laugh' || e === 'happy' && false) { return; }
      ctx.beginPath();
      if (e === 'laugh') { ctx.arc(x, headY - 4, 5, Math.PI, 0); ctx.stroke(); return; }
      if (e === 'love') {
        ctx.fillStyle = '#ff4d7d';
        ctx.beginPath(); ctx.moveTo(x, headY - 2);
        ctx.bezierCurveTo(x - 6, headY - 9, x - 2, headY - 13, x, headY - 8);
        ctx.bezierCurveTo(x + 2, headY - 13, x + 6, headY - 9, x, headY - 2);
        ctx.fill(); ctx.fillStyle = '#2b2320'; return;
      }
      if (e === 'surprised' || e === 'scared') {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, headY - 4, 6.5, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b2320'; ctx.beginPath(); ctx.arc(x, headY - 3, 2.6, 0, 7); ctx.fill(); return;
      }
      const open = (e === 'smug' ? 0.4 : 1) * blink;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, headY - 4, 4.5, 5 * open, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2b2320'; ctx.beginPath();
      ctx.arc(x + (e === 'think' ? 2 : 0), headY - 4 + (e === 'sad' ? 1.5 : 0), 2.4, 0, 7); ctx.fill();
    };
    eye(-ex); eye(ex);
    ctx.lineWidth = 3;
    const brow = (x, tilt) => {
      ctx.beginPath();
      ctx.moveTo(x - 5, headY - 13 + tilt);
      ctx.lineTo(x + 5, headY - 13 - tilt);
      ctx.stroke();
    };
    if (e === 'angry') { brow(-ex, 4); brow(ex, -4); }
    else if (e === 'sad' || e === 'scared') { brow(-ex, -4); brow(ex, 4); }
    else if (e !== 'laugh') { brow(-ex, -1); brow(ex, 1); }
    const my = headY + 10;
    ctx.lineWidth = 3.4;
    if (talk) {
      const open = 3 + Math.abs(Math.sin(t * 13)) * 7;
      ctx.fillStyle = '#7c2f38';
      ctx.beginPath(); ctx.ellipse(0, my, 6 + open * 0.4, open, 0, 0, 7); ctx.fill();
    } else if (e === 'laugh') {
      ctx.fillStyle = '#7c2f38';
      ctx.beginPath(); ctx.ellipse(0, my + 2, 9, 7, 0, 0, 7); ctx.fill();
    } else if (e === 'happy' || e === 'love' || e === 'excited') {
      ctx.beginPath(); ctx.arc(0, my - 3, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (e === 'sad') {
      ctx.beginPath(); ctx.arc(0, my + 8, 8, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    } else if (e === 'surprised') {
      ctx.fillStyle = '#7c2f38';
      ctx.beginPath(); ctx.ellipse(0, my, 5, 6, 0, 0, 7); ctx.fill();
    } else if (e === 'smug') {
      ctx.beginPath(); ctx.moveTo(-7, my + 2); ctx.quadraticCurveTo(0, my - 3, 8, my + 1); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-6, my); ctx.lineTo(6, my); ctx.stroke();
    }
    if (e === 'scared') {
      ctx.fillStyle = '#9ad0ff';
      ctx.beginPath(); ctx.ellipse(ex + 12, headY - 8, 3, 5, 0, 0, 7); ctx.fill();
    }
    if (e === 'angry') {
      ctx.strokeStyle = '#e5324b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-16, headY - 18); ctx.lineTo(-6, headY - 15); ctx.stroke();
    }
  }
}

const SCENE_DRAW = {
  classroom: {
    back(ctx, time, t) {
      const sky = time === 'day' ? '#9ed0f5' : time === 'evening' ? '#e8814f' : '#1a1f3d';
      ctx.fillStyle = '#5f7085'; ctx.fillRect(0, 0, W, 400);
      ctx.fillStyle = '#4d5c6e'; ctx.fillRect(0, 0, W, 40);
      for (const wx of [70, 1010]) {
        ctx.fillStyle = '#3c4756'; ctx.fillRect(wx - 12, 90, 244, 200);
        ctx.fillStyle = sky; ctx.fillRect(wx, 100, 220, 180);
        ctx.fillStyle = '#3c4756'; ctx.fillRect(wx + 104, 100, 12, 180); ctx.fillRect(wx, 184, 220, 8);
      }
      ctx.fillStyle = '#2e5e46'; ctx.fillRect(320, 130, 420, 210);
      ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 10; ctx.strokeRect(320, 130, 420, 210);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(350, 180); ctx.quadraticCurveTo(450, 150, 540, 190);
      ctx.quadraticCurveTo(620, 220, 700, 175); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(360, 260); ctx.lineTo(560, 250); ctx.moveTo(360, 285); ctx.lineTo(500, 283); ctx.stroke();
      ctx.fillStyle = '#6d5638'; ctx.fillRect(320, 340, 420, 12);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Segoe UI'; ctx.fillText('7b', 950, 90);
      ctx.fillStyle = '#e8e3d5'; ctx.beginPath(); ctx.arc(640, 70, 26, 0, 7); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
      const a = t * 0.4;
      ctx.beginPath(); ctx.moveTo(640, 70); ctx.lineTo(640 + Math.cos(a) * 16, 70 + Math.sin(a) * 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(640, 70); ctx.lineTo(640 + Math.cos(a / 12) * 10, 70 + Math.sin(a / 12) * 10); ctx.stroke();
      ctx.fillStyle = '#8a6a4f'; ctx.fillRect(0, 400, W, 320);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 400, W, 14);
    },
    front(ctx, time, t) {
      for (let i = 0; i < 4; i++) {
        const x = 210 + i * 240;
        ctx.fillStyle = '#a3763f'; ctx.fillRect(x, 545, 190, 20);
        ctx.fillStyle = '#8a5f2e'; ctx.fillRect(x + 6, 565, 178, 55);
        ctx.fillStyle = '#6f4c22'; ctx.fillRect(x + 14, 565, 8, 55); ctx.fillRect(x + 168, 565, 8, 55);
      }
    }
  },
  schoolyard: {
    back(ctx, time, t) {
      const g = ctx.createLinearGradient(0, 0, 0, 430);
      if (time === 'day') { g.addColorStop(0, '#7ec3f0'); g.addColorStop(1, '#cfe9fb'); }
      else if (time === 'evening') { g.addColorStop(0, '#4b3a6b'); g.addColorStop(1, '#e8814f'); }
      else { g.addColorStop(0, '#0d1030'); g.addColorStop(1, '#2a2f55'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 430);
      ctx.fillStyle = time === 'day' ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.25)';
      for (const [cx, cy, s] of [[200, 90, 1], [520, 60, 0.7], [980, 110, 1.2]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 26 * s, 0, 7); ctx.arc(cx + 30 * s, cy - 8 * s, 20 * s, 0, 7);
        ctx.arc(cx - 30 * s, cy - 4 * s, 18 * s, 0, 7); ctx.fill();
      }
      ctx.fillStyle = time === 'day' ? '#b0713f' : '#4a3550';
      ctx.fillRect(60, 220, 420, 180); ctx.fillRect(940, 240, 300, 160);
      ctx.fillStyle = time === 'day' ? '#7d5228' : '#38283f';
      for (let i = 0; i < 5; i++) { ctx.fillRect(80 + i * 80, 240, 44, 40); ctx.fillRect(80 + i * 80, 300, 44, 40); }
      ctx.fillStyle = '#5e6a75';
      for (let i = 0; i < 9; i++) ctx.fillRect(80 + i * 130, 400, 8, 60);
      ctx.fillRect(60, 396, 1160, 8);
      ctx.fillStyle = '#565a63'; ctx.fillRect(0, 430, W, 290);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(0, 560, W, 5);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(400, 560, 90, 0, 7); ctx.stroke();
      ctx.fillStyle = '#4c505a'; ctx.fillRect(1120, 320, 14, 180);
      ctx.strokeStyle = '#4c505a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(1127, 330); ctx.lineTo(1040, 330); ctx.stroke();
      ctx.fillStyle = '#e5324b'; ctx.fillRect(1024, 330, 18, 26);
    },
    front(ctx) {
      ctx.fillStyle = '#3e7c4f';
      ctx.beginPath(); ctx.arc(90, 520, 55, 0, 7); ctx.arc(40, 545, 42, 0, 7); ctx.fill();
      ctx.fillStyle = '#2e5e3c';
      ctx.beginPath(); ctx.arc(120, 540, 34, 0, 7); ctx.fill();
    }
  },
  home: {
    back(ctx, time, t) {
      ctx.fillStyle = '#463f56'; ctx.fillRect(0, 0, W, 430);
      ctx.fillStyle = '#5a5170'; ctx.fillRect(0, 0, W, 26);
      ctx.fillStyle = '#6b4f3a'; ctx.fillRect(0, 430, W, 290);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, 430, W, 12);
      const night = time === 'night';
      ctx.fillStyle = '#332e40'; ctx.fillRect(900, 80, 260, 250);
      ctx.fillStyle = night ? '#131638' : '#e8a25f';
      ctx.fillRect(914, 94, 232, 222);
      ctx.strokeStyle = '#332e40'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(1030, 94); ctx.lineTo(1030, 316); ctx.stroke();
      if (night) { ctx.fillStyle = '#f5e9a8'; ctx.beginPath(); ctx.arc(960, 140, 16, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#241f30'; ctx.fillRect(320, 90, 380, 220);
      const glow = 0.5 + Math.sin(t * 3) * 0.2;
      ctx.fillStyle = `rgba(120,90,220,${glow})`; ctx.fillRect(336, 106, 348, 188);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Segoe UI';
      ctx.fillText('FORTNITE', 410, 210);
      ctx.fillStyle = '#241f30'; ctx.fillRect(490, 310, 40, 20);
      ctx.fillStyle = '#5a5170'; ctx.fillRect(120, 320, 90, 110);
      ctx.fillStyle = '#ffd88f'; ctx.beginPath();
      ctx.arc(165, 320 + (night ? 0 : 20), 26, Math.PI, 0); ctx.fill();
    },
    front(ctx, time, t) {
      ctx.fillStyle = '#6b426b'; ctx.fillRect(140, 470, 440, 90);
      ctx.fillStyle = '#593659'; ctx.fillRect(140, 470, 440, 26);
      ctx.fillStyle = '#4d2f4d'; ctx.fillRect(120, 500, 30, 90); ctx.fillRect(570, 500, 30, 90);
      ctx.fillStyle = '#3f2b3f'; ctx.fillRect(140, 555, 440, 40);
      ctx.fillStyle = '#4a7c59';
      ctx.beginPath(); ctx.arc(760, 480, 34, 0, 7); ctx.arc(735, 500, 26, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5f3f'; ctx.fillRect(748, 520, 26, 60);
    }
  },
  gaming: {
    back(ctx, time, t) {
      ctx.fillStyle = '#100e1a'; ctx.fillRect(0, 0, W, 430);
      ctx.fillStyle = '#171426'; ctx.fillRect(0, 430, W, 290);
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = `hsl(${(i * 40 + t * 60) % 360},80%,55%)`;
        ctx.fillRect(30 + i * 48, 24, 34, 6);
      }
      ctx.fillStyle = 'rgba(139,92,246,0.08)'; ctx.fillRect(0, 0, W, 430);
      ctx.fillStyle = '#221c33';
      ctx.fillRect(90, 120, 150, 200); ctx.fillRect(1040, 140, 160, 180);
      ctx.fillStyle = '#e5324b'; ctx.font = 'bold 26px Segoe UI';
      ctx.fillText('GG', 130, 180); ctx.fillText('WP', 1090, 200);
      ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 3;
      ctx.strokeRect(90, 120, 150, 200); ctx.strokeRect(1040, 140, 160, 180);
      const glow = 0.75 + Math.sin(t * 5) * 0.25;
      ctx.fillStyle = '#0d0b16'; ctx.fillRect(430, 140, 170, 120); ctx.fillRect(680, 140, 170, 120);
      ctx.fillStyle = `rgba(90,200,250,${glow * 0.9})`; ctx.fillRect(440, 150, 150, 100);
      ctx.fillStyle = `rgba(250,120,180,${glow * 0.9})`; ctx.fillRect(690, 150, 150, 100);
    },
    front(ctx, time, t) {
      const glow = 0.7 + Math.sin(t * 4) * 0.3;
      ctx.fillStyle = '#241f33'; ctx.fillRect(370, 470, 540, 26);
      ctx.fillStyle = '#1b1727'; ctx.fillRect(384, 496, 512, 90);
      ctx.fillStyle = '#141020'; ctx.fillRect(392, 500, 496, 82);
      ctx.fillStyle = '#241f33'; ctx.fillRect(388, 560, 20, 120); ctx.fillRect(872, 560, 20, 120);
      ctx.fillStyle = `rgba(139,92,246,${glow})`; ctx.fillRect(370, 468, 540, 4);
      ctx.fillStyle = '#2b2440'; ctx.fillRect(960, 500, 120, 40);
      ctx.fillStyle = `rgba(229,50,75,${glow})`; ctx.fillRect(965, 505, 110, 6);
    }
  },
  city: {
    back(ctx, time, t) {
      const g = ctx.createLinearGradient(0, 0, 0, 520);
      if (time === 'day') { g.addColorStop(0, '#8ec9ee'); g.addColorStop(1, '#e8d9b8'); }
      else if (time === 'evening') { g.addColorStop(0, '#3b2a5e'); g.addColorStop(0.7, '#c4584e'); g.addColorStop(1, '#e8a25f'); }
      else { g.addColorStop(0, '#0c0f2a'); g.addColorStop(1, '#33305e'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
      const bcol = time === 'night' ? '#171a33' : time === 'evening' ? '#4a3050' : '#8a93a3';
      ctx.fillStyle = bcol;
      for (const [bx, bw, bh] of [[40, 150, 300], [230, 120, 220], [400, 170, 340], [620, 140, 260], [810, 180, 320], [1030, 160, 240]]) {
        ctx.fillRect(bx, 520 - bh, bw, bh);
      }
      if (time !== 'day') {
        ctx.fillStyle = '#ffe08a';
        for (const [bx, bw, bh] of [[40, 150, 300], [230, 120, 220], [400, 170, 340], [620, 140, 260], [810, 180, 320], [1030, 160, 240]]) {
          for (let r = 0; r < Math.floor(bh / 50); r++)
            for (let c = 0; c < Math.floor(bw / 45); c++)
              if ((r * 7 + c * 3 + bx) % 4 < 2) ctx.fillRect(bx + 12 + c * 45, 520 - bh + 16 + r * 50, 20, 24);
        }
      }
      ctx.fillStyle = '#42454e'; ctx.fillRect(0, 520, W, 200);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      for (let i = 0; i < 6; i++) ctx.fillRect(30 + i * 220, 640, 90, 8);
      ctx.fillStyle = '#3a3d45'; ctx.fillRect(980, 380, 12, 150);
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(986, 372, 14, 0, 7); ctx.fill();
      ctx.fillStyle = '#e5486b'; ctx.fillRect(760, 440, 150, 56);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Segoe UI'; ctx.fillText('EIS & CO', 778, 476);
    },
    front(ctx) {
      ctx.fillStyle = '#2f323a'; ctx.fillRect(0, 700, W, 20);
    }
  },
  park: {
    back(ctx, time, t) {
      const g = ctx.createLinearGradient(0, 0, 0, 440);
      if (time === 'day') { g.addColorStop(0, '#7ec3f0'); g.addColorStop(1, '#d8f0c8'); }
      else if (time === 'evening') { g.addColorStop(0, '#4b3a6b'); g.addColorStop(1, '#e8a25f'); }
      else { g.addColorStop(0, '#0d1030'); g.addColorStop(1, '#28402e'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 440);
      ctx.fillStyle = '#6fae62'; ctx.fillRect(0, 440, W, 280);
      ctx.fillStyle = '#7fbf70';
      ctx.beginPath(); ctx.ellipse(300, 500, 320, 46, 0, 0, 7); ctx.fill();
      const tree = (x, y, s, leaf) => {
        ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x - 10 * s, y - 70 * s, 20 * s, 70 * s);
        ctx.fillStyle = leaf;
        ctx.beginPath(); ctx.arc(x, y - 100 * s, 46 * s, 0, 7);
        ctx.arc(x - 36 * s, y - 74 * s, 32 * s, 0, 7); ctx.arc(x + 36 * s, y - 76 * s, 34 * s, 0, 7); ctx.fill();
      };
      tree(150, 470, 1.2, time === 'night' ? '#20402a' : '#3e8c4e');
      tree(1130, 460, 1.4, time === 'night' ? '#20402a' : '#357a44');
      ctx.fillStyle = '#4a8ac2';
      ctx.beginPath(); ctx.ellipse(1020, 620, 190, 70, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(980, 606, 60, 12, -0.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9b28a';
      ctx.beginPath(); ctx.ellipse(640, 700, 340, 60, 0, 0, 7); ctx.fill();
    },
    front(ctx) {
      ctx.fillStyle = '#7a5230'; ctx.fillRect(690, 520, 210, 16);
      ctx.fillRect(690, 552, 210, 12);
      ctx.fillRect(700, 564, 14, 60); ctx.fillRect(876, 564, 14, 60);
      ctx.fillRect(694, 452, 14, 70); ctx.fillRect(882, 452, 14, 70);
    }
  }
};
SCENE_DRAW.classroom.front = SCENE_DRAW.classroom.front;

class Player {
  constructor(stage, ui) {
    this.stage = stage; this.ui = ui;
    this.music = new MusicEngine();
    this.characters = {};
    this.paused = false; this.stopped = true; this.skipReq = false;
    this.speed = 1;
    this.edge = new EdgeSynth();
    this.currentAudio = null;
    this._audioRes = null;
    this.settings = { subs: true, voices: true, music: true };
  }
  cancelSpeech() { try { speechSynthesis.cancel(); } catch (e) {} }
  sleep(ms) {
    ms = ms / this.speed;
    return new Promise(res => {
      let left = ms, lastTick = performance.now();
      const iv = setInterval(() => {
        const now = performance.now(), dt = now - lastTick; lastTick = now;
        if (this.stopped) { clearInterval(iv); res(); return; }
        if (this.skipReq) { clearInterval(iv); this.skipReq = false; res(); return; }
        if (!this.paused) {
          left -= dt;
          if (left <= 0) { clearInterval(iv); res(); }
        }
      }, 40);
    });
  }
  setTalking(id, val) {
    const a = id && this.stage.get(id);
    if (a) a.talking = val;
  }
  async speak(shot, actor) {
    const ch = actor ? actor.ch : this.characters['narrator'] || { name:'', voice:{pitch:0.9,rate:1}, color:'#9a93ad', tts:'de-DE-ChristophNeural' };
    const name = actor ? ch.name : '';
    this.ui.subtitle(name, shot.text, ch.color, !actor);
    if (actor) { actor.emotion = shot.e || 'neutral'; this.setTalking(shot.who, true); }
    let spoken = false;
    const pitch = Math.round(clamp((ch.voice.pitch - 1) * 30, -25, 30));
    const rate = Math.round(clamp((ch.voice.rate - 1) * 100, -20, 40));
    if (this.settings.voices && ch.tts) {
      const blob = await this.edge.synthesize(shot.text, ch.tts, pitch, rate);
      if (this.skipReq) { this.skipReq = false; }
      else if (blob) { spoken = await this.playAudio(blob); }
    }
    if (!spoken && this.settings.voices && TTS.deVoices.length) {
      spoken = true;
      await new Promise(res => {
        const u = new SpeechSynthesisUtterance(shot.text);
        u.voice = TTS.deVoices[0];
        u.lang = 'de-DE';
        u.pitch = clamp(ch.voice.pitch, 0.1, 2);
        u.rate = clamp(ch.voice.rate, 0.5, 2) * (this.speed > 1 ? 1.15 : 1);
        u.onend = res; u.onerror = res;
        speechSynthesis.speak(u);
      });
      while (speechSynthesis.speaking && !this.stopped && !this.skipReq) {
        if (this.paused) { speechSynthesis.pause(); while (this.paused && !this.stopped) await new Promise(r => setTimeout(r, 80)); speechSynthesis.resume(); }
        await new Promise(r => setTimeout(r, 80));
      }
      if (this.skipReq) { this.cancelSpeech(); this.skipReq = false; }
    }
    if (!spoken) {
      const words = shot.text.split(/\s+/).length;
      await this.sleep(Math.max(1600, words * 360));
    }
    this.setTalking(shot.who, false);
  }
  playAudio(blob) {
    return new Promise(res => {
      const url = URL.createObjectURL(blob);
      const a = new Audio(url);
      a.playbackRate = clamp(this.speed, 0.5, 3);
      this.currentAudio = a;
      this._audioRes = () => { this._audioRes = null; this.currentAudio = null; URL.revokeObjectURL(url); res(true); };
      a.onended = () => { if (this._audioRes) this._audioRes(); };
      a.onerror = () => { if (this._audioRes) this._audioRes(); };
      a.play().catch(() => { if (this._audioRes) this._audioRes(); });
    });
  }
  async fade(toBlack, ms = 500) {
    const from = this.stage.fadeA, to = toBlack ? 1 : 0, t0 = performance.now();
    await new Promise(res => {
      const iv = setInterval(() => {
        const p = clamp((performance.now() - t0) / (ms / this.speed), 0, 1);
        this.stage.setFade(from + (to - from) * p);
        if (p >= 1 || this.stopped) { clearInterval(iv); res(); }
      }, 30);
    });
  }
  async runShot(shot, scene) {
    if (shot.t === 'music') { this.music.setMood(shot.mood); return; }
    if (shot.t === 'cam') {
      this.stage.camDur = (shot.dur || 1200) / 1000;
      this.stage.setCam({ zoom: shot.zoom, x: shot.x ?? W/2, y: shot.y ?? H/2 });
      await this.sleep(Math.min(shot.dur || 1200, 2600));
      return;
    }
    if (shot.t === 'fx') { this.stage.fx(shot.kind, shot.ms); if (shot.ms) await this.sleep(shot.ms); return; }
    if (shot.t === 'wait') { await this.sleep(shot.ms || 800); return; }
    if (shot.t === 'n') {
      await this.speak(shot, null);
      await this.sleep(500);
      return;
    }
    if (shot.t === 'd') {
      let actor = this.stage.get(shot.who);
      if (!actor) {
        const ch = this.characters[shot.who];
        if (!ch) return;
        this.stage.addActor(ch, { x: W/2, y: GROUND, pose: 'stand', dir: shot.who === 'deven' ? 1 : -1, enter: true });
        this.ui.status(ch.name + ' kommt dazu …');
        await this.stage.walkTo(shot.who, shot.act && shot.act.startsWith('walkTo') ? +shot.act.split(':')[1] : 700);
        actor = this.stage.get(shot.who);
        await this.sleep(250);
      }
      if (shot.act && shot.act.startsWith('walkTo')) {
        this.ui.status('Bewegung: ' + actor.ch.name);
        await this.stage.walkTo(shot.who, +shot.act.split(':')[1]);
        await this.sleep(150);
      }
      if (shot.act === 'point' || shot.act === 'shrug' || shot.act === 'jump') {
        actor.gesture = shot.act; actor.gestureUntil = this.stage.t + 2;
      }
      await this.speak(shot, actor);
      if (shot.act === 'jump') { actor.gesture = null; }
      await this.sleep(420);
    }
  }
  async play(episode, characters) {
    this.characters = characters;
    this.stopped = false; this.paused = false;
    this.music.enabled = this.settings.music;
    if (this.settings.music) this.music.start();
    this.ui.onPlayStart(episode);
    for (let si = 0; si < episode.scenes.length && !this.stopped; si++) {
      const scene = episode.scenes[si];
      if (this.stopped) break;
      this.ui.status('Szene ' + (si + 1) + '/' + episode.scenes.length + ' — ' + (scene.label || ''));
      await this.fade(true, 450);
      if (this.stopped) break;
      this.stage.setScene(scene.loc, scene.time);
      for (const c of scene.cast) {
        const ch = this.characters[c.id];
        if (ch) this.stage.addActor(ch, c);
      }
      this.music.setMood(scene.mood);
      this.ui.sceneLabel(scene.label || '');
      await this.fade(false, 550);
      await this.sleep(600);
      for (const shot of scene.shots) {
        if (this.stopped) break;
        await this.runShot(shot, scene);
      }
      if (this.skipReq) this.skipReq = false;
    }
    await this.fade(true, 600);
    this.music.stop();
    this.cancelSpeech();
    this.ui.subtitle('', '', '', false);
    const wasStopped = this.stopped;
    this.stopped = true;
    this.ui.onPlayEnd(wasStopped);
  }
  pause() {
    this.paused = true;
    try { speechSynthesis.pause(); } catch (e) {}
    if (this.currentAudio) this.currentAudio.pause();
    this.music.pause();
  }
  resume() {
    this.paused = false;
    try { speechSynthesis.resume(); } catch (e) {}
    if (this.currentAudio) this.currentAudio.play().catch(() => {});
    this.music.resume();
  }
  stop() { this.stopped = true; this.cancelSpeech(); if (this._audioRes) this._audioRes(); else if (this.currentAudio) { this.currentAudio.onended = null; this.currentAudio.pause(); this.currentAudio = null; } }
  skip() { this.skipReq = true; this.cancelSpeech(); if (this._audioRes) this._audioRes(); else if (this.currentAudio) { this.currentAudio.onended = null; this.currentAudio.pause(); this.currentAudio = null; } }
}
