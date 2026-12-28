/* Music and effects, generated with the Web Audio API, except for the song and guitar of the Tile theme, which are recorded. Every theme has its own instruments, song and sounds. */
window.Sound = (() => {
  'use strict';

  const STORAGE_KEY = 'tictactoe-sound';
  const level = { music: .5, effects: .85, ...readSaved() };
  let ctx = null, music = null, effects = null, noiseBuffer = null, player = null, lastPreview = 0;

  function readSaved() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      return Object.fromEntries(['music', 'effects'].filter(k => saved[k] >= 0 && saved[k] <= 1).map(k => [k, Number(saved[k])]));
    } catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(level)); } catch { /* Storage blocked: the levels last until reload. */ }
  }

  /* ---- Audio graph ---- */

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14; limiter.knee.value = 12; limiter.ratio.value = 5; limiter.attack.value = .004; limiter.release.value = .2;
    limiter.connect(ctx.destination);

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const noise = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;

    const room = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = room.getChannelData(c);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2;
    }
    // Voices go to `dry`, and to `wet` for reverb. The reverb returns before the volume control.
    const bus = value => {
      const dry = ctx.createGain(), wet = ctx.createConvolver();
      wet.buffer = room; dry.gain.value = value;
      wet.connect(dry); dry.connect(limiter);
      return { dry, wet };
    };
    music = bus(level.music); effects = bus(level.effects);
  }

  /* ---- Voices ---- */

  function connect(node, to, pan, wet) {
    let last = node;
    if (pan && ctx.createStereoPanner) { last = ctx.createStereoPanner(); last.pan.value = pan; node.connect(last); }
    last.connect(to.dry);
    if (wet) { const send = ctx.createGain(); send.gain.value = wet; last.connect(send); send.connect(to.wet); }
  }
  function envelope(t, peak, attack, duration) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, t + attack + duration);
    return gain;
  }
  function tone(to, t, { f, type = 'sine', vel = .2, dur = .2, attack = .004, glide = 1, cutoff = 0, sweep = 1, detune = 0, pan = 0, wet = 0 }) {
    const osc = ctx.createOscillator(), gain = envelope(t, vel, attack, dur), end = t + attack + dur;
    osc.type = type; osc.detune.value = detune; osc.frequency.setValueAtTime(f, t);
    if (glide !== 1) osc.frequency.exponentialRampToValueAtTime(Math.max(25, f * glide), end);
    if (cutoff) {
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, t); filter.frequency.exponentialRampToValueAtTime(cutoff * sweep, end);
      osc.connect(filter).connect(gain);
    } else osc.connect(gain);
    connect(gain, to, pan, wet); osc.start(t); osc.stop(end + .02);
  }
  function hiss(to, t, { f = 2000, q = 1, type = 'bandpass', vel = .1, dur = .05, attack = .002, glide = 1, pan = 0, wet = 0 }) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = envelope(t, vel, attack, dur), end = t + attack + dur;
    source.buffer = noiseBuffer; source.loop = true;
    filter.type = type; filter.Q.value = q; filter.frequency.setValueAtTime(f, t);
    if (glide !== 1) filter.frequency.exponentialRampToValueAtTime(f * glide, end);
    source.connect(filter).connect(gain); connect(gain, to, pan, wet);
    source.start(t, Math.random() * .5); source.stop(end + .02);
  }

  // The Tile theme plays recorded audio, fetched from tile-audio.js the first time it is needed.
  let recorded = null, loading = null;
  function loadRecorded() {
    return loading ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/js/tile-audio.js'; script.onload = resolve; script.onerror = reject;
      document.head.append(script);
    }).then(async () => {
      const decode = audio => new Promise((resolve, reject) => ctx.decodeAudioData(Uint8Array.from(atob(audio), c => c.charCodeAt(0)).buffer, resolve, reject));
      const { song, guitar } = window.TileAudio;
      delete window.TileAudio;
      recorded = {
        song: await decode(song),
        guitar: await Promise.all(Object.entries(guitar).map(async ([note, audio]) => ({ f: frequency(note), buffer: await decode(audio) })))
      };
    }).catch(error => { loading = null; throw error; });
  }

  // Each instrument is (to, time, frequency, seconds, velocity).
  const play = {
    mallet(to, t, f, d, v) { tone(to, t, { f, vel: v, dur: .55 }); tone(to, t, { f: f * 4, vel: v * .28, dur: .07 }); tone(to, t, { f: f * 2, vel: v * .16, dur: .22, wet: .3 }); },
    oompah(to, t, f, d, v) { tone(to, t, { f, type: 'triangle', vel: v, dur: .24, attack: .012 }); },
    guitar(to, t, f, d, v) {
      if (!recorded) { loadRecorded().catch(() => {}); return; }
      const distance = note => Math.abs(Math.log2(f / note.f)), note = recorded.guitar.reduce((best, next) => distance(next) < distance(best) ? next : best);
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = note.buffer; source.playbackRate.value = f / note.f; gain.gain.value = v;
      source.connect(gain); connect(gain, to, 0, .15); source.start(t);
    },
    keys(to, t, f, d, v) { tone(to, t, { f, vel: v, dur: d * 1.3, attack: .012 }); tone(to, t, { f: f * 2, vel: v * .22, dur: d * .5 }); tone(to, t, { f, type: 'triangle', vel: v * .35, dur: d * .8, cutoff: 1200, wet: .2 }); },
    pad(to, t, f, d, v) { [-7, 7].forEach(detune => tone(to, t, { f, type: 'sawtooth', vel: v, attack: d * .4, dur: d * .8, cutoff: 700, detune, pan: detune / 14, wet: .5 })); },
    glass(to, t, f, d, v) { tone(to, t, { f, vel: v, dur: 1.3, wet: .7 }); tone(to, t, { f: f * 2.76, vel: v * .2, dur: .35, wet: .5 }); },
    bass(to, t, f, d, v) { tone(to, t, { f, type: 'sawtooth', vel: v, dur: d, cutoff: 900, sweep: .25 }); tone(to, t, { f, vel: v * .8, dur: d }); },
    stab(to, t, f, d, v) { [-9, 9].forEach(detune => tone(to, t, { f, type: 'square', vel: v * .5, dur: d, cutoff: 2600, sweep: .4, detune, pan: detune / 30 })); },
    square(to, t, f, d, v) { tone(to, t, { f, type: 'square', vel: v, attack: .001, dur: d }); },
    chipBass(to, t, f, d, v) { tone(to, t, { f, type: 'triangle', vel: v, attack: .001, dur: d }); },
    kick(to, t, f, d, v) { tone(to, t, { f: 135, glide: .33, vel: v, dur: .2, attack: .001 }); },
    clap(to, t, f, d, v) { [0, .012, .026].forEach(s => hiss(to, t + s, { f: 1500, q: .9, vel: v, dur: .09 })); },
    hat(to, t, f, d, v) { hiss(to, t, { f: 7500, type: 'highpass', vel: v, dur: .035, pan: .2 }); },
    brush(to, t, f, d, v) { hiss(to, t, { f: 3600, q: .6, vel: v, dur: .16, attack: .03, pan: -.2 }); },
    block(to, t, f, d, v) { tone(to, t, { f: 1150, glide: .9, vel: v, dur: .045, attack: .001, pan: .25 }); }
  };

  /* ---- Songs ----
     One token per step: a note, notes joined by +, x for drums, or a dot for silence. Bars are split by |.
     Shorter tracks repeat. `parts` says in which passes of the whole song a track plays, so the loop keeps changing. A `recorded` song is one audio file that repeats. */

  const songs = {
    toy: {
      bpm: 116, gain: .85, perBeat: 2, swing: .16, tracks: [
        { play: 'mallet', vel: .2, parts: '1101', notes: 'E5 . G5 . C6 . G5 . | A5 . E5 . C5 . E5 . | F5 . A5 . C6 A5 . F5 | G5 . D5 . B4 . D5 . | E5 . G5 . C6 . E6 . | D6 . C6 . A5 . . . | A5 . F5 . B5 . G5 . | C6 . . G5 C6 . . .' },
        { play: 'mallet', vel: .09, notes: '. . C4+E4 . . . C4+E4 . | . . C4+E4 . . . C4+E4 . | . . C4+F4 . . . C4+F4 . | . . B3+F4 . . . B3+F4 . | . . C4+E4 . . . C4+E4 . | . . C4+E4 . . . C4+E4 . | . . C4+F4 . . . B3+F4 . | . . C4+E4 . . . C4+E4 .' },
        { play: 'oompah', vel: .3, notes: 'C3 . . . G2 . . . | A2 . . . E3 . . . | F2 . . . C3 . . . | G2 . . . D3 . . . | C3 . . . G2 . . . | A2 . . . E3 . . . | F2 . . . G2 . . . | C3 . . . C3 . . .' },
        { play: 'block', vel: .07, parts: '0111', notes: '. . x . . . x x' }
      ]
    },
    tile: { gain: .31, recorded: true },
    poster: {
      bpm: 104, gain: .8, perBeat: 4, tracks: [
        { play: 'kick', vel: .42, notes: 'x . . . . . x . x . . . . . . .' },
        { play: 'clap', vel: .1, notes: '. . . . x . . . . . . . x . . .' },
        { play: 'hat', vel: .05, notes: '. . x . . . x . . . x . . . x x' },
        { play: 'bass', vel: .17, len: 1.6, notes: 'D2 . . D2 . . F2 . G2 . . A2 . C3 . . | D2 . . D2 . . F2 . G2 . G2 . F2 . C2 . | A#1 . . A#1 . . D2 . F2 . . G2 . A2 . . | C2 . . C2 . . E2 . G2 . G2 . A2 . C3 .' },
        { play: 'stab', vel: .05, len: 1.2, parts: '0111', notes: '. . . . . . . D4+F4+A4 . . D4+F4+A4 . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . D4+F4+A#4 . . D4+F4+A#4 . . . . . | . . . . . . . C4+E4+G4 . . C4+E4+G4 . . . E4+G4+C5 .' }
      ]
    },
    notebook: {
      bpm: 76, gain: 1, perBeat: 2, swing: .22, tracks: [
        { play: 'keys', vel: .075, len: 4, notes: 'F3+A3+C4+E4 . . . . . A3+C4 . | E3+G3+B3+D4 . . . . . G3+B3 . | D3+F3+A3+C4 . . . . . F3+A3 . | C3+E3+G3+B3 . . . . . E3+G3 .' },
        { play: 'keys', vel: .1, len: 1.5, parts: '0110', notes: '. . E5 . C5 . A4 . | . B4 D5 . . . G4 . | . . C5 . A4 . F4 A4 | G4 . . . . . . . | . . E5 . G5 . E5 . | D5 . B4 . . . G4 . | A4 . C5 . D5 . C5 A4 | G4 . . . . . . .' },
        { play: 'oompah', vel: .22, notes: 'F2 . . F2 . . C3 . | E2 . . E2 . . B2 . | D2 . . D2 . . A2 . | C2 . . C2 . . G2 .' },
        { play: 'brush', vel: .045, notes: '. . x . . . x .' },
        { play: 'kick', vel: .16, notes: 'x . . . x . . .' }
      ]
    },
    stars: {
      bpm: 60, gain: 2.1, perBeat: 2, tracks: [
        { play: 'pad', vel: .028, len: 9, notes: 'C3+G3+B3+E4 . . . . . . . | A2+E3+G3+C4 . . . . . . . | F2+C3+A3+E4 . . . . . . . | G2+D3+A3+D4 . . . . . . .' },
        { play: 'glass', vel: .06, notes: '. . G5 . . B5 . . | . E5 . . . . . . | . . A5 . . . E6 . | . . . D6 . . . . | . B5 . . G5 . . . | . . . . C6 . . . | . E6 . C6 . . A5 . | . . . . . . . .' }
      ]
    },
    console: {
      bpm: 132, gain: 1.2, perBeat: 4, tracks: [
        { play: 'square', vel: .05, len: 1.7, parts: '1101', notes: 'A4 . . . E5 . . . C5 . D5 . E5 . . . | F5 . . . E5 . D5 . C5 . . . A4 . . . | G4 . . . D5 . . . B4 . C5 . D5 . . . | E5 . . . D5 . C5 . B4 . . . G4 . B4 . | A4 . . . E5 . . . C5 . D5 . E5 . . . | F5 . G5 . A5 . . . G5 . F5 . E5 . . . | D5 . . . F5 . E5 . D5 . C5 . B4 . . . | A4 . . . . . . . E5 . . . A5 . . .' },
        { play: 'square', vel: .022, len: .9, notes: 'A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 | F3 A3 C4 A3 F3 A3 C4 A3 F3 A3 C4 A3 F3 A3 C4 A3 | G3 B3 D4 B3 G3 B3 D4 B3 G3 B3 D4 B3 G3 B3 D4 B3 | E3 G3 B3 G3 E3 G3 B3 G3 E3 G3 B3 G3 E3 G3 B3 G3 | A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 | F3 A3 C4 A3 F3 A3 C4 A3 F3 A3 C4 A3 F3 A3 C4 A3 | D3 F3 A3 F3 D3 F3 A3 F3 E3 G#3 B3 G#3 E3 G#3 B3 G#3 | A3 C4 E4 C4 A3 C4 E4 C4 A3 . . . A3 . . .' },
        { play: 'chipBass', vel: .2, len: 1.8, notes: 'A2 . . . A2 . A2 . A2 . . . A2 . E2 . | F2 . . . F2 . F2 . F2 . . . F2 . C2 . | G2 . . . G2 . G2 . G2 . . . G2 . D2 . | E2 . . . E2 . E2 . E2 . . . E2 . B2 . | A2 . . . A2 . A2 . A2 . . . A2 . E2 . | F2 . . . F2 . F2 . F2 . . . F2 . C2 . | D2 . . . D2 . D2 . E2 . . . E2 . E2 . | A2 . . . A2 . . . A2 . . . A2 . . .' },
        { play: 'hat', vel: .035, parts: '0111', notes: 'x . . . x . x . x . . . x . x x' }
      ]
    }
  };

  const SEMITONES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function frequency(note) {
    const [, name, octave] = note.match(/^([A-G]#?)(\d)$/);
    return 440 * 2 ** ((SEMITONES[name] - 9) / 12 + Number(octave) - 4);
  }
  const parse = notes => notes.split(/[\s|]+/).map(token => token === '.' ? [] : token.split('+').map(note => note === 'x' ? 0 : frequency(note)));

  /* ---- Music player ---- */

  function startMusic(delay = .1) {
    if (player || !ctx || !level.music) return;
    const song = songs[Themes.current.id];
    if (!song) return;
    if (song.recorded && !recorded) {
      loadRecorded().then(() => { if (songs[Themes.current.id] === song) startMusic(delay); }, () => {});
      return;
    }
    const dry = ctx.createGain(), wet = ctx.createGain();
    dry.gain.value = wet.gain.value = song.gain;
    dry.connect(music.dry); wet.connect(music.wet);
    if (song.recorded) {
      const source = ctx.createBufferSource();
      source.buffer = recorded.song; source.loop = true; source.connect(dry); source.start(ctx.currentTime + delay);
      player = { song, dry, wet, source };
      return;
    }
    song.tracks.forEach(track => { track.steps ||= parse(track.notes); });
    player = { song, dry, wet, step: 0, time: ctx.currentTime + delay, length: Math.max(...song.tracks.map(track => track.steps.length)) };
    player.timer = setInterval(schedule, 60);
    schedule();
  }
  function schedule() {
    const { song, length } = player, seconds = 60 / song.bpm / song.perBeat;
    if (player.time < ctx.currentTime) player.time = ctx.currentTime + .05;
    while (player.time < ctx.currentTime + .25) {
      const t = player.time + (player.step % 2 ? seconds * (song.swing || 0) : 0), pass = Math.floor(player.step / length);
      song.tracks.forEach(track => {
        if (track.parts && track.parts[pass % track.parts.length] === '0') return;
        track.steps[player.step % track.steps.length].forEach(f => play[track.play](player, t, f, seconds * (track.len || 1), track.vel * (.92 + Math.random() * .16)));
      });
      player.step++; player.time += seconds;
    }
  }
  function stopMusic() {
    if (!player) return;
    const { timer, source, dry, wet } = player;
    clearInterval(timer); player = null;
    [dry, wet].forEach(node => node.gain.setTargetAtTime(0, ctx.currentTime, .1));
    setTimeout(() => { source?.stop(); dry.disconnect(); wet.disconnect(); }, 900);
  }
  // Results are heard over the music.
  function duck() {
    if (!player) return;
    const { gain } = player.dry, full = player.song.gain, t = ctx.currentTime;
    gain.cancelScheduledValues(t); gain.setTargetAtTime(full * .3, t, .06); gain.setTargetAtTime(full, t + 1.5, .5);
  }

  /* ---- Effects ---- Notes stay in the key of each song. */

  function run(instrument, notes, gap, vel, seconds = .3) {
    return t => notes.split(' ').forEach((note, i) => parse(note)[0].forEach(f => play[instrument](effects, t + i * gap, f, seconds, vel)));
  }
  const fx = {
    toy: {
      click: t => { tone(effects, t, { f: 760, glide: .5, vel: .2, dur: .06 }); tone(effects, t, { f: 1900, vel: .05, dur: .02 }); },
      // The piece lands about a quarter of a second after the click, then bounces.
      X: t => { tone(effects, t, { f: 420, glide: 1.6, vel: .1, dur: .1 }); [[.25, 1], [.44, .4]].forEach(([d, v]) => { tone(effects, t + d, { f: 210, glide: .55, type: 'triangle', vel: .38 * v, dur: .09 }); hiss(effects, t + d, { f: 2300, vel: .14 * v, dur: .03 }); }); },
      O: t => { tone(effects, t, { f: 560, glide: 1.6, vel: .1, dur: .1 }); [[.25, 1], [.44, .4]].forEach(([d, v]) => { tone(effects, t + d, { f: 330, glide: .7, type: 'triangle', vel: .34 * v, dur: .13 }); hiss(effects, t + d, { f: 3200, vel: .1 * v, dur: .025 }); }); },
      start: run('mallet', 'C5 G5 C6', .08, .24), restart: run('mallet', 'G5 C5', .08, .2),
      win: run('mallet', 'C5 E5 G5 C6 G5 C6+E6', .1, .26), lose: run('mallet', 'G4 E4 D4 C4', .15, .26), draw: run('mallet', 'C5 G4 C5+F5', .13, .22)
    },
    tile: {
      click: t => { tone(effects, t, { f: 2300, vel: .1, dur: .05 }); tone(effects, t, { f: 3650, vel: .05, dur: .035 }); hiss(effects, t, { f: 5000, vel: .05, dur: .012 }); },
      X: t => { tone(effects, t, { f: 1500, vel: .1, dur: .06 }); play.guitar(effects, t + .05, frequency('G3'), 0, .15); },
      O: t => { tone(effects, t, { f: 2100, vel: .09, dur: .06 }); play.guitar(effects, t + .05, frequency('D4'), 0, .15); },
      start: run('guitar', 'G3 B3 D4 G4', .06, .17), restart: run('guitar', 'D4 G3', .09, .15),
      win: run('guitar', 'G3 B3 D4 G4 B3 D4+G4', .09, .18), lose: run('guitar', 'D4 C4 B3 G3', .17, .18), draw: run('guitar', 'D4 C4 D4+G4', .15, .17)
    },
    poster: {
      click: t => { hiss(effects, t, { f: 1700, q: 2, vel: .24, dur: .03 }); tone(effects, t, { f: 160, glide: .5, vel: .2, dur: .05 }); },
      X: t => { play.kick(effects, t, 0, 0, .6); play.clap(effects, t, 0, 0, .13); },
      O: t => { tone(effects, t, { f: 250, glide: .5, vel: .5, dur: .24, attack: .002 }); hiss(effects, t, { f: 900, vel: .12, dur: .04 }); },
      start: run('stab', 'D4+A4 F4+C5 D5+A5', .11, .13, .2), restart: run('bass', 'A2 D2', .09, .26, .16),
      win: run('stab', 'D4+A4 D4+A4 F4+C5 G4+D5 A4+D5+F5', .13, .14, .3), lose: run('bass', 'A2 G2 F2 D2', .15, .3, .28), draw: run('stab', 'D4+G4 D4+G4 C4+G4', .17, .12, .25)
    },
    notebook: {
      click: t => { [0, .055].forEach((d, i) => { hiss(effects, t + d, { f: i ? 3800 : 2700, q: 3, vel: .6, dur: .014 }); tone(effects, t + d, { f: i ? 1500 : 1100, vel: .06, dur: .015 }); }); },
      // Pen strokes last as long as they take to draw.
      X: t => { [0, .24].forEach((d, i) => hiss(effects, t + d, { f: i ? 3600 : 2600, glide: i ? .7 : 1.4, q: 1.6, vel: .5, dur: .2, attack: .03, pan: i ? .15 : -.15 })); },
      O: t => { hiss(effects, t, { f: 2300, glide: 1.5, q: 1.6, vel: .42, dur: .24, attack: .05, pan: -.15 }); hiss(effects, t + .2, { f: 3400, glide: .65, q: 1.6, vel: .42, dur: .26, attack: .06, pan: .15 }); },
      start: run('keys', 'C4 E4 G4 C5', .08, .2, .5), restart: t => hiss(effects, t, { f: 1500, glide: 2.4, q: .7, vel: .2, dur: .22, attack: .04 }),
      win: run('keys', 'C4 E4 G4 B4 C5+E5', .11, .22, .8), lose: run('keys', 'E4 D4 B3 A3', .18, .22, .7), draw: run('keys', 'G4 A4 G4+D5', .16, .2, .7)
    },
    stars: {
      click: t => play.glass(effects, t, frequency('E6'), 0, .1),
      X: t => { play.glass(effects, t, frequency('G5'), 0, .17); play.glass(effects, t + .07, frequency('D6'), 0, .12); },
      O: t => { tone(effects, t, { f: 98, glide: 1.5, vel: .28, dur: .5, attack: .03, wet: .5 }); play.glass(effects, t + .06, frequency('B4'), 0, .15); },
      start: run('glass', 'C5 G5 B5 E6', .1, .13), restart: run('glass', 'B5 G5 E5', .07, .12),
      win: run('glass', 'C5 E5 G5 B5 D6 E6+G6', .13, .15), lose: run('glass', 'G5 E5 C5 A4', .22, .15), draw: run('glass', 'D5 A5 D6', .2, .14)
    },
    console: {
      click: t => { tone(effects, t, { f: 880, type: 'square', vel: .12, dur: .03, attack: .001 }); tone(effects, t + .035, { f: 1320, type: 'square', vel: .12, dur: .04, attack: .001 }); },
      X: t => { [440, 660, 880].forEach((f, i) => tone(effects, t + i * .04, { f, type: 'square', vel: .15, dur: .045, attack: .001 })); },
      O: t => { [660, 495, 330].forEach((f, i) => tone(effects, t + i * .04, { f, type: 'square', vel: .15, dur: .045, attack: .001 })); },
      start: run('square', 'A4 C5 E5 A5', .07, .15, .09), restart: run('square', 'E5 A4', .07, .15, .08),
      win: run('square', 'A4 C5 E5 A5 E5 A5 C6 E6', .08, .15, .12), lose: run('square', 'E5 D#5 D5 C#5 C5', .13, .15, .13), draw: run('square', 'C5 B4 C5 B4', .12, .15, .11)
    }
  };

  function effect(name) {
    if (!level.effects) return;
    init();
    (fx[Themes.current.id] || fx.toy)[name](ctx.currentTime + .005);
  }
  const result = name => () => { effect(name); duck(); };

  Themes.onChange(() => { if (player) { stopMusic(); startMusic(.35); } });
  document.addEventListener('visibilitychange', () => {
    if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
  });
  // Browsers only allow sound after the first click or key press, so the music starts there.
  function unlock() {
    if (!level.music && !level.effects) return;
    init();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    startMusic();
  }
  ['click', 'keydown'].forEach(type => document.addEventListener(type, unlock, true));

  return {
    level: name => level[name],
    setLevel(name, value) {
      level[name] = value; save();
      if (!ctx) return;
      (name === 'music' ? music : effects).dry.gain.setTargetAtTime(value, ctx.currentTime, .03);
      if (name === 'music') { if (value) startMusic(); else stopMusic(); }
    },
    preview() { if (performance.now() - lastPreview > 140) { lastPreview = performance.now(); effect('click'); } },
    place: mark => effect(mark),
    click: () => effect('click'), start: () => effect('start'), restart: () => effect('restart'),
    win: result('win'), lose: result('lose'), draw: result('draw')
  };
})();
