/* Music Parade — "press a number, get a parade".
 * The gentlest game: almost free play. Press organ key N (or number key N, or arrows + Space)
 * and N animals march in one at a time, each with a note, a number badge and a spoken count.
 * Then the big numeral appears, everybody hops, and the parade marches off.
 * Gentle goal layer: Pip asks for a number; matching it earns a carrot. There are no wrong answers.
 *
 * v2 — sum parades. Pip's goals mix:
 *  - count:  "Make a parade of 7!" (v1, bigger numbers)
 *  - add:    "Make a parade of two plus three!" → pressing 5 brings two lions, a + flag, then three bears,
 *            counted 1..5, then the whole sum pops up. Other numbers still get their parade, then Pip shows
 *            the right one as a hint (ctx.oops only once per goal); the goal stays until he makes it.
 *  - take:   five animals march in, two run home: "How many are still marching?" (only if '-' allowed)
 */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e';

  const KEY_COLORS = ['#ff4d6d', '#fb8500', '#ffc93c', '#06d6a0', '#2ec4b6', '#3a86ff', '#5a6cff', '#8338ec', '#c74fe0', '#ff6fae'];
  const ANIMAL_INFO = [
    { e: '🦁', one: 'lion', many: 'lions' }, { e: '🐻', one: 'bear', many: 'bears' },
    { e: '🐵', one: 'monkey', many: 'monkeys' }, { e: '🐯', one: 'tiger', many: 'tigers' },
    { e: '🐼', one: 'panda', many: 'pandas' }, { e: '🦊', one: 'fox', many: 'foxes' },
    { e: '🐸', one: 'frog', many: 'frogs' }, { e: '🐷', one: 'pig', many: 'pigs' },
    { e: '🐨', one: 'koala', many: 'koalas' }, { e: '🐮', one: 'cow', many: 'cows' },
    { e: '🐶', one: 'puppy', many: 'puppies' }, { e: '🐱', one: 'kitty', many: 'kitties' },
    { e: '🐧', one: 'penguin', many: 'penguins' }, { e: '🦄', one: 'unicorn', many: 'unicorns' },
    { e: '🐔', one: 'chicken', many: 'chickens' }, { e: '🐹', one: 'hamster', many: 'hamsters' },
    { e: '🐭', one: 'mouse', many: 'mice' },
  ];
  const ANIMALS = ANIMAL_INFO.map((x) => x.e);
  // animals that look clearly different from each other at a glance, for the two groups of a sum parade
  const SUM_ANIMALS = ANIMAL_INFO.filter((x) => !['🐹', '🐭', '🐨'].includes(x.e));
  const PROPS = ['🚩', '🎺', '🥁', '🎷', '🎈', '🎻', '🌟', '🎸', '🔔', '🎀'];
  const JACKETS = ['#e63946', '#3a86ff', '#2ec4b6', '#8338ec', '#fb8500', '#06d6a0', '#ff6fae', '#5a6cff'];
  const GROUP_JACKETS = ['#e63946', '#3a86ff', '#fb8500', '#8338ec', '#06d6a0']; // clearly different hues
  const HATS = ['#ffc93c', '#ff4d6d', '#3a86ff', '#06d6a0', '#ff6fae', '#8338ec', '#fb8500'];

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------------- little SVG parts ---------------- */
  function hatSVG(col, kind) {
    if (kind === 0) { // party cone with stripes + pompom
      return `<svg class="sp-hat" viewBox="0 0 60 64" aria-hidden="true">
        <path d="M30 6 L50 58 Q30 66 10 58 Z" fill="${col}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M22 28 L40 32 M16 44 L45 48" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
        <circle cx="30" cy="7" r="7" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      </svg>`;
    }
    // marching-band shako with a plume
    return `<svg class="sp-hat" viewBox="0 0 60 64" aria-hidden="true">
      <path d="M30 22 Q24 6 32 2 Q40 8 30 22Z" fill="#fff" stroke="${INK}" stroke-width="3"/>
      <rect x="15" y="22" width="30" height="32" rx="5" fill="${col}" stroke="${INK}" stroke-width="4"/>
      <rect x="15" y="44" width="30" height="7" fill="#ffc93c" stroke="${INK}" stroke-width="2.5"/>
      <path d="M8 58 Q30 50 52 58 Q30 64 8 58Z" fill="${INK}"/>
    </svg>`;
  }
  function bodySVG(col) {
    return `<svg class="sp-body" viewBox="0 0 100 74" aria-hidden="true">
      <g class="sp-leg sp-leg-l"><rect x="30" y="40" width="15" height="26" rx="5" fill="${INK}"/><ellipse cx="36" cy="68" rx="12" ry="6" fill="${INK}"/></g>
      <g class="sp-leg sp-leg-r"><rect x="55" y="40" width="15" height="26" rx="5" fill="${INK}"/><ellipse cx="64" cy="68" rx="12" ry="6" fill="${INK}"/></g>
      <rect x="16" y="2" width="68" height="50" rx="22" fill="${col}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M26 8 L74 46" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
      <circle cx="40" cy="36" r="3.6" fill="#ffc93c" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="60" cy="18" r="3.6" fill="#ffc93c" stroke="${INK}" stroke-width="1.8"/>
    </svg>`;
  }
  const DRUM = `<svg class="sp-drum" viewBox="0 0 120 100" aria-hidden="true">
    <g class="sp-stick sp-stick-l"><line x1="40" y1="30" x2="8" y2="-6" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><line x1="40" y1="30" x2="8" y2="-6" stroke="#f1c27d" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="30" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
    <g class="sp-stick sp-stick-r"><line x1="80" y1="30" x2="112" y2="-6" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><line x1="80" y1="30" x2="112" y2="-6" stroke="#f1c27d" stroke-width="3.5" stroke-linecap="round"/><circle cx="80" cy="30" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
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
    return `<svg class="sp-swag" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="none" stroke="${INK}" stroke-width="3"/>${flags}</svg>`;
  })();

  C.registerGame({
    id: 'sumparade', title: 'Sum Parade', icon: '🎺', color: '#7209b7', math: true,
    intro: 'Press a number and make a parade!',
    skill: { start: 5, min: 3, max: 10 },

    async start(ctx) {
      const stage = ctx.stage;
      stage.innerHTML = '';
      const root = C.el('div', 'sp-root');
      root.innerHTML = `
        ${SWAG}
        <div class="sp-stars">${'<span>★</span>'.repeat(9)}</div>
        <div class="sp-big"><div class="sp-burst"></div><div class="sp-big-num"></div><div class="sp-big-word"></div><div class="sp-big-eq"></div></div>
        <div class="sp-host">
          <div class="sp-ask bubble"><span class="sp-ask-num"></span><div class="sp-ask-eq"></div><div class="sp-ask-faces"></div><span class="sp-ask-peek">👀</span></div>
          <div class="sp-pipwrap">${C.pip({ size: 170, mood: 'happy', className: 'pip-bounce' })}${DRUM}</div>
        </div>
        <div class="sp-route">
          <div class="sp-carpet"></div>
          <div class="sp-lane"></div>
          <div class="sp-gate"><div class="sp-gate-flap"></div></div>
        </div>
        <div class="sp-organ"><div class="sp-organ-base"></div><div class="sp-keys"></div></div>`;
      stage.appendChild(root);

      const lane = root.querySelector('.sp-lane');
      const route = root.querySelector('.sp-route');
      const big = root.querySelector('.sp-big');
      const bigNum = root.querySelector('.sp-big-num');
      const bigWord = root.querySelector('.sp-big-word');
      const pipEl = root.querySelector('.pip');
      const drumEl = root.querySelector('.sp-drum');
      const ask = root.querySelector('.sp-ask');
      const askNum = root.querySelector('.sp-ask-num');
      const askEq = root.querySelector('.sp-ask-eq');
      const askFaces = root.querySelector('.sp-ask-faces');
      const bigEq = root.querySelector('.sp-big-eq');
      const keysEl = root.querySelector('.sp-keys');

      /* ---------- the number organ ---------- */
      const keys = [];
      for (let n = 1; n <= 10; n++) {
        const k = C.el('button', 'sp-key');
        k.style.setProperty('--sp-kc', KEY_COLORS[n - 1]);
        k.style.height = (66 + (n - 1) * 3.8) + '%';
        let dots = '';
        for (let d = 0; d < n; d++) dots += '<i></i>';
        k.innerHTML = `<span class="sp-key-in"><span class="sp-key-num">${n}</span><span class="sp-key-dots">${dots}</span></span>`;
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
        const inner = keys[n - 1].querySelector('.sp-key-in');
        inner.classList.remove('sp-pressed'); void inner.offsetWidth; inner.classList.add('sp-pressed');
      };
      const setHint = (n) => keys.forEach((k, j) => k.classList.toggle('sp-hint', j + 1 === n));

      /* ---------- layout (animal size + slot spacing from the stage size) ---------- */
      let A = 90; // animal face size (px)
      const layout = () => {
        const h = stage.clientHeight || 700;
        A = Math.round(Math.max(62, Math.min(100, h * 0.13)));
        root.style.setProperty('--sp-a', A + 'px');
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
        drumEl.classList.remove('sp-hit-l', 'sp-hit-r'); void drumEl.offsetWidth;
        drumEl.classList.add(stickSide ? 'sp-hit-l' : 'sp-hit-r');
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
      // look (optional, for sum groups) = { jacket, hat, hatKind } so a whole group dresses alike
      const makeAnimal = (face, i, look) => {
        const el = C.el('div', 'sp-animal');
        const hat = look ? hatSVG(look.hat, look.hatKind) : hatSVG(HATS[(i * 3 + C.rand(0, 6)) % HATS.length], C.rand(0, 1));
        el.innerHTML = `
          <div class="sp-shadow"></div>
          <div class="sp-hopper" style="animation-delay:${-(i % 2) * 0.17}s">
            <div class="sp-badge"></div>
            ${hat}
            <div class="sp-face">${face}</div>
            ${bodySVG(look ? look.jacket : JACKETS[(i + C.rand(0, 7)) % JACKETS.length])}
            <span class="sp-prop">${C.pick(PROPS)}</span>
          </div>`;
        lane.appendChild(el);
        const a = { el, x: 0 };
        place(a, -animalW() - 60, 0);
        return a;
      };
      /** The flag bearer that marches in the gap between the two groups of a sum parade (a big + on it). */
      const makeFlag = (col) => {
        const el = C.el('div', 'sp-animal sp-flagger');
        el.innerHTML = `
          <div class="sp-shadow"></div>
          <div class="sp-hopper">
            <svg class="sp-flag-svg" viewBox="0 0 70 160" aria-hidden="true">
              <rect x="8" y="12" width="8" height="144" rx="4" fill="#ffc93c" stroke="${INK}" stroke-width="3.5"/>
              <g class="sp-pennant">
                <path d="M16 18 L68 42 L16 66Z" fill="${col}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
                <circle cx="33" cy="42" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/>
                <path d="M33 34 V50 M25 42 H41" stroke="#06d6a0" stroke-width="5.5" stroke-linecap="round"/>
              </g>
              <circle cx="12" cy="10" r="8" fill="#ffc93c" stroke="${INK}" stroke-width="3.5"/>
            </svg>
          </div>`;
        lane.appendChild(el);
        const f = { el, x: 0, isFlag: true };
        place(f, -animalW() - 60, 0);
        return f;
      };
      const setWalking = (list, on) => list.forEach((a) => a.el.classList.toggle('sp-walking', on));

      /** Whisk every animal still on the route off to the right, then remove them all. */
      const clearRoute = () => {
        big.classList.remove('sp-show');
        const els = [...lane.querySelectorAll('.sp-animal')];
        animals = [];
        if (!els.length) return Promise.resolve();
        C.sfx.whoosh();
        const W = laneW();
        els.forEach((el) => {
          el.classList.add('sp-walking', 'sp-scurry');
          el.style.transition = 'transform .4s ease-in, opacity .4s ease-in';
          el.style.transform = `translateX(${W + 250}px)`;
          el.style.opacity = '0';
        });
        ctx.setTimeout(() => els.forEach((el) => el.remove()), 450);
        return ctx.wait(320);
      };

      /** Normal happy exit: the whole parade marches off to the right, drum beating. */
      const marchOff = (keepBig) => {
        const list = animals; animals = [];
        if (!list.length) return;
        const W = laneW();
        let maxT = 0;
        list.forEach((a, i) => {
          const dist = W + 200 - a.x;
          const dur = dist / 400;
          const delay = (list.length - 1 - i) * 0; // whole line moves together
          maxT = Math.max(maxT, dur + delay);
          a.el.classList.add('sp-walking');
          place(a, W + 200, dur, 'linear', delay);
        });
        for (let t = 0; t < Math.min(maxT, 3); t += 0.42) ctx.setTimeout(() => drum(0.6), t * 1000);
        if (!keepBig) ctx.setTimeout(() => big.classList.remove('sp-show'), 900);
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

      /* ---------- line planning: where each marcher ends up ---------- */
      // Arrival 0 leads (rightmost). With `gapAfter`, a flag gap opens between arrival gapAfter-1 and gapAfter.
      const linePlan = (n, gapAfter) => {
        const W = laneW(), aw = animalW();
        const g = gapAfter ? A * 1.05 : 0;
        const s = Math.min(A * 1.45, (W - 150 - aw - g) / Math.max(1, n - 1));
        const total = (n - 1) * s + g;
        const left = W / 2 - total / 2 - aw / 2 + 30;
        const F = [];
        for (let i = 0; i < n; i++) F.push(left + total - i * s - (gapAfter && i >= gapAfter ? g : 0));
        const flagX = gapAfter ? (F[gapAfter - 1] + F[gapAfter] + aw) / 2 - A * 0.425 : 0;
        return { F, flagX };
      };
      const frontFirst = (list) => list.filter((a) => !a.isFlag).sort((p, q) => p.idx - q.idx);

      /** March n animals in one by one, counting 1..n. `groups` = sum parade (two groups + a flag). */
      async function marchIn(n, tok, groups) {
        const gapAfter = groups ? groups[0].count : 0;
        const plan = linePlan(n, gapAfter);
        const faces = groups ? null : C.shuffle(ANIMALS).slice(0, n);
        const D = 0.65;
        let saying = Promise.resolve();
        for (let k = 0; k < n; k++) {
          // everybody already in the parade takes a step forward; the newcomer marches in at the back
          const shift = plan.F[k] - plan.F[n - 1];
          const grp = groups ? groups[k < gapAfter ? 0 : 1] : null;
          const a = makeAnimal(grp ? grp.info.e : faces[k], k, grp ? grp.look : null);
          a.idx = k;
          void a.el.offsetWidth;
          animals.forEach((b) => place(b, (b.isFlag ? plan.flagX : plan.F[b.idx]) - shift, D));
          const entryDur = Math.max(D, Math.min(1.1, (plan.F[n - 1] + animalW()) / 900));
          if (groups && k === gapAfter) {
            const f = makeFlag(groups[1].look.jacket);
            void f.el.offsetWidth;
            place(f, plan.flagX - shift, entryDur, 'cubic-bezier(.25,.6,.4,1)');
            animals.push(f);
          }
          place(a, plan.F[n - 1], entryDur, 'cubic-bezier(.25,.6,.4,1)');
          animals = [a].concat(animals);
          setWalking(animals, true);
          drum(0.7);
          await race(tok, Promise.all([ctx.wait(entryDur * 1000), saying]));
          if (tok.cancelled) return false;
          setWalking(animals, false);
          // count the newcomer
          const badge = a.el.querySelector('.sp-badge');
          badge.textContent = k + 1;
          a.el.classList.add('sp-counted');
          C.sfx.note(k + 1);
          drum(1);
          saying = ctx.say(C.numberWord(k + 1), { caption: false, rate: 1 });
        }
        await race(tok, Promise.all([saying, ctx.wait(250)]));
        return !tok.cancelled;
      }

      /** Walk a group of new animals in from the gate straight to their spots (leader first). */
      async function walkIn(list, xs, tok) {
        let maxT = 0;
        list.forEach((a, j) => {
          const dur = Math.max(0.7, (xs[j] + animalW() + 60) / 700);
          const delay = j * 0.16;
          maxT = Math.max(maxT, dur + delay);
          a.el.classList.add('sp-walking');
          place(a, xs[j], dur, 'cubic-bezier(.3,.6,.45,1)', delay);
        });
        for (let t = 0; t < maxT; t += 0.4) ctx.setTimeout(() => drum(0.6), t * 1000);
        await race(tok, ctx.wait(maxT * 1000 + 60));
        list.forEach((a) => a.el.classList.remove('sp-walking'));
        return !tok.cancelled;
      }

      /** Count animals (front first) with badges + notes; spoken = say each number. */
      async function countOff(list, tok, from, spoken) {
        let saying = Promise.resolve();
        for (let j = 0; j < list.length; j++) {
          const a = list[j], n = from + j;
          if (spoken) { await race(tok, Promise.all([saying, ctx.wait(420)])); if (tok.cancelled) return false; }
          a.el.querySelector('.sp-badge').textContent = n;
          a.el.classList.remove('sp-counted'); void a.el.offsetWidth; a.el.classList.add('sp-counted');
          C.sfx.note(n);
          drum(0.8);
          if (spoken) saying = ctx.say(C.numberWord(n), { caption: false, rate: 1 });
          else { await race(tok, ctx.wait(280)); if (tok.cancelled) return false; }
        }
        await race(tok, Promise.all([saying, ctx.wait(200)]));
        return !tok.cancelled;
      }

      const hopAll = (list) => list.forEach((a, i) => {
        a.el.classList.remove('sp-hop'); void a.el.offsetWidth;
        a.el.style.setProperty('--sp-hd', (i * 0.05) + 's');
        a.el.classList.add('sp-hop');
      });
      const showBigNumber = (n) => {
        big.classList.remove('sp-eqmode');
        bigNum.textContent = n;
        bigWord.textContent = cap(C.numberWord(n)) + '!';
        big.classList.remove('sp-show'); void big.offsetWidth; big.classList.add('sp-show');
      };
      const showBigEquation = (p) => {
        ask.classList.add('sp-ask-off');
        big.classList.add('sp-eqmode');
        bigEq.innerHTML = C.equationHTML(p, { answer: true });
        big.classList.remove('sp-show'); void big.offsetWidth; big.classList.add('sp-show');
      };

      /* ---------- Pip's goals ---------- */
      // goal = { type: 'count'|'add'|'take', target, p?, groups?, banner, ask, misses, oopsDone, peek }
      let goal = null, lastSum = null, lastTarget = 0;
      const history = [];
      const groupName = (grp) => `${C.numberWord(grp.count)} ${grp.count === 1 ? grp.info.one : grp.info.many}`;

      const setPeek = (on) => {
        if (!goal || goal.type !== 'add') return;
        goal.peek = on;
        ask.classList.toggle('sp-peek', on);
        ask.classList.toggle('sp-canpeek', !on);
      };
      const showAsk = (g, spoken) => {
        ask.classList.remove('sp-ask-off');
        ask.classList.toggle('sp-eqmode', g.type !== 'count');
        askNum.textContent = g.type === 'count' ? g.target : '';
        askEq.innerHTML = g.p ? C.equationHTML(g.p, { className: 'small' }) : '';
        askFaces.innerHTML = g.type === 'add'
          ? `<span>${g.groups[0].info.e.repeat(g.groups[0].count)}</span><b>+</b><span>${g.groups[1].info.e.repeat(g.groups[1].count)}</span>`
          : '';
        ask.classList.toggle('sp-peek', g.type === 'add' && !!g.peek);
        ask.classList.toggle('sp-canpeek', g.type === 'add' && !g.peek);
        ask.classList.remove('sp-ask-pop'); void ask.offsetWidth; ask.classList.add('sp-ask-pop');
        return ctx.prompt(g.banner, { spoken: spoken || g.ask, repeat: () => C.say(g.ask) });
      };

      function pickType(first) {
        if (!C.mathOn()) return 'count';
        const ops = C.mathOps();
        if (first) return 'add';
        const all = ['add'].concat(ops.includes('-') ? ['take'] : []);
        let t = (ops.includes('-') && Math.random() < 0.45 ? 'take' : 'add');
        const h = history.slice(-2);
        if (h.length === 2 && h[0] === t && h[1] === t && all.length > 1) t = C.pick(all.filter((x) => x !== t));
        return t;
      }

      function makeGoal(type) {
        const max = Math.max(3, ctx.skill.max);
        const base = { type, misses: 0, oopsDone: false };
        if (type === 'count') {
          const lo = Math.max(2, max - 4);
          let n;
          do { n = C.rand(lo, max); } while (n === lastTarget && max > lo);
          return Object.assign(base, { target: n, banner: `Make a parade of ${n}!`, ask: `Can you make a parade of ${C.numberWord(n)}?` });
        }
        // bigger levels → bigger answers (but still mixed)
        const minAnswer = type === 'add' && max >= 7 ? max - 5 : 1;
        const p = C.makeSum({ max, op: type === 'add' ? '+' : '-', avoid: lastSum, minAnswer });
        if (type === 'add') {
          const infos = C.shuffle(SUM_ANIMALS).slice(0, 2);
          const jackets = C.shuffle(GROUP_JACKETS), hats = C.shuffle(HATS);
          const groups = [p.a, p.b].map((count, i) => ({
            count, info: infos[i], look: { jacket: jackets[i], hat: hats[i], hatKind: i },
          }));
          return Object.assign(base, {
            p, target: p.answer, groups, banner: `${p.text} = ?`, ask: `Make a parade of ${p.spoken}!`,
            // concrete first: the little faces show under the sum until he's had some practice
            peek: ctx.skill.total < 10 && ctx.skill.max <= 6,
          });
        }
        return Object.assign(base, {
          p, target: p.answer, banner: `${p.text} = ?`, ask: `${cap(p.spokenTake)}. How many are still marching?`,
        });
      }

      async function newRound(first) {
        const type = pickType(first);
        history.push(type);
        goal = makeGoal(type);
        if (goal.p) lastSum = goal.p;
        lastTarget = goal.target;
        idleNudges = 0; setHint(0);
        C.pipMood(pipEl, 'happy');
        lastAction = performance.now();
        if (type === 'take') { await takeStory(goal); return; }
        const intro = type === 'count' ? `Let's have a parade! Press a number. ${goal.ask}` : `Let's have a parade! ${goal.ask}`;
        showAsk(goal, first ? intro : undefined);
      }

      ask.addEventListener('click', () => {
        lastAction = performance.now();
        if (!goal || locked) return;
        C.pipAnim(pipEl, 'pip-jump');
        if (goal.type === 'add' && !goal.peek) {
          setPeek(true); C.sfx.pop();
          C.say(`${cap(groupName(goal.groups[0]))} and ${groupName(goal.groups[1])}!`);
          return;
        }
        C.say(goal.ask);
      });

      // Gentle idle nudge: repeat the goal; then the little faces peek in; after a couple of nudges the right key glows.
      ctx.setInterval(() => {
        if (busy || locked || !goal) return;
        if (performance.now() - lastAction < 15000) return;
        lastAction = performance.now();
        idleNudges++;
        if (goal.type === 'add') setPeek(true);
        if (idleNudges >= 2) setHint(goal.target);
        C.pipAnim(pipEl, 'pip-jump');
        ctx.say(idleNudges >= 2 ? `${goal.ask} Look, it's bouncing!` : goal.ask);
      }, 1000);

      /* ---------- one parade (count and adding goals) ---------- */
      async function runParade(n) {
        const g = goal;
        const tok = token = makeToken();
        busy = true;
        await clearRoute();
        if (tok.cancelled) return false;
        ask.classList.remove('sp-ask-off');
        C.pipMood(pipEl, 'happy');
        pipEl.classList.add('pip-dance');

        const sumHit = g.type === 'add' && n === g.target;
        if (!(await marchIn(n, tok, sumHit ? g.groups : null))) return false;

        // finale: big numeral (or the whole sum), everybody hops, flourish
        if (sumHit) showBigEquation(g.p); else showBigNumber(n);
        flourish(n);
        C.pipMood(pipEl, 'wow');
        C.pipAnim(pipEl, 'pip-jump');
        hopAll(animals);
        await race(tok, Promise.all([sumHit ? ctx.wait(1300) : ctx.say(cap(C.numberWord(n)) + '!', { rate: 1 }), ctx.wait(1100)]));
        if (tok.cancelled) return false;
        pipEl.classList.remove('pip-dance');

        if (n === g.target) {
          // Matched Pip's goal: carrot time. Input waits until the praise is done.
          locked = true; token = null;
          const at = sumHit ? bigEq : bigNum;
          const praise = sumHit ? `${cap(g.p.spoken)} is ${C.numberWord(n)}! ${C.pick(C.PRAISE)}` : `You made ${C.numberWord(n)}! ${C.pick(C.PRAISE)}`;
          marchOff(sumHit);
          ask.classList.add('sp-ask-off');
          await ctx.correct({ at, praise });
          big.classList.remove('sp-show');
          busy = false; locked = false; pending = null;
          return true;
        }
        // Not what Pip asked for — still a lovely parade, just a friendly nudge.
        g.misses++;
        marchOff();
        C.pipMood(pipEl, 'think');
        await race(tok, ctx.wait(350));
        if (tok.cancelled) return false;
        if (g.type === 'add') { await sumHint(n, tok); busy = false; return false; }
        if (g.misses >= 2) setHint(g.target);
        busy = false;
        lastAction = performance.now();
        const line = `That was ${C.numberWord(n)}! Can you find ${C.numberWord(g.target)}?` + (g.misses >= 2 ? ' Look, it\'s bouncing!' : '');
        await race(tok, ctx.say(line));
        if (!tok.cancelled) C.pipMood(pipEl, 'happy');
        return false;
      }

      /** Wrong number for a sum: "That's four! We need two plus three. Let's count…" and the right parade marches in as a hint. */
      async function sumHint(n, tok) {
        const g = goal, p = g.p, [g1, g2] = g.groups;
        const line = `That's ${C.numberWord(n)}! We need ${p.spoken}. Let's count!`;
        if (!g.oopsDone) { g.oopsDone = true; await race(tok, ctx.oops({ text: line })); } // the oops sound only once per goal
        else await race(tok, ctx.say(line));
        if (tok.cancelled) return;
        setPeek(true);
        C.pipMood(pipEl, 'happy');
        const plan = linePlan(p.answer, g1.count);
        // first group
        const list1 = [];
        for (let i = 0; i < g1.count; i++) { const a = makeAnimal(g1.info.e, i, g1.look); a.idx = i; list1.push(a); }
        animals = animals.concat(list1);
        if (!(await walkIn(list1, plan.F.slice(0, g1.count), tok))) return;
        if (!(await countOff(list1, tok, 1, false))) return;
        await race(tok, ctx.say(`${cap(groupName(g1))}…`));
        if (tok.cancelled) return;
        // flag + second group
        const f = makeFlag(g2.look.jacket);
        const list2 = [];
        for (let i = 0; i < g2.count; i++) { const a = makeAnimal(g2.info.e, g1.count + i, g2.look); a.idx = g1.count + i; list2.push(a); }
        animals = animals.concat([f], list2);
        if (!(await walkIn([f].concat(list2), [plan.flagX].concat(plan.F.slice(g1.count)), tok))) return;
        if (!(await countOff(list2, tok, g1.count + 1, false))) return;
        await race(tok, ctx.say(`and ${groupName(g2)}…`));
        if (tok.cancelled) return;
        hopAll(animals);
        C.sfx.sparkle();
        C.pipAnim(pipEl, 'pip-jump');
        await race(tok, ctx.say(`${cap(C.numberWord(p.answer))}!`));
        if (tok.cancelled) return;
        if (g.misses >= 2) setHint(g.target);
        lastAction = performance.now();
        // the hint parade waits on the carpet until he presses a key
      }

      /* ---------- take-away goals ---------- */
      async function takeStory(g) {
        const p = g.p;
        locked = true; busy = true; pending = null;
        ask.classList.add('sp-ask-off');
        ctx.prompt('🥁 Here comes the parade!', { speak: false });
        await ctx.wait(500);
        await clearRoute();
        const tok = makeToken(); // presses are locked out, so nothing cancels the story
        pipEl.classList.add('pip-dance');
        await ctx.say(`${cap(C.numberWord(p.a))} animals march in!`);
        await marchIn(p.a, tok, null);
        pipEl.classList.remove('pip-dance');
        await ctx.wait(300);

        // the last ones in turn around and run home through the gate
        const runners = animals.filter((a) => a.idx >= p.a - p.b).sort((x, y) => x.x - y.x);
        C.pipMood(pipEl, 'wow');
        const said = ctx.say(p.b === 1 ? 'Oh! One runs home!' : `Oh! ${cap(C.numberWord(p.b))} run home!`);
        runners.forEach((a) => { a.el.classList.remove('sp-counted'); a.el.classList.add('sp-home'); });
        C.sfx.boing();
        await ctx.wait(550);
        C.sfx.whoosh();
        let maxT = 0;
        runners.forEach((a, j) => {
          const dur = (a.x + animalW() + 160) / 520, delay = j * 0.12;
          maxT = Math.max(maxT, dur + delay);
          a.el.classList.add('sp-walking');
          place(a, -animalW() - 160, dur, 'ease-in', delay);
        });
        animals = animals.filter((a) => !runners.includes(a));
        await ctx.wait(maxT * 1000 + 100);
        runners.forEach((a) => a.el.remove());
        await said;

        // the ones still marching close up in the middle, badges off so he can count them himself
        const rest = frontFirst(animals);
        const plan = linePlan(rest.length, 0);
        rest.forEach((a, j) => { a.idx = j; a.el.classList.remove('sp-counted'); a.el.classList.add('sp-walking'); place(a, plan.F[j], 0.8); });
        drum(0.6); ctx.setTimeout(() => drum(0.6), 400);
        await ctx.wait(850);
        setWalking(rest, false);
        C.pipMood(pipEl, 'happy');
        pending = null; locked = false; busy = false;
        lastAction = performance.now();
        showAsk(g);
      }

      async function answerTake(n) {
        const g = goal, p = g.p;
        locked = true; busy = true;
        const tok = makeToken();
        const rest = frontFirst(animals);
        if (n === g.target) {
          setHint(0);
          C.pipMood(pipEl, 'wow');
          await countOff(rest, tok, 1, true);
          showBigEquation(p);
          flourish(n);
          C.pipAnim(pipEl, 'pip-jump');
          hopAll(animals);
          await ctx.wait(1300);
          marchOff(true);
          await ctx.correct({ at: bigEq, praise: `${cap(p.spokenTake)} is ${C.numberWord(n)}! ${C.pick(C.PRAISE)}` });
          big.classList.remove('sp-show');
          busy = false; locked = false; pending = null;
          return true;
        }
        g.misses++;
        C.pipMood(pipEl, 'think');
        const line = `That's ${C.numberWord(n)}! Let's count who is still marching.`;
        if (!g.oopsDone) { g.oopsDone = true; await ctx.oops({ text: line }); } else await ctx.say(line);
        C.pipMood(pipEl, 'happy');
        await countOff(rest, tok, 1, true);
        hopAll(rest);
        if (g.misses >= 2) setHint(g.target);
        await ctx.wait(300);
        pending = null; locked = false; busy = false;
        lastAction = performance.now();
        ctx.say('How many are still marching?');
        return false;
      }

      /* ---------- main loop ---------- */
      await newRound(true);
      while (true) {
        const n = await nextPress();
        const solved = goal.type === 'take' ? await answerTake(n) : await runParade(n);
        busy = false;
        if (solved) await newRound();
      }
    },
  });
})();
