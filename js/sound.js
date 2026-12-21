// All sounds are synthesised with WebAudio (no files). O toggles sound.
Game.Sound = {
  on: true, ac: null, last: {},
  init() {      // browsers only allow audio after a click or key press
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const a = this.ac = new AC(), comp = a.createDynamicsCompressor(); comp.connect(a.destination);
    this.out = a.createGain(); this.out.gain.value = this.on ? .6 : 0; this.out.connect(comp);
    const n = this.noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = a.createBufferSource(), f = a.createBiquadFilter(); w.buffer = n; w.loop = true; f.type = 'lowpass'; f.frequency.value = 350;
    this.wind = a.createGain(); this.wind.gain.value = 0; w.connect(f); f.connect(this.wind); this.wind.connect(this.out); w.start();
  },
  toggle() { this.on = !this.on; if (this.out) this.out.gain.value = this.on ? .6 : 0; try { localStorage.setItem('pb-sound', this.on ? '1' : '0'); } catch (e) {} },
  env(node, vol, dur, at, attack) {
    const g = this.ac.createGain(); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(.0001, at + dur); node.connect(g); g.connect(this.out);
  },
  tone(f0, f1, dur, vol, type = 'square', delay = 0, attack = .005) {
    const o = this.ac.createOscillator(), at = this.ac.currentTime + delay; o.type = type;
    o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + dur);
    this.env(o, vol, dur, at, attack); o.start(at); o.stop(at + dur + .02);
  },
  noise(freq, dur, vol, type = 'lowpass', delay = 0) {
    const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), at = this.ac.currentTime + delay;
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq * (.85 + Math.random() * .3); s.connect(f);
    this.env(f, vol, dur, at, .003); s.start(at, Math.random()); s.stop(at + dur + .02);
  },
  play(name, vol = 1) {
    const a = this.ac; if (!a || !this.on || a.state !== 'running' || vol <= .02) return;
    if (a.currentTime - (this.last[name] || 0) < .05) return; this.last[name] = a.currentTime;
    const v = vol, r = .9 + Math.random() * .2, T = (...x) => this.tone(...x), N = (...x) => this.noise(...x);
    const S = {
      step: () => N(700 * r, .07, .12 * v), jump: () => T(220 * r, 440 * r, .12, .1 * v), land: () => N(300, .15, .4 * v),
      dig: () => { N(1200 * r, .08, .25 * v, 'bandpass'); T(140 * r, 70, .07, .15 * v, 'triangle'); },
      break: () => { N(900, .22, .45 * v); T(180, 50, .18, .2 * v, 'triangle'); },
      place: () => { T(200 * r, 90, .1, .3 * v, 'triangle'); N(600, .08, .2 * v); },
      swing: () => N(2200 * r, .12, .18 * v, 'highpass'),
      hit: () => { T(260 * r, 70, .12, .25 * v); N(1500, .09, .3 * v); },
      hurt: () => T(330, 90, .25, .3 * v, 'sawtooth'),
      pickup: () => { T(660 * r, 660 * r, .06, .1 * v); T(990 * r, 990 * r, .09, .1 * v, 'square', .05); },
      eat: () => [0, .12, .24].forEach(d => N(1000, .08, .3 * v, 'bandpass', d)),
      craft: () => [523, 659, 784].forEach((f, i) => T(f, f, .14, .12 * v, 'square', i * .07)),
      click: () => T(520, 780, .07, .12 * v),
      shoot: () => T(900, 200, .3, .15 * v, 'sawtooth'),
      boom: () => { N(400, .8, .9 * v); T(110, 30, .6, .5 * v, 'sine'); },
      parry: () => { T(1400, 2400, .12, .25 * v); T(2100, 1800, .25, .14 * v, 'sine', .04); },
      kill: () => T(400, 60, .3, .18 * v),
      death: () => [392, 330, 262, 196].forEach((f, i) => T(f, f * .96, .5, .2 * v, 'triangle', i * .22)),
      respawn: () => [262, 392, 523, 784].forEach((f, i) => T(f, f, .3, .14 * v, 'triangle', i * .09)),
      cricket: () => [0, .07, .14].forEach(d => T(4200, 4200, .04, .02 * v, 'sine', d)),
      bird: () => [0, .14].forEach(d => T(2100 * r, 2900 * r, .1, .035 * v, 'sine', d)),
      note: () => { const f = [262, 294, 330, 392, 440, 523][Math.random() * 6 | 0] * (this.night ? .5 : 1); T(f, f, 2.4, .06 * v, 'triangle', 0, .4); T(f * 1.5, f * 1.5, 2.4, .025 * v, 'sine', .5, .5); }
    };
    if (S[name]) S[name]();
  },
  // connect to the game by wrapping methods, so game code stays untouched
  hook({ player: P, inv, act, mobs, ui, menu }) {
    try { this.on = localStorage.getItem('pb-sound') !== '0'; } catch (e) {}
    const wake = () => this.init();
    addEventListener('pointerdown', wake, true);
    addEventListener('keydown', e => { wake(); if (e.code === 'KeyO' && !e.repeat && e.target.tagName !== 'INPUT') { this.toggle(); const b = document.querySelector('[data-a="sound"]'); if (b) b.textContent = menu.soundLabel(); } }, true);
    const wrap = (obj, name, after) => { const fn = obj[name]; obj[name] = function (...args) { const out = fn.apply(this, args); after(out, args, this); return out; }; };
    const near = (x, y) => Math.max(0, 1 - Math.hypot(x - P.x, y - P.y) / 320);
    let hp = P.health; wrap(P, 'damage', () => { if (P.health < hp) this.play('hurt'); hp = P.health; });
    wrap(P, 'eat', () => this.play('eat'));
    wrap(inv, 'add', (left, [, n = 1]) => { if (menu.state === 'play' && !ui.open && left < n) this.play('pickup'); });
    wrap(act, 'breakBlock', () => this.play('break'));
    wrap(act, 'tryPlace', ok => { if (ok) this.play('place'); });
    wrap(act, 'attack', () => this.play('swing'));
    wrap(Game.Mob.prototype, 'hit', (o, args, m) => this.play('hit', near(m.x, m.y)));
    wrap(mobs, 'shoot', (o, [m]) => this.play('shoot', near(m.x, m.y)));
    wrap(mobs, 'explode', (o, [m]) => this.play('boom', near(m.x, m.y)));
    wrap(mobs, 'kill', (o, [m]) => { if (!m.boom) this.play('kill', near(m.x, m.y)); });
    wrap(ui, 'craft', (o, [i]) => this.play('craft'));
    wrap(menu, 'die', () => this.play('death'));
    wrap(menu, 'respawn', () => { hp = P.health; this.play('respawn'); });
    menu.el.addEventListener('click', e => { if (e.target.closest('button')) { this.init(); this.play('click'); } });
  },
  update(dt, { player: P, act, dn, menu }) {
    if (!this.ac) return;
    this.night = dn.isNight;
    const playing = menu.state === 'play';
    this.wind.gain.value = playing ? (this.night ? .09 : .05) : 0;
    this.noteT = (this.noteT || 3) - dt; if (this.noteT <= 0 && (playing || menu.state === 'menu')) { this.noteT = 1.5 + Math.random() * 4; this.play('note'); }
    if (!playing) { this.ground = true; return; }
    this.amb = (this.amb || 4) - dt; if (this.amb <= 0) { this.amb = this.night ? .8 + Math.random() : 4 + Math.random() * 7; this.play(this.night ? 'cricket' : 'bird'); }
    const stride = Math.floor(P.phase / Math.PI); if (P.state === 'walk' && stride !== this.stride) { this.stride = stride; this.play('step'); }
    if (this.ground && !P.onGround && P.vy < -200) this.play('jump');
    if (P.landT > (this.land || 0)) this.play('land'); this.land = P.landT; this.ground = P.onGround;
    this.digT = (this.digT || 0) - dt; if (act.prog > 0 && this.digT <= 0) { this.digT = .18; this.play('dig'); }
  }
};
