/* Clown Cars — which car has MORE (or FEWER) clowns?
 * Two tiny clown cars drive into the ring, clowns squeeze out and balance on planks on the roof.
 * The child picks the car with more (or, at higher levels, fewer) clowns.
 */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e';

  const WIGS = ['#ff7b00', '#3a86ff', '#06d6a0', '#ff6fae', '#8338ec', '#ffc93c', '#e63946'];
  const SUITS = ['#ffc93c', '#3a86ff', '#2ec4b6', '#ff6fae', '#8338ec', '#06d6a0', '#fb8500', '#e63946'];
  const CARS = [
    { body: '#ff4d6d', dot: '#ffc93c' }, { body: '#3a86ff', dot: '#fff4e0' }, { body: '#ffc93c', dot: '#ff4d6d' },
    { body: '#2ec4b6', dot: '#fff4e0' }, { body: '#8338ec', dot: '#ffc93c' }, { body: '#06d6a0', dot: '#ff6fae' },
    { body: '#fb8500', dot: '#fff4e0' }, { body: '#ff6fae', dot: '#3a86ff' },
  ];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const W = (n) => C.numberWord(n);
  const clownsWord = (n) => (n === 1 ? 'clown' : 'clowns');

  /* ------------------------------------------------------------ SVG art */
  function clownSVG(o) {
    const sw = 3.5;
    const puffs = (r = 10) => `
      <circle cx="28" cy="36" r="${r}" fill="${o.wig}" stroke="${INK}" stroke-width="${sw}"/>
      <circle cx="24" cy="49" r="${r}" fill="${o.wig}" stroke="${INK}" stroke-width="${sw}"/>
      <circle cx="72" cy="36" r="${r}" fill="${o.wig}" stroke="${INK}" stroke-width="${sw}"/>
      <circle cx="76" cy="49" r="${r}" fill="${o.wig}" stroke="${INK}" stroke-width="${sw}"/>`;
    let wigBack = '', wigTop = '';
    if (o.style === 0) wigBack = puffs(11);
    else if (o.style === 1) {
      wigBack = puffs(9);
      wigTop = [[33, 28, 10], [43, 21, 11], [57, 21, 11], [67, 28, 10]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.wig}" stroke="${INK}" stroke-width="${sw}"/>`).join('');
    } else if (o.style === 2) {
      wigBack = puffs(10);
      wigTop = `<path d="M34 30 L52 -2 L66 30 Z" fill="${o.hat}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
        <circle cx="42" cy="20" r="2.6" fill="#fff"/><circle cx="56" cy="13" r="2.6" fill="#fff"/><circle cx="58" cy="25" r="2.6" fill="#fff"/>
        <circle cx="52" cy="-2" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
    } else {
      wigBack = puffs(10);
      wigTop = `<path d="M38 26 Q38 8 50 8 Q62 8 62 26 Z" fill="${INK}"/>
        <ellipse cx="50" cy="26" rx="20" ry="4.5" fill="${INK}"/>
        <rect x="39" y="19" width="22" height="4" fill="${o.hat}"/>
        <circle cx="60" cy="16" r="4" fill="${o.hat}" stroke="#fff" stroke-width="1.5"/>`;
    }
    const dots = [[40, 88], [60, 92], [48, 104], [64, 106], [36, 102]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${o.dot}"/>`).join('');
    let ruff = 'M28 70';
    for (let i = 0; i <= 8; i++) ruff += ` L${28 + i * 5.5} ${i % 2 ? 78 : 68}`;
    return `
<svg class="cc-clown-svg" viewBox="0 -10 100 142" aria-hidden="true">
  <ellipse cx="50" cy="128" rx="34" ry="4" fill="rgba(0,0,0,.18)"/>
  <ellipse cx="33" cy="122" rx="17" ry="8" fill="${o.shoe}" stroke="${INK}" stroke-width="${sw}"/>
  <ellipse cx="67" cy="122" rx="17" ry="8" fill="${o.shoe}" stroke="${INK}" stroke-width="${sw}"/>
  <g class="cc-arm-l"><path d="M32 82 Q16 86 14 100" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
    <path d="M32 82 Q16 86 14 100" fill="none" stroke="${o.suit}" stroke-width="6.5" stroke-linecap="round"/>
    <circle cx="14" cy="102" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
  <g class="cc-arm-r"><path d="M68 82 Q84 86 86 100" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
    <path d="M68 82 Q84 86 86 100" fill="none" stroke="${o.suit}" stroke-width="6.5" stroke-linecap="round"/>
    <circle cx="86" cy="102" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
  <path d="M27 116 Q22 80 50 72 Q78 80 73 116 Z" fill="${o.suit}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
  ${dots}
  <circle cx="50" cy="86" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <circle cx="50" cy="99" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <path d="${ruff} L72 70 Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  ${wigBack}
  <circle cx="50" cy="44" r="22" fill="#fff7ec" stroke="${INK}" stroke-width="${sw}"/>
  ${wigTop}
  <path d="M38 31 L42 26 L46 31" fill="none" stroke="#3a86ff" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M54 31 L58 26 L62 31" fill="none" stroke="#3a86ff" stroke-width="2.5" stroke-linecap="round"/>
  <g class="cc-eyes"><ellipse cx="42" cy="38" rx="3" ry="4.4" fill="${INK}"/><ellipse cx="58" cy="38" rx="3" ry="4.4" fill="${INK}"/></g>
  <circle cx="33" cy="49" r="5" fill="#ffb3c7"/><circle cx="67" cy="49" r="5" fill="#ffb3c7"/>
  <path d="M37 52 Q50 66 63 52 Q50 58 37 52 Z" fill="#e63946" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <g class="cc-nose"><circle cx="50" cy="46" r="7.5" fill="#ff2e4d" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="47.5" cy="43.5" r="2.2" fill="#fff" opacity=".85"/></g>
</svg>`;
  }

  function carSVG(c) {
    const sw = 5;
    const wheel = (x) => `
      <g class="cc-wheel-wrap"><g class="cc-wheel">
        <circle cx="${x}" cy="140" r="27" fill="${INK}"/>
        <circle cx="${x}" cy="140" r="15" fill="#fff4e0" stroke="${INK}" stroke-width="3"/>
        <path d="M${x - 13} 140 H${x + 13} M${x} 127 V153" stroke="${c.body}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${x}" cy="140" r="4" fill="${INK}"/>
      </g></g>`;
    const petals = [0, 60, 120, 180, 240, 300]
      .map((a) => `<ellipse cx="248" cy="38" rx="6" ry="9" transform="rotate(${a} 248 48)" fill="#ff6fae" stroke="${INK}" stroke-width="2.5"/>`).join('');
    return `
<svg class="cc-car-svg" viewBox="0 -12 280 194" aria-hidden="true">
  <ellipse cx="142" cy="170" rx="128" ry="9" fill="rgba(0,0,0,.2)"/>
  <g class="cc-car-body">
    <rect x="4" y="116" width="24" height="12" rx="5" fill="#b8b8c8" stroke="${INK}" stroke-width="4"/>
    <circle class="cc-exhaust" cx="5" cy="122" r="3" fill="${INK}"/>
    <!-- horn on the roof -->
    <g class="cc-horn">
      <path d="M128 30 L128 20" stroke="${INK}" stroke-width="4"/>
      <circle cx="116" cy="16" r="9" fill="#ff4d6d" stroke="${INK}" stroke-width="3.5"/>
      <path d="M124 16 L146 14 L162 2 L162 28 L146 18 Z" fill="#ffc93c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    </g>
    <path d="M24 128 Q18 90 52 86 L90 84 Q100 30 150 30 Q206 30 214 84 L238 88 Q266 94 264 128 Q264 142 250 142 L38 142 Q24 142 24 128 Z"
      fill="${c.body}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
    <circle cx="48" cy="110" r="6" fill="${c.dot}"/><circle cx="232" cy="112" r="6" fill="${c.dot}"/>
    <circle cx="72" cy="100" r="4.5" fill="${c.dot}"/><circle cx="178" cy="120" r="5" fill="${c.dot}"/>
    <circle cx="210" cy="104" r="4" fill="${c.dot}"/>
    <path d="M104 82 Q110 44 150 42 Q194 44 202 82 Z" fill="#bfe9ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M150 42 V82" stroke="${INK}" stroke-width="4"/>
    <path d="M116 60 Q124 50 136 48" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path class="cc-door" d="M100 90 H150 V132 H106 Q96 112 100 90 Z" fill="rgba(255,255,255,.15)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="136" y="98" width="10" height="5" rx="2.5" fill="${INK}"/>
    <circle cx="254" cy="106" r="9" fill="#fff59e" stroke="${INK}" stroke-width="3.5"/>
    <rect x="242" y="130" width="32" height="10" rx="5" fill="#d0d0dc" stroke="${INK}" stroke-width="3.5"/>
    <!-- squirting flower on the hood -->
    <g class="cc-flower">
      <path d="M240 90 Q252 70 248 50" fill="none" stroke="#06a77d" stroke-width="5" stroke-linecap="round"/>
      <path d="M248 72 Q262 62 264 72 Q256 78 248 72 Z" fill="#06d6a0" stroke="${INK}" stroke-width="2.5"/>
      ${petals}
      <circle cx="248" cy="48" r="7" fill="#ffc93c" stroke="${INK}" stroke-width="2.5"/>
    </g>
  </g>
  ${wheel(76)}${wheel(212)}
</svg>`;
  }

  /* ------------------------------------------------------------ sounds */
  const squeak = (k) => C.audio.tone(520 + k * 40, 0.13, { type: 'square', vol: 0.06, slideTo: 1100 + k * 60, filter: 2600 });
  const noseHonk = () => {
    C.audio.tone(620, 0.11, { type: 'square', vol: 0.09, slideTo: 560, filter: 2200 });
    C.audio.tone(760, 0.15, { type: 'square', vol: 0.08, slideTo: 690, filter: 2200, when: 0.13 });
  };
  const backfire = () => {
    C.audio.noise(0.25, { freq: 220, freqTo: 80, q: 0.7, vol: 0.55 });
    C.audio.tone(110, 0.18, { type: 'sine', vol: 0.3, slideTo: 50 });
  };
  const squirt = () => C.audio.noise(0.45, { freq: 2500, freqTo: 5000, q: 1.5, vol: 0.12 });

  /* ------------------------------------------------------------ game */
  C.registerGame({
    id: 'clowncar', title: 'Clown Cars', icon: '🚗', color: '#fb8500',
    intro: 'Which clown car has more clowns?',
    skill: { start: 4, min: 3, max: 10 },

    async start(ctx) {
      const stage = ctx.stage;
      stage.innerHTML = `
        <div class="cc-scene">
          <div class="cc-slot cc-slot-l"></div>
          <div class="cc-mid">
            <div class="cc-sign cc-sign-hidden"><span class="cc-sign-word">MORE</span><span class="cc-sign-q">?</span></div>
            <div class="cc-pipwrap">${C.pip({ size: 170, mood: 'happy', className: 'pip-bounce' })}</div>
          </div>
          <div class="cc-slot cc-slot-r"></div>
        </div>`;
      const slotL = stage.querySelector('.cc-slot-l');
      const slotR = stage.querySelector('.cc-slot-r');
      const pip = stage.querySelector('.pip');
      const sign = stage.querySelector('.cc-sign');
      const signWord = stage.querySelector('.cc-sign-word');

      // Size Pip to the screen.
      const fitPip = () => {
        const h = stage.clientHeight || 600;
        const s = Math.round(Math.max(120, Math.min(180, h * 0.25)));
        pip.style.width = s + 'px'; pip.style.height = s * 1.3 + 'px';
      };
      fitPip();
      window.addEventListener('resize', fitPip);
      ctx.addCleanup(() => window.removeEventListener('resize', fitPip));

      // Clicking a clown honks its nose (never blocks the car choice).
      const onPointer = (e) => {
        const cl = e.target.closest && e.target.closest('.cc-clown');
        if (!cl || !stage.contains(cl)) return;
        noseHonk();
        cl.classList.remove('cc-honked'); void cl.offsetWidth; cl.classList.add('cc-honked');
      };
      stage.addEventListener('pointerdown', onPointer);
      ctx.addCleanup(() => stage.removeEventListener('pointerdown', onPointer));

      // Clicking Pip makes Pip jump.
      pip.addEventListener('click', () => { C.sfx.boing(); C.pipAnim(pip, 'pip-jump'); });

      let lastPair = '';
      let firstRound = true;

      /* ---- pick the two counts ---- */
      function pickCounts() {
        const max = ctx.skill.max;
        let dMin, dMax;
        if (max <= 5) { dMin = 2; dMax = max - 1; } else if (max <= 7) { dMin = 2; dMax = 3; } else { dMin = 1; dMax = 3; }
        const pairs = [];
        for (let a = 1; a <= max; a++) for (let b = a + dMin; b <= Math.min(max, a + dMax); b++) pairs.push([a, b]);
        let opts = pairs.filter((p) => p.join() !== lastPair);
        if (!opts.length) opts = pairs;
        const p = C.pick(opts);
        lastPair = p.join();
        return C.rand(0, 1) ? p : [p[1], p[0]];
      }

      /* ---- build one side: car + clowns on planks ---- */
      function makeSide(side, n, carColor) {
        const root = C.el('div', 'cc-side cc-side-' + side);
        const group = C.el('div', 'cc-group');
        const rowsWrap = C.el('div', 'cc-rows');
        const clowns = [];
        const wigs = C.shuffle(WIGS), suits = C.shuffle(SUITS);
        for (let r = 0; r * 5 < n; r++) {
          const row = C.el('div', 'cc-row');
          for (let i = r * 5; i < Math.min(n, r * 5 + 5); i++) {
            const o = {
              wig: wigs[i % wigs.length], suit: suits[i % suits.length], dot: '#fff',
              shoe: C.pick(['#e63946', '#3a86ff', '#8338ec', '#06d6a0']), hat: C.pick(['#ffc93c', '#ff6fae', '#2ec4b6', '#3a86ff']),
              style: (i + C.rand(0, 3)) % 4,
            };
            if (o.suit === '#ffc93c' || o.suit === '#06d6a0') o.dot = '#e63946';
            const el = C.el('div', 'cc-clown cc-hidden');
            el.innerHTML = `<div class="cc-clown-in" style="animation-delay:${-Math.random() * 2}s">${clownSVG(o)}</div>`;
            row.appendChild(el);
            clowns.push({ el, inner: el.firstChild });
          }
          rowsWrap.appendChild(row);
        }
        const carWrap = C.el('div', 'cc-car');
        carWrap.innerHTML = `<div class="cc-car-flip">${carSVG(carColor)}</div><div class="cc-total"></div>`;
        group.append(rowsWrap, carWrap);
        root.appendChild(group);
        (side === 'l' ? slotL : slotR).appendChild(root);
        return {
          side, n, root, group, clowns, carWrap,
          flip: carWrap.querySelector('.cc-car-flip'),
          door: carWrap.querySelector('.cc-door'),
          exhaust: carWrap.querySelector('.cc-exhaust'),
          total: carWrap.querySelector('.cc-total'),
          counted: false,
        };
      }

      const puff = (sd) => {
        const p = C.center(sd.exhaust);
        backfire();
        C.confetti({ x: p.x, y: p.y, count: 26, power: 0.55 });
        sd.carWrap.classList.remove('cc-jolt'); void sd.carWrap.offsetWidth; sd.carWrap.classList.add('cc-jolt');
      };

      async function driveIn(L, R) {
        [L, R].forEach((sd) => {
          sd.carWrap.classList.add('cc-driving');
          const from = sd.side === 'l' ? -1 : 1;
          sd.root.animate([{ transform: `translateX(${from * 75}vw)` }, { transform: 'translateX(0)' }],
            { duration: 2000, easing: 'cubic-bezier(.25,.7,.3,1)', fill: 'both' });
        });
        C.sfx.honk();
        ctx.setTimeout(() => C.sfx.honk(), 900);
        await ctx.wait(2000);
        [L, R].forEach((sd) => { sd.carWrap.classList.remove('cc-driving'); sd.carWrap.classList.add('cc-park'); });
        // one of them backfires a puff of confetti
        puff(C.pick([L, R]));
        await ctx.wait(500);
      }

      function popOne(sd, i) {
        const c = sd.clowns[i];
        const d = c.el.getBoundingClientRect(), door = sd.door.getBoundingClientRect();
        const dx = door.left + door.width / 2 - (d.left + d.width / 2);
        const dy = door.top + door.height / 2 - (d.top + d.height / 2);
        c.el.classList.remove('cc-hidden');
        c.el.parentNode.classList.add('cc-row-on');
        c.el.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.9)`, opacity: 1, offset: 0.55 },
          { transform: 'translate(0,0) scale(1.08, .9)', offset: 0.85 },
          { transform: 'none' },
        ], { duration: 650, easing: 'ease-out' });
        sd.flip.animate([
          { transform: 'scale(1,1)' }, { transform: 'scale(1.12,.86)' }, { transform: 'scale(.95,1.06)' }, { transform: 'scale(1,1)' },
        ], { duration: 360, easing: 'ease-out' });
        squeak(i);
      }

      async function popClowns(L, R) {
        const most = Math.max(L.n, R.n);
        for (let i = 0; i < most; i++) {
          if (i < L.n) popOne(L, i);
          if (i < R.n) ctx.setTimeout(() => popOne(R, i), 130);
          await ctx.wait(i < 5 ? 420 : 340);
        }
        C.sfx.boing();
        await ctx.wait(500);
      }

      async function countSide(sd) {
        sd.group.classList.add('cc-counting');
        for (let i = 0; i < sd.n; i++) {
          const c = sd.clowns[i];
          c.el.classList.add('cc-lit');
          let b = c.el.querySelector('.cc-num');
          if (!b) { b = C.el('div', 'cc-num', String(i + 1)); c.el.appendChild(b); }
          C.sfx.note(i + 1);
          ctx.say(W(i + 1), { caption: false });
          await ctx.wait(720);
          c.el.classList.remove('cc-lit');
        }
        showTotal(sd);
        await ctx.say(`This car has ${W(sd.n)}!`);
        sd.group.classList.remove('cc-counting');
      }

      function showTotal(sd) {
        if (sd.counted) return;
        sd.counted = true;
        sd.total.textContent = sd.n;
        sd.total.classList.add('cc-total-show');
        sd.clowns.forEach((c, i) => {
          if (!c.el.querySelector('.cc-num')) c.el.appendChild(C.el('div', 'cc-num', String(i + 1)));
        });
      }

      async function driveOff(L, R) {
        // clowns hop back in, last one first
        const most = Math.max(L.n, R.n);
        for (let i = most - 1; i >= 0; i--) {
          [L, R].forEach((sd) => {
            if (i >= sd.n) return;
            const c = sd.clowns[i];
            const d = c.el.getBoundingClientRect(), door = sd.door.getBoundingClientRect();
            const dx = door.left + door.width / 2 - (d.left + d.width / 2);
            const dy = door.top + door.height / 2 - (d.top + d.height / 2);
            c.el.animate([
              { transform: 'none', opacity: 1 },
              { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(.8)`, opacity: 1, offset: 0.5 },
              { transform: `translate(${dx}px, ${dy}px) scale(.1)`, opacity: 0 },
            ], { duration: 420, easing: 'ease-in', fill: 'forwards' });
          });
          C.audio.tone(900, 0.08, { type: 'square', vol: 0.04, slideTo: 500, filter: 2400 });
          await ctx.wait(110);
        }
        await ctx.wait(400);
        [L, R].forEach((sd) => { sd.total.classList.remove('cc-total-show'); sd.carWrap.classList.add('cc-turn'); });
        await ctx.wait(450);
        C.sfx.honk();
        C.sfx.whoosh();
        [L, R].forEach((sd) => {
          sd.carWrap.classList.add('cc-driving');
          const to = sd.side === 'l' ? -1 : 1;
          sd.root.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${to * 80}vw)` }],
            { duration: 1400, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' });
        });
        ctx.setTimeout(() => puff(C.pick([L, R])), 150);
        await ctx.wait(1450);
        L.root.remove(); R.root.remove();
      }

      /* ---- main loop ---- */
      while (true) {
        const [nL, nR] = pickCounts();
        const max = ctx.skill.max;
        const fewer = max >= 6 && Math.random() < 0.35;
        const cols = C.shuffle(CARS);
        const L = makeSide('l', nL, cols[0]);
        const R = makeSide('r', nR, cols[1]);
        const right = fewer ? (nL < nR ? 0 : 1) : (nL > nR ? 0 : 1);
        const sides = [L, R];
        const win = sides[right], lose = sides[1 - right];

        sign.classList.add('cc-sign-hidden');
        C.pipMood(pip, 'happy');
        ctx.prompt(firstRound ? 'Here come the clown cars!' : 'Beep beep!', { speak: false });
        await driveIn(L, R);
        if (firstRound) { ctx.say('Honk honk! Here come the clown cars!'); firstRound = false; }
        await popClowns(L, R);

        const word = fewer ? 'FEWER' : 'MORE';
        signWord.textContent = word;
        sign.classList.toggle('cc-sign-fewer', fewer);
        sign.classList.remove('cc-sign-hidden');
        C.pipAnim(pip, 'pip-jump');
        const q = `Which car has ${word} clowns?`;
        const spoken = fewer ? 'Which car has fewer clowns? Fewer!' : 'Which car has more clowns?';
        ctx.prompt(q, { spoken });

        let tries = 0;
        while (true) {
          const pick = await ctx.choose({ buttons: [L.group, R.group] });
          if (pick === right) break;
          tries++;
          C.hush();
          const bad = sides[pick];
          bad.flip.animate([
            { transform: 'translateX(0)' }, { transform: 'translateX(-14px) rotate(-3deg)' }, { transform: 'translateX(12px) rotate(3deg)' },
            { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' },
          ], { duration: 500 });
          C.pipAnim(pip, 'pip-shake');
          if (tries === 1 && !(L.counted && R.counted)) {
            await ctx.oops({ text: "Hmm! Let's count them." });
            C.pipMood(pip, 'think');
            await countSide(L);
            await ctx.wait(250);
            await countSide(R);
            await ctx.wait(300);
          } else {
            await ctx.oops({ text: `Look! This car has ${W(win.n)}.` });
          }
          ctx.prompt(q, { spoken });
        }

        /* ---- correct! ---- */
        C.hush();
        L.group.classList.remove('is-focused'); R.group.classList.remove('is-focused');
        win.group.classList.add('cc-winner');
        win.clowns.forEach((c, i) => { c.inner.style.animationDelay = i * 0.08 + 's'; c.el.classList.add('cc-dance'); });
        win.flip.classList.add('cc-squirt');
        squirt();
        C.sfx.honk();
        ctx.setTimeout(() => C.sfx.honk(), 450);
        showTotal(L); showTotal(R);
        C.pipMood(pip, 'wow');
        C.pipAnim(pip, 'pip-jump');
        const cmp = fewer ? 'fewer than' : 'more than';
        const yes = C.pick(['Yes!', 'Hooray!', 'You got it!', 'Woo-hoo!']);
        await ctx.correct({
          at: win.group,
          praise: `${yes} This car has ${W(win.n)} ${clownsWord(win.n)}. ${cap(W(win.n))} is ${cmp} ${W(lose.n)}!`,
        });
        await ctx.wait(1200);
        win.clowns.forEach((c) => c.el.classList.remove('cc-dance'));
        sign.classList.add('cc-sign-hidden');
        await driveOff(L, R);
      }
    },
  });
})();
