/* Music Parade — "press a number, get a parade".
 * The gentlest game: almost free play. Press organ key N (or number key N, or arrows + Space)
 * and N animals march in one at a time, each with a note, a number badge and a spoken count.
 * Then the big numeral appears, everybody hops, and the parade marches off.
 * Gentle goal layer: Pip asks for a number; matching it earns a carrot. There are no wrong answers.
 */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e';

  const KEY_COLORS = ['#ff4d6d', '#fb8500', '#ffc93c', '#06d6a0', '#2ec4b6', '#3a86ff', '#5a6cff', '#8338ec', '#c74fe0', '#ff6fae'];
  const ANIMALS = ['🦁', '🐻', '🐵', '🐯', '🐼', '🦊', '🐸', '🐷', '🐨', '🐮', '🐶', '🐱', '🐧', '🦄', '🐔', '🐹', '🐭'];
  const PROPS = ['🚩', '🎺', '🥁', '🎷', '🎈', '🎻', '🌟', '🎸', '🔔', '🎀'];
  const JACKETS = ['#e63946', '#3a86ff', '#2ec4b6', '#8338ec', '#fb8500', '#06d6a0', '#ff6fae', '#5a6cff'];
  const HATS = ['#ffc93c', '#ff4d6d', '#3a86ff', '#06d6a0', '#ff6fae', '#8338ec', '#fb8500'];

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------------- little SVG parts ---------------- */
  function hatSVG(col, kind) {
    if (kind === 0) { // party cone with stripes + pompom
      return `<svg class="mp-hat" viewBox="0 0 60 64" aria-hidden="true">
        <path d="M30 6 L50 58 Q30 66 10 58 Z" fill="${col}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M22 28 L40 32 M16 44 L45 48" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
        <circle cx="30" cy="7" r="7" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      </svg>`;
    }
    // marching-band shako with a plume
    return `<svg class="mp-hat" viewBox="0 0 60 64" aria-hidden="true">
      <path d="M30 22 Q24 6 32 2 Q40 8 30 22Z" fill="#fff" stroke="${INK}" stroke-width="3"/>
      <rect x="15" y="22" width="30" height="32" rx="5" fill="${col}" stroke="${INK}" stroke-width="4"/>
      <rect x="15" y="44" width="30" height="7" fill="#ffc93c" stroke="${INK}" stroke-width="2.5"/>
      <path d="M8 58 Q30 50 52 58 Q30 64 8 58Z" fill="${INK}"/>
    </svg>`;
  }
  function bodySVG(col) {
    return `<svg class="mp-body" viewBox="0 0 100 74" aria-hidden="true">
      <g class="mp-leg mp-leg-l"><rect x="30" y="40" width="15" height="26" rx="5" fill="${INK}"/><ellipse cx="36" cy="68" rx="12" ry="6" fill="${INK}"/></g>
      <g class="mp-leg mp-leg-r"><rect x="55" y="40" width="15" height="26" rx="5" fill="${INK}"/><ellipse cx="64" cy="68" rx="12" ry="6" fill="${INK}"/></g>
      <rect x="16" y="2" width="68" height="50" rx="22" fill="${col}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M26 8 L74 46" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
      <circle cx="40" cy="36" r="3.6" fill="#ffc93c" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="60" cy="18" r="3.6" fill="#ffc93c" stroke="${INK}" stroke-width="1.8"/>
    </svg>`;
  }
  const DRUM = `<svg class="mp-drum" viewBox="0 0 120 100" aria-hidden="true">
    <g class="mp-stick mp-stick-l"><line x1="40" y1="30" x2="8" y2="-6" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><line x1="40" y1="30" x2="8" y2="-6" stroke="#f1c27d" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="30" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
    <g class="mp-stick mp-stick-r"><line x1="80" y1="30" x2="112" y2="-6" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><line x1="80" y1="30" x2="112" y2="-6" stroke="#f1c27d" stroke-width="3.5" stroke-linecap="round"/><circle cx="80" cy="30" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
    <rect x="12" y="34" width="96" height="56" rx="8" fill="#e63946" stroke="${INK}" stroke-width="5"/>
    <path d="M14 42 L36 84 L60 42 L84 84 L106 42" fill="none" stroke="#ffc93c" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="60" cy="36" rx="48" ry="12" fill="#fffaf0" stroke="${INK}" stroke-width="5"/>
    <rect x="10" y="84" width="100" height="10" rx="5" fill="#ffc93c" stroke="${INK}" stroke-width="4"/>
  </svg>`;
  const SWAG = (() => {
    // one long garland of flags draped in 3 swags
    const cols = ['#ffc93c', '#3a86ff', '#2ec4b6', '#ff6fae', '#06d6a0', '#fb8500', '#8338ec'];
    let flags = '';
    const W = 1200, swags = 3, per = 9;
    let k = 0;
    for (let s = 0; s < swags; s++) {
      const x0 = (W / swags) * s, x1 = x0 + W / swags;
      for (let i = 0; i < per; i++) {
        const t = (i + 0.5) / per;
        const x = x0 + (x1 - x0) * t;
        const y = 6 + 34 * 4 * t * (1 - t);
        flags += `<path d="M${x - 13} ${y} L${x + 13} ${y} L${x} ${y + 28}Z" fill="${cols[k++ % cols.length]}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
      }
    }
    let path = '';
    for (let s = 0; s < swags; s++) { const x0 = (W / swags) * s; path += `M${x0} 4 Q${x0 + W / swags / 2} 72 ${x0 + W / swags} 4 `; }
    return `<svg class="mp-swag" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="none" stroke="${INK}" stroke-width="3"/>${flags}</svg>`;
  })();

  C.registerGame({
    id: 'parade', title: 'Music Parade', icon: '🥁', color: '#8338ec',
    intro: 'Press a number and make a parade!',
    skill: { start: 3, min: 2, max: 10 },

    async start(ctx) {
      const stage = ctx.stage;
      stage.innerHTML = '';
      const root = C.el('div', 'mp-root');
      root.innerHTML = `
        ${SWAG}
        <div class="mp-stars">${'<span>★</span>'.repeat(9)}</div>
        <div class="mp-big"><div class="mp-burst"></div><div class="mp-big-num"></div><div class="mp-big-word"></div></div>
        <div class="mp-host">
          <div class="mp-ask bubble"><span class="mp-ask-num"></span></div>
          <div class="mp-pipwrap">${C.pip({ size: 170, mood: 'happy', className: 'pip-bounce' })}${DRUM}</div>
        </div>
        <div class="mp-route">
          <div class="mp-carpet"></div>
          <div class="mp-lane"></div>
          <div class="mp-gate"><div class="mp-gate-flap"></div></div>
        </div>
        <div class="mp-organ"><div class="mp-organ-base"></div><div class="mp-keys"></div></div>`;
      stage.appendChild(root);

      const lane = root.querySelector('.mp-lane');
      const route = root.querySelector('.mp-route');
      const big = root.querySelector('.mp-big');
      const bigNum = root.querySelector('.mp-big-num');
      const bigWord = root.querySelector('.mp-big-word');
      const pipEl = root.querySelector('.pip');
      const drumEl = root.querySelector('.mp-drum');
      const ask = root.querySelector('.mp-ask');
      const askNum = root.querySelector('.mp-ask-num');
      const keysEl = root.querySelector('.mp-keys');

      /* ---------- the number organ ---------- */
      const keys = [];
      for (let n = 1; n <= 10; n++) {
        const k = C.el('button', 'mp-key');
        k.style.setProperty('--mp-kc', KEY_COLORS[n - 1]);
        k.style.height = (66 + (n - 1) * 3.8) + '%';
        let dots = '';
        for (let d = 0; d < n; d++) dots += '<i></i>';
        k.innerHTML = `<span class="mp-key-in"><span class="mp-key-num">${n}</span><span class="mp-key-dots">${dots}</span></span>`;
        k.setAttribute('aria-label', String(n));
        keysEl.appendChild(k);
        keys.push(k);
      }
      let focus = 0;
      const setFocus = (i, quiet) => {
        if (i === focus && keys[i].classList.contains('is-focused')) return;
        focus = i;
        keys.forEach((k, j) => k.classList.toggle('is-focused', j === focus));
        if (!quiet) C.sfx.tick();
      };
      keys.forEach((k) => k.classList.add('choice'));
      setFocus(0, true);
      keys.forEach((k, i) => {
        k.addEventListener('pointerenter', () => setFocus(i));
        k.addEventListener('click', (e) => { e.preventDefault(); setFocus(i, true); press(i + 1); });
      });
      const bumpKey = (n) => {
        const inner = keys[n - 1].querySelector('.mp-key-in');
        inner.classList.remove('mp-pressed'); void inner.offsetWidth; inner.classList.add('mp-pressed');
      };
      const setHint = (n) => keys.forEach((k, j) => k.classList.toggle('mp-hint', j + 1 === n));

      /* ---------- layout (animal size + slot spacing from the stage size) ---------- */
      let A = 90; // animal face size (px)
      const layout = () => {
        const h = stage.clientHeight || 700;
        A = Math.round(Math.max(62, Math.min(100, h * 0.13)));
        root.style.setProperty('--mp-a', A + 'px');
      };
      layout();
      const onResize = () => layout();
      window.addEventListener('resize', onResize);
      ctx.addCleanup(() => window.removeEventListener('resize', onResize));

      const laneW = () => lane.clientWidth || stage.clientWidth || 1200;
      const animalW = () => A * 1.1;
      const slots = (n) => {
        const W = laneW(), aw = animalW();
        const s = Math.min(A * 1.45, (W - 150 - aw) / Math.max(1, n - 1 || 1));
        const total = (n - 1) * s;
        const out = [];
        for (let j = 0; j < n; j++) out.push(W / 2 - total / 2 + j * s - aw / 2 + 30);
        return out;
      };

      /* ---------- sounds ---------- */
      let stickSide = 0;
      const drum = (vol = 1) => {
        C.audio.tone(120, 0.14, { type: 'sine', vol: 0.32 * vol, slideTo: 55 });
        C.audio.noise(0.05, { freq: 2600, q: 0.7, vol: 0.05 * vol });
        stickSide = 1 - stickSide;
        drumEl.classList.remove('mp-hit-l', 'mp-hit-r'); void drumEl.offsetWidth;
        drumEl.classList.add(stickSide ? 'mp-hit-l' : 'mp-hit-r');
      };
      const flourish = (n) => {
        const base = Math.min(n, 7);
        [0, 1, 2, 3, 4].forEach((i) => ctx.setTimeout(() => C.sfx.note(base + i, { vol: 0.2 }), i * 85));
        ctx.setTimeout(() => { C.sfx.note(base + 5); C.sfx.note(base + 2, { vol: 0.15 }); C.sfx.sparkle(); }, 460);
      };

      /* ---------- the animals ---------- */
      let animals = []; // { el, x }
      const place = (a, x, dur, ease, delay) => {
        a.x = x;
        a.el.style.transition = dur ? `transform ${dur}s ${ease || 'ease-in-out'} ${delay || 0}s` : 'none';
        a.el.style.transform = `translateX(${x}px)`;
      };
      const makeAnimal = (face, i) => {
        const el = C.el('div', 'mp-animal');
        const hat = hatSVG(HATS[(i * 3 + C.rand(0, 6)) % HATS.length], C.rand(0, 1));
        el.innerHTML = `
          <div class="mp-shadow"></div>
          <div class="mp-hopper" style="animation-delay:${-(i % 2) * 0.17}s">
            <div class="mp-badge"></div>
            ${hat}
            <div class="mp-face">${face}</div>
            ${bodySVG(JACKETS[(i + C.rand(0, 7)) % JACKETS.length])}
            <span class="mp-prop">${C.pick(PROPS)}</span>
          </div>`;
        lane.appendChild(el);
        const a = { el, x: 0 };
        place(a, -animalW() - 60, 0);
        return a;
      };
      const setWalking = (list, on) => list.forEach((a) => a.el.classList.toggle('mp-walking', on));

      /** Whisk every animal still on the route off to the right, then remove them all. */
      const clearRoute = () => {
        big.classList.remove('mp-show');
        const els = [...lane.querySelectorAll('.mp-animal')];
        animals = [];
        if (!els.length) return Promise.resolve();
        C.sfx.whoosh();
        const W = laneW();
        els.forEach((el) => {
          el.classList.add('mp-walking', 'mp-scurry');
          el.style.transition = 'transform .4s ease-in, opacity .4s ease-in';
          el.style.transform = `translateX(${W + 250}px)`;
          el.style.opacity = '0';
        });
        ctx.setTimeout(() => els.forEach((el) => el.remove()), 450);
        return ctx.wait(320);
      };

      /** Normal happy exit: the whole parade marches off to the right, drum beating. */
      const marchOff = () => {
        const list = animals; animals = [];
        if (!list.length) return;
        const W = laneW();
        let maxT = 0;
        list.forEach((a, i) => {
          const dist = W + 200 - a.x;
          const dur = dist / 400;
          const delay = (list.length - 1 - i) * 0; // whole line moves together
          maxT = Math.max(maxT, dur + delay);
          a.el.classList.add('mp-walking');
          place(a, W + 200, dur, 'linear', delay);
        });
        for (let t = 0; t < Math.min(maxT, 3); t += 0.42) ctx.setTimeout(() => drum(0.6), t * 1000);
        ctx.setTimeout(() => big.classList.remove('mp-show'), 900);
        ctx.setTimeout(() => list.forEach((a) => a.el.remove()), (maxT + 0.2) * 1000);
      };

      /* ---------- cancellable parade runs ---------- */
      const makeToken = () => {
        let res; const p = new Promise((r) => (res = r));
        return { cancelled: false, p, cancel() { if (!this.cancelled) { this.cancelled = true; res('cancel'); } } };
      };
      const race = (tok, prom) => Promise.race([prom, tok.p]);

      let token = null, locked = false, pending = null, waiter = null, busy = false;
      let lastAction = performance.now(), idleNudges = 0;

      function press(n) {
        lastAction = performance.now();
        if (locked) return;
        bumpKey(n);
        C.sfx.note(n, { vol: 0.18 });
        pending = n;
        if (token) token.cancel();
        if (waiter) { const w = waiter; waiter = null; w(); }
      }
      const nextPress = () => new Promise((r) => {
        if (pending != null) { const n = pending; pending = null; r(n); return; }
        waiter = () => { const n = pending; pending = null; r(n); };
      });

      ctx.onKey((e) => {
        const n = C.keyNumber(e);
        if (n != null) { setFocus(n - 1, true); press(n); return true; }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { lastAction = performance.now(); setFocus((focus + 9) % 10); return true; }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { lastAction = performance.now(); setFocus((focus + 1) % 10); return true; }
        if (C.isGo(e)) { press(focus + 1); return true; }
        return false;
      });

      /* ---------- Pip's request ---------- */
      let target = 0, misses = 0;
      const askLine = (n) => `Can you make a parade of ${C.numberWord(n)}?`;
      const showAsk = (n, spoken) => {
        askNum.textContent = n;
        ask.classList.remove('mp-ask-pop'); void ask.offsetWidth; ask.classList.add('mp-ask-pop');
        return ctx.prompt(`Make a parade of ${n}!`, { spoken: spoken || askLine(n), repeat: () => C.say(askLine(n)) });
      };
      const newRequest = (first) => {
        const max = Math.max(2, ctx.skill.max);
        let n;
        do { n = C.rand(1, max); } while (n === target && max > 1);
        target = n; misses = 0; idleNudges = 0; setHint(0);
        C.pipMood(pipEl, 'happy');
        lastAction = performance.now();
        return showAsk(n, first ? `Let's have a parade! Press a number. ${askLine(n)}` : askLine(n));
      };
      ask.addEventListener('click', () => { lastAction = performance.now(); C.say(askLine(target)); C.pipAnim(pipEl, 'pip-jump'); });

      // Gentle idle nudge: repeat the request; after a couple of nudges, the right key starts to glow.
      ctx.setInterval(() => {
        if (busy || locked || !target) return;
        if (performance.now() - lastAction < 15000) return;
        lastAction = performance.now();
        idleNudges++;
        if (idleNudges >= 2) setHint(target);
        C.pipAnim(pipEl, 'pip-jump');
        ctx.say(idleNudges >= 2 ? `${askLine(target)} Look, it's bouncing!` : askLine(target));
      }, 1000);

      /* ---------- one parade ---------- */
      async function runParade(n) {
        const tok = token = makeToken();
        busy = true;
        await clearRoute();
        if (tok.cancelled) return;
        C.pipMood(pipEl, 'happy');
        pipEl.classList.add('pip-dance');

        const faces = C.shuffle(ANIMALS).slice(0, n);
        const pos = slots(n);
        const D = 0.65;
        let saying = Promise.resolve();
        for (let i = 0; i < n; i++) {
          // everybody already in the parade takes one step forward; the new animal marches in
          const a = makeAnimal(faces[i], i);
          void a.el.offsetWidth;
          const line = [a].concat(animals);
          animals.forEach((b, j) => place(b, pos[j + 1], D));
          const entryDur = Math.max(D, Math.min(1.1, (pos[0] + animalW()) / 900));
          place(a, pos[0], entryDur, 'cubic-bezier(.25,.6,.4,1)');
          animals = line;
          setWalking(line, true);
          drum(0.7);
          await race(tok, Promise.all([ctx.wait(entryDur * 1000), saying]));
          if (tok.cancelled) return;
          setWalking(line, false);
          // count the newcomer
          const badge = a.el.querySelector('.mp-badge');
          badge.textContent = i + 1;
          a.el.classList.add('mp-counted');
          C.sfx.note(i + 1);
          drum(1);
          saying = ctx.say(C.numberWord(i + 1), { caption: false, rate: 1 });
        }
        await race(tok, Promise.all([saying, ctx.wait(250)]));
        if (tok.cancelled) return;

        // finale: big numeral, everybody hops, flourish
        bigNum.textContent = n;
        bigWord.textContent = cap(C.numberWord(n)) + '!';
        big.classList.remove('mp-show'); void big.offsetWidth; big.classList.add('mp-show');
        flourish(n);
        C.pipMood(pipEl, 'wow');
        C.pipAnim(pipEl, 'pip-jump');
        animals.forEach((a, i) => {
          a.el.classList.remove('mp-hop'); void a.el.offsetWidth;
          a.el.style.setProperty('--mp-hd', (i * 0.05) + 's');
          a.el.classList.add('mp-hop');
        });
        await race(tok, Promise.all([ctx.say(cap(C.numberWord(n)) + '!', { rate: 1 }), ctx.wait(1100)]));
        if (tok.cancelled) return;
        pipEl.classList.remove('pip-dance');

        if (n === target) {
          // Matched Pip's request: carrot time. Input waits until the praise is done.
          locked = true; token = null;
          marchOff();
          await ctx.correct({ at: bigNum, praise: `You made ${C.numberWord(n)}! ${C.pick(C.PRAISE)}` });
          busy = false; locked = false; pending = null;
          newRequest();
          return;
        }
        // Not what Pip asked for — still lovely, just a friendly nudge.
        misses++;
        marchOff();
        C.pipMood(pipEl, 'think');
        await race(tok, ctx.wait(350));
        if (tok.cancelled) return;
        if (misses >= 2) setHint(target);
        busy = false;
        lastAction = performance.now();
        const line = `That was ${C.numberWord(n)}! Can you find ${C.numberWord(target)}?` + (misses >= 2 ? ' Look, it\'s bouncing!' : '');
        await race(tok, ctx.say(line));
        if (!tok.cancelled) C.pipMood(pipEl, 'happy');
      }

      /* ---------- main loop ---------- */
      newRequest(true);
      while (true) {
        const n = await nextPress();
        await runParade(n);
        busy = false;
      }
    },
  });
})();
