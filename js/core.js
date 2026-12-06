/* Pip's Number Circus — shared engine.
 * Everything lives on window.Circus. No build step, no modules: open index.html.
 */
(function () {
  'use strict';
  const C = (window.Circus = {});

  /* ------------------------------------------------------------------ *
   * Small helpers
   * ------------------------------------------------------------------ */
  C.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); // inclusive
  C.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  C.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  C.el = (tag, className, html) => {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  C.numberWord = (n) => WORDS[n] || String(n);
  /** Map a KeyboardEvent to a number 0..10 (the 0 key means 10), or null. */
  C.keyNumber = (e) => {
    const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code || '');
    const d = m ? +m[1] : (/^\d$/.test(e.key) ? +e.key : null);
    if (d == null) return null;
    return d === 0 ? 10 : d;
  };
  C.isGo = (e) => e.key === ' ' || e.key === 'Enter' || e.code === 'Space';
  C.center = (elm) => {
    const r = elm.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  /* ------------------------------------------------------------------ *
   * Storage + settings
   * ------------------------------------------------------------------ */
  const PREFIX = 'pipcircus.';
  C.store = {
    get(k, d) {
      try { const v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    clear() {
      try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* */ }
    },
  };
  /* math: 'off' | 'add' | 'both' (adding and taking away). startLevel: games never go below this "biggest number". */
  C.settings = Object.assign({ voice: true, music: true, maxCap: 10, startLevel: 5, math: 'both' }, C.store.get('settings', {}));
  C.saveSettings = () => C.store.set('settings', C.settings);

  /* ------------------------------------------------------------------ *
   * Audio: Web Audio synth — sound effects + a little circus waltz
   * ------------------------------------------------------------------ */
  let ac = null, master, sfxBus, musicBus, noiseBuf;
  function ensureAudio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
      musicBus = ac.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /**
   * Play one synth tone.
   * opts: { type='triangle', vol=0.3, when=0 (seconds from now), attack=0.01, release (defaults to dur),
   *         slideTo (Hz), vibrato (Hz depth), bus }
   */
  function tone(freq, dur, opts = {}) {
    if (!ensureAudio()) return;
    const t0 = ac.currentTime + (opts.when || 0);
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = opts.type || 'triangle';
    o.frequency.setValueAtTime(freq, t0);
    if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
    if (opts.vibrato) {
      const lfo = ac.createOscillator(); const lg = ac.createGain();
      lfo.frequency.value = 7; lg.gain.value = opts.vibrato;
      lfo.connect(lg); lg.connect(o.frequency); lfo.start(t0); lfo.stop(t0 + dur + 0.1);
    }
    const vol = opts.vol == null ? 0.3 : opts.vol;
    const atk = opts.attack == null ? 0.01 : opts.attack;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(atk + 0.02, opts.release || dur));
    let node = o;
    if (opts.filter) {
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.filter;
      o.connect(f); node = f;
    }
    node.connect(g); g.connect(opts.bus || sfxBus);
    o.start(t0); o.stop(t0 + Math.max(dur, opts.release || 0) + 0.05);
  }
  function noise(dur, opts = {}) {
    if (!ensureAudio()) return;
    const t0 = ac.currentTime + (opts.when || 0);
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = opts.filterType || 'bandpass';
    f.frequency.setValueAtTime(opts.freq || 1500, t0);
    if (opts.freqTo) f.frequency.exponentialRampToValueAtTime(opts.freqTo, t0 + dur);
    f.Q.value = opts.q || 1;
    const g = ac.createGain();
    g.gain.setValueAtTime(opts.vol || 0.3, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(sfxBus);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  // Pentatonic C major: any sequence of these sounds nice together.
  const PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86];

  C.audio = { ensure: ensureAudio, tone, noise, mtof, PENTA };

  C.sfx = {
    /** Soft click when moving the highlight. */
    tick() { tone(1400, 0.05, { type: 'sine', vol: 0.08 }); },
    /** Happy "correct" bell. */
    ding() { tone(988, 0.5, { type: 'sine', vol: 0.3 }); tone(1480, 0.7, { type: 'sine', vol: 0.2, when: 0.09 }); },
    /** Gentle, never-scary "try again" boop. */
    oops() { tone(392, 0.18, { type: 'triangle', vol: 0.25, slideTo: 370 }); tone(330, 0.3, { type: 'triangle', vol: 0.25, when: 0.18, slideTo: 300 }); },
    /** Balloon / bubble pop. */
    pop() { noise(0.12, { freq: 1800, q: 0.8, vol: 0.5 }); tone(900, 0.08, { type: 'sine', vol: 0.25, slideTo: 200 }); },
    /** Cartoon spring. */
    boing() { tone(180, 0.35, { type: 'sine', vol: 0.3, slideTo: 520, vibrato: 30 }); },
    /** Air swoosh (things flying). */
    whoosh() { noise(0.35, { freq: 400, freqTo: 3000, q: 2, vol: 0.25 }); },
    /** Toss something upward. */
    toss() { tone(300, 0.18, { type: 'sine', vol: 0.2, slideTo: 900 }); },
    /** Crunchy munch. */
    chomp() { noise(0.07, { freq: 700, q: 0.7, vol: 0.4 }); noise(0.07, { freq: 600, q: 0.7, vol: 0.35, when: 0.12 }); },
    /** Clown-car horn: honk honk. */
    honk() {
      tone(330, 0.16, { type: 'sawtooth', vol: 0.18, filter: 1400 });
      tone(415, 0.16, { type: 'sawtooth', vol: 0.12, filter: 1400 });
      tone(330, 0.2, { type: 'sawtooth', vol: 0.18, filter: 1400, when: 0.22 });
      tone(415, 0.2, { type: 'sawtooth', vol: 0.12, filter: 1400, when: 0.22 });
    },
    /** Elephant trumpet. */
    trumpet() { tone(260, 0.7, { type: 'sawtooth', vol: 0.18, slideTo: 520, vibrato: 18, filter: 2200, attack: 0.05 }); },
    /** Drum roll for `dur` seconds. */
    drumroll(dur = 1.2) {
      for (let t = 0; t < dur; t += 0.05) noise(0.06, { freq: 900, q: 0.5, vol: 0.08 + 0.12 * (t / dur), when: t });
    },
    /** Ta-da! */
    fanfare() {
      [72, 76, 79].forEach((m, i) => tone(mtof(m), 0.16, { type: 'square', vol: 0.09, when: i * 0.12, filter: 3000 }));
      [72, 76, 79, 84].forEach((m) => tone(mtof(m), 0.9, { type: 'square', vol: 0.07, when: 0.38, filter: 3000 }));
      tone(mtof(48), 0.9, { type: 'triangle', vol: 0.3, when: 0.38 });
    },
    /** Musical note for number n (1-based). Pentatonic, so it always sounds good. */
    note(n, opts = {}) {
      const m = PENTA[(Math.max(1, n) - 1) % PENTA.length];
      tone(mtof(m), 0.5, Object.assign({ type: 'triangle', vol: 0.28 }, opts));
      tone(mtof(m + 12), 0.25, Object.assign({ type: 'sine', vol: 0.08 }, opts));
    },
    /** A short twinkly sparkle. */
    sparkle() { [84, 88, 91, 96].forEach((m, i) => tone(mtof(m), 0.25, { type: 'sine', vol: 0.12, when: i * 0.06 })); },
    /** Footstep / small bump. */
    step() { tone(160, 0.08, { type: 'sine', vol: 0.25, slideTo: 90 }); },
  };

  /* ---- background music: an original little circus waltz (3/4) ---- */
  const MEL = [ // [midi|null, beats] — 16 bars of 3 beats
    [79, 1], [76, 1], [72, 1], [76, .5], [77, .5], [79, 1], [79, 1],
    [77, 1], [74, 1], [71, 1], [74, .5], [76, .5], [77, 2],
    [77, 1], [74, 1], [71, 1], [67, 1], [71, 1], [74, 1],
    [76, 1], [72, 1], [67, 1], [72, 2], [null, 1],
    [81, 1], [77, 1], [72, 1], [81, .5], [79, .5], [77, 1], [81, 1],
    [79, 1], [76, 1], [72, 1], [76, .5], [77, .5], [79, 2],
    [77, 1], [76, 1], [74, 1], [79, 1], [77, 1], [74, 1],
    [76, .5], [74, .5], [72, 1], [76, 1], [72, 2], [null, 1],
  ];
  const CH = { C: [48, [60, 64, 67]], G: [43, [59, 62, 65]], F: [41, [60, 65, 69]] };
  const BARS = 'CCGGGGCCFFCCGGCC'.split('');
  let music = { on: false, timer: null, next: 0, beat: 0, mi: 0, mBeat: 0 };
  const BEAT = 60 / 152;
  function scheduleMusic() {
    while (music.next < ac.currentTime + 0.25) {
      const t = music.next - ac.currentTime;
      const bar = Math.floor(music.beat / 3) % 16, b = music.beat % 3;
      const [bass, chord] = CH[BARS[bar]];
      if (b === 0) tone(mtof(bar % 2 ? bass + 7 : bass), BEAT * 0.9, { type: 'triangle', vol: 0.35, when: t, bus: musicBus });
      else chord.forEach((m) => tone(mtof(m), BEAT * 0.4, { type: 'square', vol: 0.035, when: t, filter: 1800, bus: musicBus }));
      // melody notes that start within this beat
      while (music.mBeat < music.beat + 1) {
        const [m, len] = MEL[music.mi];
        const off = (music.mBeat - music.beat) * BEAT;
        if (m) tone(mtof(m), len * BEAT * 0.85, { type: 'triangle', vol: 0.22, when: t + off, bus: musicBus });
        music.mBeat += len; music.mi++;
        if (music.mi >= MEL.length) { music.mi = 0; }
      }
      music.beat++;
      if (music.beat % 48 === 0) { music.mBeat = music.beat; music.mi = 0; }
      music.next += BEAT;
    }
  }
  C.music = {
    start() {
      if (!C.settings.music || !ensureAudio() || music.on) return;
      music.on = true; music.next = ac.currentTime + 0.1; music.beat = 0; music.mi = 0; music.mBeat = 0;
      musicBus.gain.cancelScheduledValues(ac.currentTime);
      musicBus.gain.setTargetAtTime(0.32, ac.currentTime, 0.4);
      music.timer = setInterval(scheduleMusic, 60);
    },
    stop() {
      if (!music.on) return;
      music.on = false; clearInterval(music.timer);
      musicBus.gain.setTargetAtTime(0, ac.currentTime, 0.15);
    },
    get playing() { return music.on; },
  };

  /* ------------------------------------------------------------------ *
   * Speech (Web Speech API) + on-screen caption
   * ------------------------------------------------------------------ */
  let voice = null;
  const VOICE_PREFS = ['Samantha', 'Google US English', 'Microsoft Ava', 'Microsoft Jenny', 'Microsoft Aria',
    'Karen', 'Moira', 'Tessa', 'Google UK English Female', 'Serena', 'Victoria'];
  function pickVoice() {
    if (!window.speechSynthesis) return;
    const vs = speechSynthesis.getVoices();
    if (!vs.length) return;
    for (const p of VOICE_PREFS) {
      const v = vs.find((x) => x.name.includes(p) && /^en/i.test(x.lang));
      if (v) { voice = v; return; }
    }
    voice = vs.find((x) => /^en[-_]US/i.test(x.lang)) || vs.find((x) => /^en/i.test(x.lang)) || null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  let captionTimer = null;
  function showCaption(text) {
    const cap = document.getElementById('caption');
    if (!cap) return;
    // In games the caption would cover play pieces at the bottom; only show it there when the voice is off.
    if (document.body.classList.contains('in-game') && C.settings.voice && window.speechSynthesis) return;
    cap.textContent = text;
    cap.classList.add('show');
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => cap.classList.remove('show'), 2500 + text.length * 60);
  }
  /**
   * Speak text out loud. Resolves when finished (or after a safety timeout).
   * opts: { interrupt=true, rate=0.95, pitch=1.15, caption=true }
   */
  C.say = function (text, opts = {}) {
    const { interrupt = true, rate = 0.95, pitch = 1.15, caption = true } = opts;
    if (caption) showCaption(text);
    return new Promise((resolve) => {
      const fallbackMs = 400 + text.length * 65;
      if (!C.settings.voice || !window.speechSynthesis) { setTimeout(resolve, Math.min(fallbackMs, 2600)); return; }
      if (interrupt) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.lang = (voice && voice.lang) || 'en-US';
      u.rate = rate; u.pitch = pitch;
      let done = false;
      const t0 = Date.now();
      const finish = () => {
        if (done) return;
        done = true; clearTimeout(safety);
        // If speech failed or ended suspiciously fast (no voices, blocked autoplay…), keep the pacing
        // a child would get from real speech instead of racing ahead.
        const left = fallbackMs - (Date.now() - t0);
        if (Date.now() - t0 < 250 && left > 0) setTimeout(resolve, Math.min(left, 2600)); else resolve();
      };
      const safety = setTimeout(finish, 2500 + text.length * 110);
      u.onend = finish; u.onerror = (ev) => { if (ev && ev.error === 'interrupted') { done = true; clearTimeout(safety); resolve(); } else finish(); };
      // Chrome sometimes needs a tick after cancel()
      setTimeout(() => speechSynthesis.speak(u), interrupt ? 30 : 0);
    });
  };
  C.hush = () => { if (window.speechSynthesis) speechSynthesis.cancel(); };

  C.PRAISE = ['Great job!', 'You got it!', 'Amazing!', 'Super counting!', 'Wow, yes!', 'Hooray!',
    'Fantastic!', "You're a star!", 'Woo-hoo!', 'Brilliant!', 'Awesome!', 'That\'s right!'];
  C.OOPS = ["Hmm, let's try again!", 'Almost! Try again.', "Oopsie! Let's count again.", 'Not quite. You can do it!',
    'Good try! One more time.'];

  /* ------------------------------------------------------------------ *
   * Confetti (canvas overlay)
   * ------------------------------------------------------------------ */
  const COLORS = ['#ff4d6d', '#ffc93c', '#3a86ff', '#2ec4b6', '#8338ec', '#ff8fab', '#06d6a0', '#fb8500'];
  let parts = [], rafId = null, cv, cx;
  function confettiLoop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    const dpr = window.devicePixelRatio || 1;
    parts = parts.filter((p) => p.life > 0 && p.y < cv.height / dpr + 40);
    for (const p of parts) {
      p.vy += 0.22; p.vx *= 0.99; p.vy *= 0.99;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      cx.save();
      cx.translate(p.x * dpr, p.y * dpr); cx.rotate(p.rot);
      cx.globalAlpha = Math.min(1, p.life / 30);
      cx.fillStyle = p.c;
      if (p.shape === 0) cx.fillRect(-p.s * dpr, -p.s * dpr * 0.5, p.s * 2 * dpr, p.s * dpr);
      else if (p.shape === 1) { cx.beginPath(); cx.arc(0, 0, p.s * dpr * 0.8, 0, Math.PI * 2); cx.fill(); }
      else { star(cx, p.s * dpr * 1.3); }
      cx.restore();
    }
    rafId = parts.length ? requestAnimationFrame(confettiLoop) : null;
    if (!parts.length) cx.clearRect(0, 0, cv.width, cv.height);
  }
  function star(c, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r, a = (Math.PI / 5) * i - Math.PI / 2;
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath(); c.fill();
  }
  /** Burst of confetti. opts: { x, y (px, default screen center), count=60, power=1 } */
  C.confetti = function (opts = {}) {
    cv = cv || document.getElementById('confetti');
    if (!cv) return;
    cx = cx || cv.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== innerWidth * dpr) { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    const x = opts.x == null ? innerWidth / 2 : opts.x;
    const y = opts.y == null ? innerHeight / 2 : opts.y;
    const n = opts.count || 60, pw = opts.power || 1;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (3 + Math.random() * 9) * pw;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6 * pw, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        s: 4 + Math.random() * 5, c: C.pick(COLORS), shape: C.rand(0, 2), life: 90 + C.rand(0, 60) });
    }
    if (!rafId) rafId = requestAnimationFrame(confettiLoop);
  };
  /** Confetti rain from the top of the screen. */
  C.confettiRain = function (count = 160) {
    for (let i = 0; i < 8; i++) setTimeout(() => C.confetti({ x: Math.random() * innerWidth, y: -10, count: count / 8, power: 0.6 }), i * 120);
  };

  /* ------------------------------------------------------------------ *
   * Adaptive difficulty: per-game "biggest number" that grows with success
   * ------------------------------------------------------------------ */
  C.skill = function (id, cfg = {}) {
    const min = cfg.min || 2, max = cfg.max || 10, start = cfg.start || 3;
    const key = 'skill.' + id;
    const s = C.store.get(key, { level: start, streak: 0, miss: 0, total: 0 });
    const save = () => C.store.set(key, s);
    // The grown-ups "start at" setting is a floor: levels never drop below it.
    const floor = () => Math.max(min, Math.min(max, C.settings.startLevel || min));
    const level = () => Math.max(s.level, floor());
    return {
      /** Current biggest number to use (respects the grown-ups floor and cap). */
      get max() { return Math.max(min, Math.min(level(), max, C.settings.maxCap)); },
      get min() { return min; },
      /** Right answers in a row right now (resets on a miss or when the level goes up). */
      get streak() { return s.streak; },
      /** Right answers ever in this game (never goes down). Handy for slowly unlocking harder modes. */
      get total() { return s.total || 0; },
      right() {
        s.level = level(); s.streak++; s.miss = 0; s.total = (s.total || 0) + 1;
        if (s.streak >= 3 && s.level < max) { s.level++; s.streak = 0; }
        save();
      },
      wrong() {
        s.level = level(); s.miss++; s.streak = 0;
        if (s.miss >= 2 && s.level > floor()) { s.level--; s.miss = 0; }
        save();
      },
    };
  };

  /* ------------------------------------------------------------------ *
   * Sums (single-digit adding and taking away)
   * ------------------------------------------------------------------ */
  /** Which operations the grown-ups allow: [] (counting only), ['+'] or ['+', '-']. */
  C.mathOps = () => (C.settings.math === 'off' ? [] : C.settings.math === 'add' ? ['+'] : ['+', '-']);
  /** True if sums are switched on. Games with a counting mode should fall back to it when this is false. */
  C.mathOn = () => C.mathOps().length > 0;
  /**
   * Make a random sum. Every number in it (a, b and the answer) is between 1 and `max`,
   * so number keys 1–9 and 0 (= 10) can always type the answer.
   * opts: { max=10, op: '+'|'-' (default: random from C.mathOps(), or '+' if sums are off),
   *         avoid: a previous problem not to repeat, minAnswer=1 }
   * Returns { a, b, op, answer, text: '3 + 2', spoken: 'three plus two', spokenTake: 'three take away two' }.
   * Note: '+' needs max >= 2, '-' needs max >= 2 too (2 - 1 = 1).
   */
  C.makeSum = function (opts = {}) {
    const max = Math.max(2, Math.min(10, opts.max || 10));
    const ops = C.mathOps();
    const op = opts.op || (ops.length ? C.pick(ops) : '+');
    const minAns = Math.max(1, opts.minAnswer || 1);
    let p;
    for (let tries = 0; tries < 30; tries++) {
      if (op === '+') {
        const answer = C.rand(Math.max(2, minAns), max);
        const a = C.rand(1, answer - 1);
        p = { a, b: answer - a, op, answer };
      } else {
        const a = C.rand(Math.max(2, minAns + 1), max);
        const b = C.rand(1, a - minAns);
        p = { a, b, op, answer: a - b };
      }
      const av = opts.avoid;
      if (!av || av.a !== p.a || av.b !== p.b || av.op !== p.op) break;
    }
    const sym = p.op === '+' ? '+' : '−';
    p.text = `${p.a} ${sym} ${p.b}`;
    p.spoken = `${C.numberWord(p.a)} ${p.op === '+' ? 'plus' : 'minus'} ${C.numberWord(p.b)}`;
    p.spokenTake = `${C.numberWord(p.a)} ${p.op === '+' ? 'and' : 'take away'} ${C.numberWord(p.b)}`;
    return p;
  };
  /**
   * HTML for a big chunky equation card, e.g. "3 + 2 = ?". Uses the shared .equation classes in style.css.
   * opts: { answer: show the answer instead of "?" (true) or a custom string, className: extra classes }
   */
  C.equationHTML = function (p, opts = {}) {
    const sym = p.op === '+' ? '+' : '−';
    const ans = opts.answer === true ? String(p.answer) : (opts.answer != null && opts.answer !== false ? String(opts.answer) : '?');
    const known = ans !== '?';
    return `<div class="equation ${opts.className || ''}">` +
      `<span class="eq-num">${p.a}</span><span class="eq-op ${p.op === '+' ? 'eq-plus' : 'eq-minus'}">${sym}</span>` +
      `<span class="eq-num">${p.b}</span><span class="eq-op eq-eq">=</span>` +
      `<span class="eq-ans${known ? ' eq-known' : ''}">${ans}</span></div>`;
  };

  /* ------------------------------------------------------------------ *
   * Stickers (the big reward)
   * ------------------------------------------------------------------ */
  C.STICKERS = ['🦁', '🐯', '🐘', '🦒', '🐵', '🐧', '🦄', '🐙', '🦋', '🐢', '🦊', '🐼', '🐨', '🐸', '🦓', '🦩', '🐳',
    '🦖', '🐝', '🐞', '🌈', '🚀', '🍦', '🎂', '⭐', '🎈', '🍭', '🎪', '🎠', '🎡', '🦕', '🐬', '🦔', '🐿️', '🦜', '🍩'];
  C.stickers = {
    list() { return C.store.get('stickers', []); },
    award() {
      const have = C.stickers.list();
      const left = C.STICKERS.filter((s) => !have.includes(s));
      const s = C.pick(left.length ? left : C.STICKERS);
      have.push(s); C.store.set('stickers', have);
      return s;
    },
  };

  /* ------------------------------------------------------------------ *
   * Key + pointer "choice" helper used by menus and games
   * ------------------------------------------------------------------ */
  /**
   * Let the player pick one of several big buttons.
   *  - Arrow keys move the glowing highlight, Space/Enter picks it.
   *  - Number keys pick the button whose `values[i]` equals that number (if `values` given).
   *  - Hovering with the trackpad moves the highlight; clicking picks.
   * Returns { promise, cancel }. Promise resolves with the chosen index.
   * opts: { buttons: HTMLElement[], values?: number[], start=0, layer (key layer to attach to),
   *         onFocus?(index), noHighlight?: bool }
   */
  C.makeChoice = function (opts) {
    const { buttons, values, layer } = opts;
    let idx = Math.min(opts.start || 0, buttons.length - 1);
    let done = false, resolveFn;
    const promise = new Promise((r) => (resolveFn = r));
    const setFocus = (i, quiet) => {
      if (i === idx && buttons[i].classList.contains('is-focused')) return;
      idx = i;
      buttons.forEach((b, j) => b.classList.toggle('is-focused', j === idx));
      if (!quiet) C.sfx.tick();
      if (opts.onFocus) opts.onFocus(idx);
    };
    if (!opts.noHighlight) { buttons.forEach((b, j) => b.classList.toggle('is-focused', j === idx)); }
    buttons.forEach((b) => b.classList.add('choice'));
    const finish = (i) => {
      if (done) return;
      done = true; cleanup();
      buttons.forEach((b) => b.classList.remove('is-focused'));
      resolveFn(i);
    };
    const onKey = (e) => {
      if (done) return false;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowUp') { setFocus((idx - 1 + buttons.length) % buttons.length); return true; }
      if (k === 'ArrowRight' || k === 'ArrowDown') { setFocus((idx + 1) % buttons.length); return true; }
      if (C.isGo(e)) { setFocus(idx, true); finish(idx); return true; }
      const n = C.keyNumber(e);
      if (n != null && values) {
        const j = values.indexOf(n);
        if (j >= 0) { setFocus(j, true); finish(j); return true; }
      }
      return false;
    };
    const handlers = buttons.map((b, j) => {
      const enter = () => !done && setFocus(j);
      const click = (ev) => { ev.preventDefault(); if (!done) { setFocus(j, true); finish(j); } };
      b.addEventListener('pointerenter', enter);
      b.addEventListener('click', click);
      return { b, enter, click };
    });
    const unKey = layer.push(onKey);
    function cleanup() {
      unKey();
      handlers.forEach(({ b, enter, click }) => { b.removeEventListener('pointerenter', enter); b.removeEventListener('click', click); });
    }
    return { promise, cancel: () => { if (!done) { done = true; cleanup(); } }, get index() { return idx; } };
  };

  /* ------------------------------------------------------------------ *
   * Key layers: one global keydown listener, routed to the active layer.
   * A handler returns true if it used the key. Newest handler goes first.
   * ------------------------------------------------------------------ */
  C.keyLayer = function () {
    const hs = [];
    return {
      push(fn) { hs.unshift(fn); return () => { const i = hs.indexOf(fn); if (i >= 0) hs.splice(i, 1); }; },
      dispatch(e) { for (const h of hs.slice()) { if (h(e) === true) return true; } return false; },
      clear() { hs.length = 0; },
    };
  };

  /* ------------------------------------------------------------------ *
   * Game registry
   * ------------------------------------------------------------------ */
  C.games = [];
  /**
   * Register a game:
   * {
   *   id: 'balloons', title: 'Balloon Pop', icon: '🎈' (or SVG string), color: '#ff4d6d',
   *   intro: 'Pop the balloon with the right number!'  // spoken on menu focus
   *   start(ctx) { ... }   // async ok. ctx is described in main.js (makeCtx)
   * }
   */
  C.registerGame = (g) => C.games.push(g);
})();
