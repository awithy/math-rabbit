/* Clown Cars — clowns on clown cars, counting and sums.
 * Rounds (mixed; sums respect C.mathOps()):
 *  - compare (v1): which car has MORE (or FEWER) clowns? Pick a car.
 *  - more: "The red car has more clowns. How many more?" The hint / count-together lines the clowns up in two
 *    rows holding hands; the extras with no partner glow and wave. Shows 6 − 4 = 2 (or 4 + 2 = 6 if only adding).
 *  - story +: a clowns on the car, honk, b more run in and jump on. "How many clowns now?"
 *  - story −: a clowns on the car, b jump off and cartwheel away. "How many are left?"
 *    From 10 right answers on, the car often hides behind a magic curtain; Space / 👀 / clicking the curtain peeks.
 */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e';

  const WIGS = ['#ff7b00', '#3a86ff', '#06d6a0', '#ff6fae', '#8338ec', '#ffc93c', '#e63946'];
  const SUITS = ['#ffc93c', '#3a86ff', '#2ec4b6', '#ff6fae', '#8338ec', '#06d6a0', '#fb8500', '#e63946'];
  const CARS = [
    { body: '#ff4d6d', dot: '#ffc93c', name: 'red' }, { body: '#3a86ff', dot: '#fff4e0', name: 'blue' },
    { body: '#ffc93c', dot: '#ff4d6d', name: 'yellow' }, { body: '#8338ec', dot: '#ffc93c', name: 'purple' },
    { body: '#06d6a0', dot: '#ff6fae', name: 'green' }, { body: '#fb8500', dot: '#fff4e0', name: 'orange' },
    { body: '#ff6fae', dot: '#3a86ff', name: 'pink' },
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
<svg class="cs-clown-svg" viewBox="0 -10 100 142" aria-hidden="true">
  <ellipse cx="50" cy="128" rx="34" ry="4" fill="rgba(0,0,0,.18)"/>
  <ellipse cx="33" cy="122" rx="17" ry="8" fill="${o.shoe}" stroke="${INK}" stroke-width="${sw}"/>
  <ellipse cx="67" cy="122" rx="17" ry="8" fill="${o.shoe}" stroke="${INK}" stroke-width="${sw}"/>
  <g class="cs-arm-l"><path d="M32 82 Q16 86 14 100" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
    <path d="M32 82 Q16 86 14 100" fill="none" stroke="${o.suit}" stroke-width="6.5" stroke-linecap="round"/>
    <circle cx="14" cy="102" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
  <g class="cs-arm-r"><path d="M68 82 Q84 86 86 100" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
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
  <g class="cs-eyes"><ellipse cx="42" cy="38" rx="3" ry="4.4" fill="${INK}"/><ellipse cx="58" cy="38" rx="3" ry="4.4" fill="${INK}"/></g>
  <circle cx="33" cy="49" r="5" fill="#ffb3c7"/><circle cx="67" cy="49" r="5" fill="#ffb3c7"/>
  <path d="M37 52 Q50 66 63 52 Q50 58 37 52 Z" fill="#e63946" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <g class="cs-nose"><circle cx="50" cy="46" r="7.5" fill="#ff2e4d" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="47.5" cy="43.5" r="2.2" fill="#fff" opacity=".85"/></g>
</svg>`;
  }

  function carSVG(c) {
    const sw = 5;
    const wheel = (x) => `
      <g class="cs-wheel-wrap"><g class="cs-wheel">
        <circle cx="${x}" cy="140" r="27" fill="${INK}"/>
        <circle cx="${x}" cy="140" r="15" fill="#fff4e0" stroke="${INK}" stroke-width="3"/>
        <path d="M${x - 13} 140 H${x + 13} M${x} 127 V153" stroke="${c.body}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${x}" cy="140" r="4" fill="${INK}"/>
      </g></g>`;
    const petals = [0, 60, 120, 180, 240, 300]
      .map((a) => `<ellipse cx="248" cy="38" rx="6" ry="9" transform="rotate(${a} 248 48)" fill="#ff6fae" stroke="${INK}" stroke-width="2.5"/>`).join('');
    return `
<svg class="cs-car-svg" viewBox="0 -12 280 194" aria-hidden="true">
  <ellipse cx="142" cy="170" rx="128" ry="9" fill="rgba(0,0,0,.2)"/>
  <g class="cs-car-body">
    <rect x="4" y="116" width="24" height="12" rx="5" fill="#b8b8c8" stroke="${INK}" stroke-width="4"/>
    <circle class="cs-exhaust" cx="5" cy="122" r="3" fill="${INK}"/>
    <!-- horn on the roof -->
    <g class="cs-horn">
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
    <path class="cs-door" d="M100 90 H150 V132 H106 Q96 112 100 90 Z" fill="rgba(255,255,255,.15)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="136" y="98" width="10" height="5" rx="2.5" fill="${INK}"/>
    <circle cx="254" cy="106" r="9" fill="#fff59e" stroke="${INK}" stroke-width="3.5"/>
    <rect x="242" y="130" width="32" height="10" rx="5" fill="#d0d0dc" stroke="${INK}" stroke-width="3.5"/>
    <!-- squirting flower on the hood -->
    <g class="cs-flower">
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

  /* ------------------------------------------------------------ more sounds (v2) */
  const pitter = () => C.audio.tone(320, 0.05, { type: 'sine', vol: 0.07, slideTo: 190 });
  const swish = () => C.audio.noise(0.6, { freq: 600, freqTo: 2400, q: 0.8, vol: 0.18 });
  const linkPop = (k) => C.audio.tone(C.audio.mtof(C.audio.PENTA[k % 12]) * 2, 0.12, { type: 'sine', vol: 0.12 });

  /* Sums as plain objects shaped like C.makeSum() output. */
  function mkSum(a, b, op) {
    const plus = op === '+';
    return {
      a, b, op, answer: plus ? a + b : a - b,
      text: `${a} ${plus ? '+' : '−'} ${b}`,
      spoken: `${W(a)} ${plus ? 'plus' : 'minus'} ${W(b)}`,
      spokenTake: `${W(a)} ${plus ? 'and' : 'take away'} ${W(b)}`,
    };
  }
  /* "4 + [2] = 6" — the missing-part sum, used for "how many more?" when only adding is allowed. */
  const missingEqHTML = (small, diff, big) =>
    `<div class="equation small"><span class="eq-num">${small}</span><span class="eq-op eq-plus">+</span>` +
    `<span class="eq-ans eq-known">${diff}</span><span class="eq-op eq-eq">=</span><span class="eq-num">${big}</span></div>`;

  /* Three answer choices: the answer and two near misses (±1/±2), all 1..10, shuffled. */
  function makeOptions(ans) {
    const near = C.shuffle([ans - 1, ans + 1].filter((v) => v >= 1 && v <= 10));
    const far = C.shuffle([ans - 2, ans + 2, ans + 3, ans - 3].filter((v) => v >= 1 && v <= 10));
    const opts = [ans, near[0]];
    for (const v of near.slice(1).concat(far)) { if (opts.length >= 3) break; if (!opts.includes(v)) opts.push(v); }
    return C.shuffle(opts);
  }

  /* ------------------------------------------------------------ game */
  C.registerGame({
    id: 'clownstories', title: 'Clown Stories', icon: '🤡', color: '#f3722c', math: true,
    intro: 'Clown cars! How many clowns?',
    skill: { start: 5, min: 3, max: 10 },

    async start(ctx) {
      const stage = ctx.stage;
      stage.innerHTML = `
        <div class="cs-scene">
          <div class="cs-slot cs-slot-l"></div>
          <div class="cs-mid">
            <div class="cs-sign cs-sign-hidden"><span class="cs-sign-word">MORE</span><span class="cs-sign-q">?</span></div>
            <div class="cs-pipwrap">${C.pip({ size: 170, mood: 'happy', className: 'pip-bounce' })}</div>
          </div>
          <div class="cs-slot cs-slot-r"></div>
          <div class="cs-top">
            <div class="cs-eqwrap"></div>
            <div class="cs-answers answers-row"></div>
            <div class="cs-peek cs-peek-hidden" role="button" aria-label="peek"></div>
          </div>
        </div>`;
      const scene = stage.querySelector('.cs-scene');
      const slotL = stage.querySelector('.cs-slot-l');
      const slotR = stage.querySelector('.cs-slot-r');
      const pip = stage.querySelector('.pip');
      const sign = stage.querySelector('.cs-sign');
      const signWord = stage.querySelector('.cs-sign-word');
      const top = stage.querySelector('.cs-top');
      const eqWrap = stage.querySelector('.cs-eqwrap');
      const answers = stage.querySelector('.cs-answers');
      const peekBtn = stage.querySelector('.cs-peek');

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
        const cl = e.target.closest && e.target.closest('.cs-clown');
        if (!cl || !stage.contains(cl)) return;
        noseHonk();
        cl.classList.remove('cs-honked'); void cl.offsetWidth; cl.classList.add('cs-honked');
      };
      stage.addEventListener('pointerdown', onPointer);
      ctx.addCleanup(() => stage.removeEventListener('pointerdown', onPointer));

      // Clicking Pip makes Pip jump.
      pip.addEventListener('click', () => { C.sfx.boing(); C.pipAnim(pip, 'pip-jump'); });

      let lastPair = '';
      let firstRound = true;
      let toldPeek = false;
      const NAMED = CARS.filter((c) => ['red', 'blue', 'yellow', 'purple', 'green'].includes(c.name));

      /* ---- pick the two counts (more / fewer round) ---- */
      function pickCounts() {
        const max = ctx.skill.max;
        let dMin, dMax;
        if (max <= 5) { dMin = 2; dMax = max - 1; } else if (max <= 7) { dMin = 2; dMax = 3; } else { dMin = 1; dMax = 3; }
        const pairs = [];
        const lo = Math.max(1, max - 5); // v2: keep the counts big once the child can handle it
        for (let a = lo; a <= max; a++) for (let b = a + dMin; b <= Math.min(max, a + dMax); b++) pairs.push([a, b]);
        let opts = pairs.filter((p) => p.join() !== lastPair);
        if (!opts.length) opts = pairs;
        const p = C.pick(opts);
        lastPair = p.join();
        return C.rand(0, 1) ? p : [p[1], p[0]];
      }

      /* ---- build one side: car + clowns on planks ---- */
      function makeSide(side, n, carColor) {
        const root = C.el('div', 'cs-side cs-side-' + side);
        const group = C.el('div', 'cs-group');
        const rowsWrap = C.el('div', 'cs-rows');
        const clowns = [];
        const wigs = C.shuffle(WIGS), suits = C.shuffle(SUITS);
        for (let r = 0; r * 5 < n; r++) {
          const row = C.el('div', 'cs-row');
          for (let i = r * 5; i < Math.min(n, r * 5 + 5); i++) {
            const o = {
              wig: wigs[i % wigs.length], suit: suits[i % suits.length], dot: '#fff',
              shoe: C.pick(['#e63946', '#3a86ff', '#8338ec', '#06d6a0']), hat: C.pick(['#ffc93c', '#ff6fae', '#2ec4b6', '#3a86ff']),
              style: (i + C.rand(0, 3)) % 4,
            };
            if (o.suit === '#ffc93c' || o.suit === '#06d6a0') o.dot = '#e63946';
            const el = C.el('div', 'cs-clown cs-hidden');
            el.innerHTML = `<div class="cs-clown-in" style="animation-delay:${-Math.random() * 2}s">${clownSVG(o)}</div>`;
            row.appendChild(el);
            clowns.push({ el, inner: el.firstChild });
          }
          rowsWrap.appendChild(row);
        }
        const carWrap = C.el('div', 'cs-car');
        carWrap.innerHTML = `<div class="cs-car-flip">${carSVG(carColor)}</div><div class="cs-total"></div>`;
        group.append(rowsWrap, carWrap);
        root.appendChild(group);
        (side === 'l' ? slotL : slotR).appendChild(root);
        return {
          side, n, root, group, clowns, carWrap, car: carColor, rowsWrap,
          flip: carWrap.querySelector('.cs-car-flip'),
          door: carWrap.querySelector('.cs-door'),
          exhaust: carWrap.querySelector('.cs-exhaust'),
          total: carWrap.querySelector('.cs-total'),
          counted: false,
        };
      }

      const puff = (sd) => {
        const p = C.center(sd.exhaust);
        backfire();
        C.confetti({ x: p.x, y: p.y, count: 26, power: 0.55 });
        sd.carWrap.classList.remove('cs-jolt'); void sd.carWrap.offsetWidth; sd.carWrap.classList.add('cs-jolt');
      };
      const squash = (sd) => sd.flip.animate([
        { transform: 'scale(1,1)' }, { transform: 'scale(1.12,.86)' }, { transform: 'scale(.95,1.06)' }, { transform: 'scale(1,1)' },
      ], { duration: 360, easing: 'ease-out' });
      const shakeCar = (sd) => sd.flip.animate([
        { transform: 'translateX(0)' }, { transform: 'translateX(-14px) rotate(-3deg)' }, { transform: 'translateX(12px) rotate(3deg)' },
        { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' },
      ], { duration: 500 });
      const rowsOnOff = (sd) => sd.rowsWrap.querySelectorAll('.cs-row').forEach((row) => {
        row.classList.toggle('cs-row-on', [...row.children].some((c) => !c.classList.contains('cs-hidden') && c.parentNode === row));
      });

      async function driveIn(sides) {
        sides.forEach((sd) => {
          sd.carWrap.classList.add('cs-driving');
          const from = sd.side === 'l' ? -1 : 1;
          sd.root.animate([{ transform: `translateX(${from * 75}vw)` }, { transform: 'translateX(0)' }],
            { duration: 2000, easing: 'cubic-bezier(.25,.7,.3,1)', fill: 'both' });
        });
        C.sfx.honk();
        ctx.setTimeout(() => C.sfx.honk(), 900);
        await ctx.wait(2000);
        sides.forEach((sd) => { sd.carWrap.classList.remove('cs-driving'); sd.carWrap.classList.add('cs-park'); });
        // one of them backfires a puff of confetti
        puff(C.pick(sides));
        await ctx.wait(500);
      }

      function popOne(sd, i) {
        const c = sd.clowns[i];
        const d = c.el.getBoundingClientRect(), door = sd.door.getBoundingClientRect();
        const dx = door.left + door.width / 2 - (d.left + d.width / 2);
        const dy = door.top + door.height / 2 - (d.top + d.height / 2);
        c.el.classList.remove('cs-hidden');
        c.el.parentNode.classList.add('cs-row-on');
        c.el.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.9)`, opacity: 1, offset: 0.55 },
          { transform: 'translate(0,0) scale(1.08, .9)', offset: 0.85 },
          { transform: 'none' },
        ], { duration: 650, easing: 'ease-out' });
        squash(sd);
        squeak(i);
      }

      /* list: [{ sd, n }] — pop the first n clowns of each car out of its door. */
      async function popClowns(list) {
        const most = Math.max(...list.map((x) => x.n));
        for (let i = 0; i < most; i++) {
          list.forEach((x, j) => {
            if (i >= x.n) return;
            if (j === 0) popOne(x.sd, i); else ctx.setTimeout(() => popOne(x.sd, i), 130);
          });
          await ctx.wait(i < 5 ? 420 : 340);
        }
        C.sfx.boing();
        await ctx.wait(500);
      }

      /* Light up clowns one at a time with a number bubble, a note and the spoken number. */
      async function countList(list, from = 1) {
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          c.el.querySelectorAll('.cs-num').forEach((b) => b.remove());
          c.el.classList.add('cs-lit');
          c.el.appendChild(C.el('div', 'cs-num', String(from + i)));
          C.sfx.note(from + i);
          ctx.say(W(from + i), { caption: false });
          await ctx.wait(720);
          c.el.classList.remove('cs-lit');
        }
      }

      async function countSide(sd) {
        sd.group.classList.add('cs-counting');
        await countList(sd.clowns.slice(0, sd.n));
        showTotal(sd);
        await ctx.say(`This car has ${W(sd.n)}!`);
        sd.group.classList.remove('cs-counting');
      }

      function showTotal(sd, nums = true) {
        sd.total.textContent = sd.n;
        sd.total.classList.add('cs-total-show');
        if (!nums || sd.counted) return;
        sd.counted = true;
        sd.clowns.slice(0, sd.n).forEach((c, i) => {
          if (!c.el.querySelector('.cs-num')) c.el.appendChild(C.el('div', 'cs-num', String(i + 1)));
        });
      }

      async function driveOff(sides) {
        // clowns hop back in, last one first
        const most = Math.max(...sides.map((sd) => sd.n));
        for (let i = most - 1; i >= 0; i--) {
          sides.forEach((sd) => {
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
        sides.forEach((sd) => { sd.total.classList.remove('cs-total-show'); sd.carWrap.classList.add('cs-turn'); });
        await ctx.wait(450);
        C.sfx.honk();
        C.sfx.whoosh();
        sides.forEach((sd) => {
          sd.carWrap.classList.add('cs-driving');
          const to = sd.side === 'l' ? -1 : 1;
          sd.root.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${to * 80}vw)` }],
            { duration: 1400, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' });
        });
        ctx.setTimeout(() => puff(C.pick(sides)), 150);
        await ctx.wait(1450);
        sides.forEach((sd) => sd.root.remove());
      }

      /* ---- the top strip: equation card, answer cards, peek button ---- */
      function setMode(q, story) {
        scene.classList.toggle('cs-q', q);
        scene.classList.toggle('cs-story', !!story);
        top.classList.toggle('cs-top-on', q);
        eqWrap.innerHTML = '';
        answers.innerHTML = '';
        setHint(null);
        sign.classList.add('cs-sign-hidden');
        sign.classList.remove('cs-sign-fewer', 'cs-sign-two');
        C.pipMood(pip, 'happy');
      }
      function setHint(icon) {
        peekBtn.classList.toggle('cs-peek-hidden', !icon);
        if (icon) peekBtn.innerHTML = `<span>${icon}</span>`;
      }
      function makeCards(values) {
        answers.innerHTML = '';
        return values.map((v, i) => {
          const b = C.el('div', 'answer-btn cs-card', String(v));
          b.style.animationDelay = i * 0.09 + 's';
          answers.appendChild(b);
          return b;
        });
      }

      /**
       * Wait for an answer: a card (click / arrows + Enter/Space / its number key), any other number key
       * (counts as an answer too), or — if `hintEls` is given — Space or a click on one of them, which resolves 'hint'.
       */
      function ask(values, cards, hintEls) {
        return new Promise((resolve) => {
          let done = false;
          const ch = C.makeChoice({ buttons: cards, values, start: 1, layer: { push: (fn) => ctx.onKey(fn) } });
          const unKey = ctx.onKey((e) => {
            if (done) return false;
            if (hintEls && (e.key === ' ' || e.code === 'Space')) { finish('hint'); return true; }
            const n = C.keyNumber(e);
            if (n != null && !values.includes(n)) { finish(n); return true; }
            return false;
          });
          const onHint = (e) => { e.preventDefault(); e.stopPropagation(); finish('hint'); };
          (hintEls || []).forEach((h) => h.addEventListener('click', onHint));
          ch.promise.then((i) => finish(values[i]));
          function finish(v) {
            if (done) return;
            done = true;
            ch.cancel(); unKey();
            (hintEls || []).forEach((h) => h.removeEventListener('click', onHint));
            cards.forEach((b) => b.classList.remove('is-focused'));
            if (ctx.alive) resolve(v);
          }
          ctx.addCleanup(() => { done = true; ch.cancel(); });
        });
      }
      const markWrong = (cards, values, v) => {
        const i = values.indexOf(v);
        if (i < 0) return;
        cards[i].classList.remove('wrong'); void cards[i].offsetWidth; cards[i].classList.add('wrong');
      };
      const markRight = (cards, values, v) => {
        setHint(null);
        const i = values.indexOf(v);
        cards.forEach((b, j) => { if (j !== i) b.classList.add('cs-card-dim'); });
        if (i >= 0) { cards[i].classList.remove('wrong'); cards[i].classList.add('right'); }
        return cards[i] || answers;
      };

      function celebrate(sd, dancers) {
        sd.group.classList.add('cs-winner');
        dancers.forEach((c, i) => { c.inner.style.animationDelay = i * 0.08 + 's'; c.el.classList.add('cs-dance'); });
        sd.flip.classList.add('cs-squirt');
        squirt();
        C.sfx.honk();
        ctx.setTimeout(() => C.sfx.honk(), 450);
        C.pipMood(pip, 'wow');
        C.pipAnim(pip, 'pip-jump');
      }
      const stopDance = (sd) => sd.clowns.forEach((c) => c.el.classList.remove('cs-dance', 'cs-extra'));
      const yesWord = () => C.pick(['Yes!', 'Hooray!', 'You got it!', 'Woo-hoo!']);

      /* ================================================================ round: MORE or FEWER (v1) */
      async function roundCompare() {
        setMode(false);
        const [nL, nR] = pickCounts();
        const max = ctx.skill.max;
        const fewer = max >= 6 && Math.random() < 0.35;
        const cols = C.shuffle(CARS);
        const L = makeSide('l', nL, cols[0]);
        const R = makeSide('r', nR, cols[1]);
        const right = fewer ? (nL < nR ? 0 : 1) : (nL > nR ? 0 : 1);
        const sides = [L, R];
        const win = sides[right], lose = sides[1 - right];

        ctx.prompt(firstRound ? 'Here come the clown cars!' : 'Beep beep!', { speak: false });
        await driveIn(sides);
        if (firstRound) { ctx.say('Honk honk! Here come the clown cars!'); firstRound = false; }
        await popClowns([{ sd: L, n: nL }, { sd: R, n: nR }]);

        const word = fewer ? 'FEWER' : 'MORE';
        signWord.textContent = word;
        sign.classList.toggle('cs-sign-fewer', fewer);
        sign.classList.remove('cs-sign-hidden');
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
          shakeCar(sides[pick]);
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
        celebrate(win, win.clowns);
        showTotal(L); showTotal(R);
        const cmp = fewer ? 'fewer than' : 'more than';
        await ctx.correct({
          at: win.group,
          praise: `${yesWord()} This car has ${W(win.n)} ${clownsWord(win.n)}. ${cap(W(win.n))} is ${cmp} ${W(lose.n)}!`,
        });
        await ctx.wait(1200);
        stopDance(win);
        sign.classList.add('cs-sign-hidden');
        await driveOff(sides);
      }

      /* ================================================================ round: HOW MANY MORE? */
      let lastMore = '';
      function pickMore() {
        const max = Math.max(4, ctx.skill.max);
        const maxDiff = max <= 6 ? 3 : max <= 8 ? 4 : 5;
        for (let t = 0; t < 20; t++) {
          const big = C.rand(3, max);
          const diff = C.rand(1, Math.min(maxDiff, big - 1));
          const key = big + ',' + diff;
          if (key !== lastMore || t === 19) { lastMore = key; return [big, big - diff]; }
        }
        return [5, 3];
      }

      /* The clowns hop off the cars into two rows, paired one-to-one; the extras glow and wave. */
      async function lineUp(more, less) {
        sign.classList.add('cs-sign-hidden');
        const lu = C.el('div', 'cs-lineup');
        const badge = (sd) => `<div class="cs-lu-badge">${carSVG(sd.car)}</div>`;
        lu.appendChild(C.el('div', 'cs-lu-col cs-lu-head',
          `<div class="cs-lu-cell">${badge(more)}</div><div class="cs-lu-gap"></div><div class="cs-lu-cell">${badge(less)}</div>`));
        const cols = [];
        for (let i = 0; i < more.n; i++) {
          const col = C.el('div', 'cs-lu-col');
          col.style.setProperty('--cs-top', more.car.body);
          col.style.setProperty('--cs-bot', less.car.body);
          const t = C.el('div', 'cs-lu-cell cs-lu-on cs-lu-t');
          const g = C.el('div', 'cs-lu-gap');
          const b = C.el('div', 'cs-lu-cell cs-lu-b' + (i < less.n ? ' cs-lu-on' : ''));
          if (i === 0) { t.classList.add('cs-lu-first'); b.classList.add('cs-lu-first'); }
          if (i === more.n - 1) t.classList.add('cs-lu-last');
          if (i === less.n - 1) b.classList.add('cs-lu-last');
          if (i < less.n) g.innerHTML = '<div class="cs-lu-link"></div>';
          col.append(t, g, b);
          lu.appendChild(col);
          cols.push({ t, g, b });
        }
        scene.appendChild(lu);
        const sr = scene.getBoundingClientRect(), ar = answers.getBoundingClientRect();
        lu.style.top = Math.round(ar.bottom - sr.top + 16) + 'px';
        // FLIP: move each clown into its spot, then animate from where it was.
        const moves = [];
        for (let i = 0; i < more.n; i++) {
          [[more, cols[i].t], [less, cols[i].b]].forEach(([sd, cell]) => {
            if (i >= sd.n) return;
            const c = sd.clowns[i];
            moves.push({ c, r0: c.el.getBoundingClientRect(), cell });
          });
        }
        moves.forEach((m) => m.cell.prepend(m.c.el));
        moves.forEach(({ c, r0 }, k) => {
          c.el.getAnimations().forEach((a) => a.cancel());
          const r1 = c.el.getBoundingClientRect();
          const dx = r0.left - r1.left, dy = r0.top - r1.top;
          c.el.animate([
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(1.05)`, offset: 0.5 },
            { transform: 'translate(0, 0) scale(1.08, .9)', offset: 0.85 },
            { transform: 'none' },
          ], { duration: 650, delay: k * 90, easing: 'ease-in-out', fill: 'backwards' });
          ctx.setTimeout(() => squeak(k % 8), k * 90 + 300);
        });
        [more, less].forEach((sd) => sd.rowsWrap.querySelectorAll('.cs-row').forEach((r) => r.classList.remove('cs-row-on')));
        lu.classList.add('cs-lu-planks');
        await ctx.wait(moves.length * 90 + 700);
        // hold hands, pair by pair
        for (let i = 0; i < less.n; i++) {
          cols[i].g.classList.add('cs-lu-linked');
          [more.clowns[i], less.clowns[i]].forEach((c) => c.el.animate(
            [{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 260 }));
          linkPop(i);
          await ctx.wait(260);
        }
        await ctx.wait(200);
        const extras = more.clowns.slice(less.n, more.n);
        extras.forEach((c, k) => { c.inner.style.animationDelay = k * 0.1 + 's'; c.el.classList.add('cs-extra'); });
        C.sfx.sparkle();
        return { lu, extras };
      }

      async function countExtras(extras) {
        C.pipMood(pip, 'think');
        await countList(extras);
        C.pipMood(pip, 'happy');
      }

      async function roundMore() {
        setMode(true);
        const [big, small] = pickMore();
        const diff = big - small;
        const cols = C.shuffle(NAMED);
        const moreLeft = C.rand(0, 1) === 1;
        const L = makeSide('l', moreLeft ? big : small, cols[0]);
        const R = makeSide('r', moreLeft ? small : big, cols[1]);
        const sides = [L, R];
        const more = moreLeft ? L : R, less = moreLeft ? R : L;
        const take = C.mathOps().includes('-');

        ctx.prompt(firstRound ? 'Here come the clown cars!' : 'Beep beep!', { speak: false });
        await driveIn(sides);
        if (firstRound) { ctx.say('Honk honk! Here come the clown cars!'); firstRound = false; }
        await popClowns([{ sd: L, n: L.n }, { sd: R, n: R.n }]);

        signWord.innerHTML = '<span class="cs-sign-small">how many</span>MORE';
        sign.classList.add('cs-sign-two');
        sign.classList.remove('cs-sign-hidden');
        C.pipAnim(pip, 'pip-jump');
        const values = makeOptions(diff);
        const cards = makeCards(values);
        setHint('💡');
        const q = 'How many more clowns?';
        const spoken = `The ${more.car.name} car has more clowns. How many more?`;
        ctx.prompt(q, { spoken });

        let misses = 0, line = null, rightCard = null;
        const eqHTML = () => (take
          ? C.equationHTML(mkSum(big, small, '-'), { answer: true, className: 'small' })
          : missingEqHTML(small, diff, big));
        const eqText = take ? `${big} − ${small} = ${diff}` : `${small} + ${diff} = ${big}`;
        const eqSpoken = take ? `${cap(W(big))} take away ${W(small)} is ${W(diff)}!`
          : `${cap(W(small))} and ${W(diff)} more makes ${W(big)}!`;
        while (true) {
          const v = await ask(values, cards, line ? null : [peekBtn]);
          if (v === 'hint') {
            C.hush(); setHint(null);
            line = await lineUp(more, less);
            ctx.prompt(q, { spoken: 'Every clown holds hands with a friend. How many have no friend?' });
            continue;
          }
          if (v === diff) break;
          misses++;
          C.hush();
          markWrong(cards, values, v);
          C.pipAnim(pip, 'pip-shake');
          if (misses === 1) {
            setHint(null);
            await ctx.oops({ text: line ? "Let's count the clowns with no friend." : "Let's line them up and see!" });
            if (!line) line = await lineUp(more, less);
            await countExtras(line.extras);
            ctx.prompt(q, { spoken: 'How many more clowns?' });
          } else {
            // show the answer, count it together and move on — no carrot
            await ctx.oops({ text: "Good try! Let's look together." });
            if (!line) line = await lineUp(more, less);
            rightCard = markRight(cards, values, diff);
            eqWrap.innerHTML = eqHTML();
            showTotal(L, false); showTotal(R, false);
            ctx.prompt(eqText, { speak: false });
            await countExtras(line.extras);
            await ctx.say(`${cap(W(diff))} more! ${eqSpoken}`);
            await ctx.wait(700);
            stopDance(more);
            await driveOff(sides);
            line.lu.remove();
            return;
          }
        }

        /* ---- correct! ---- */
        C.hush();
        rightCard = markRight(cards, values, diff);
        eqWrap.innerHTML = eqHTML();
        ctx.prompt(eqText, { speak: false });
        showTotal(L, false); showTotal(R, false);
        celebrate(more, line ? line.extras : more.clowns);
        await ctx.correct({ at: rightCard, praise: `${yesWord()} ${cap(W(diff))} more! ${eqSpoken}` });
        await ctx.wait(900);
        stopDance(more);
        await driveOff(sides);
        if (line) line.lu.remove();
      }

      /* ================================================================ round: CLOWN-CAR STORY (+ / −) */
      let lastStory = '';
      function makeCurtain(sd) {
        const cur = C.el('div', 'cs-curtain cs-curtain-open');
        cur.innerHTML = '<div class="cs-drape cs-drape-l"></div><div class="cs-drape cs-drape-r"></div>' +
          '<div class="cs-pelmet"><span class="cs-pelmet-star">?</span></div>';
        cur.style.height = sd.root.offsetHeight + 34 + 'px';
        slotL.appendChild(cur);
        return cur;
      }
      async function closeCurtain(cur) {
        cur.classList.remove('cs-curtain-open');
        swish();
        await ctx.wait(800);
      }
      async function openCurtain(cur) {
        if (cur.classList.contains('cs-curtain-open')) return;
        cur.classList.add('cs-curtain-open');
        swish();
        ctx.setTimeout(() => C.sfx.sparkle(), 350);
        await ctx.wait(800);
      }
      const wobbleCurtain = (cur) => cur && cur.querySelectorAll('.cs-drape').forEach((d) => d.animate(
        [{ rotate: '0deg' }, { rotate: '2deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: 420 }));

      /* b more clowns run in from the left along the floor and jump on (over the curtain if it is closed). */
      async function runIn(sd, from, count, cur) {
        const carR = sd.carWrap.getBoundingClientRect();
        const curR = cur && !cur.classList.contains('cs-curtain-open') ? cur.getBoundingClientRect() : null;
        const ground = carR.bottom - carR.height * 0.04;
        const dur = 1900, gap = 520;
        for (let k = 0; k < count; k++) {
          const c = sd.clowns[from + k];
          const r = c.el.getBoundingClientRect();
          const dy = ground - r.bottom;
          const startX = -(r.right + 30);
          const nearX = (curR ? curR.left : carR.left) - r.width * 0.9 - r.left;
          const peak = curR ? (curR.top - r.bottom - 24) : Math.min(-90, dy * 0.5 - 110);
          c.el.classList.remove('cs-hidden');
          c.el.parentNode.classList.add('cs-row-on');
          c.el.classList.add('cs-running');
          const a = c.el.animate([
            { transform: `translate(${startX}px, ${dy}px)` },
            { transform: `translate(${nearX}px, ${dy}px)`, offset: 0.58 },
            { transform: `translate(${nearX * 0.45}px, ${peak}px) scale(.95, 1.05)`, offset: 0.8 },
            { transform: 'translate(0, 0) scale(1.1, .88)', offset: 0.93 },
            { transform: 'none' },
          ], { duration: dur, delay: k * gap, easing: 'linear', fill: 'backwards' });
          for (let s = 0; s < 6; s++) ctx.setTimeout(pitter, k * gap + s * 180);
          ctx.setTimeout(() => { c.el.classList.remove('cs-running'); C.sfx.boing(); }, k * gap + dur * 0.6);
          ctx.setTimeout(() => { squeak(from + k); squash(sd); wobbleCurtain(curR && cur); }, k * gap + dur * 0.93);
          a.onfinish = () => c.el.classList.remove('cs-running');
        }
        await ctx.wait((count - 1) * gap + dur + 250);
      }

      /* The last `count` clowns jump off (out over the curtain) and cartwheel away to the left. */
      async function jumpOff(sd, keep, count, cur) {
        const carR = sd.carWrap.getBoundingClientRect();
        const curR = cur && !cur.classList.contains('cs-curtain-open') ? cur.getBoundingClientRect() : null;
        const ground = carR.bottom - carR.height * 0.04;
        const dur = 2000, gap = 600;
        for (let k = 0; k < count; k++) {
          const c = sd.clowns[keep + count - 1 - k];
          const r = c.el.getBoundingClientRect();
          const dy = ground - r.bottom;
          const landX = (curR ? curR.left : carR.left) - r.width * 1.1 - r.left;
          const peak = curR ? (curR.top - r.bottom - 30) : -120;
          const endX = -(r.right + 80);
          ctx.setTimeout(() => {
            c.el.style.transformOrigin = '50% 55%';
            const a = c.el.animate([
              { transform: 'none' },
              { transform: `translate(${landX * 0.25}px, ${peak}px) rotate(-60deg)`, offset: 0.25 },
              { transform: `translate(${landX}px, ${dy}px) rotate(-360deg)`, offset: 0.5 },
              { transform: `translate(${endX}px, ${dy}px) rotate(-1080deg)` },
            ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
            C.sfx.boing(); wobbleCurtain(curR && cur);
            ctx.setTimeout(() => C.sfx.whoosh(), dur * 0.5);
            a.onfinish = () => {
              c.el.classList.add('cs-hidden');
              c.el.style.transformOrigin = '';
              a.cancel();
              rowsOnOff(sd);
            };
          }, k * gap);
        }
        await ctx.wait((count - 1) * gap + dur + 250);
      }

      async function roundStory(op) {
        setMode(true, true);
        const max = Math.max(4, ctx.skill.max);
        let a, b;
        for (let t = 0; t < 20; t++) {
          if (op === '+') { const ans = C.rand(3, max); b = C.rand(1, Math.min(5, ans - 1)); a = ans - b; }
          else { a = C.rand(3, max); b = C.rand(1, Math.min(5, a - 1)); }
          if (`${op}${a},${b}` !== lastStory) break;
        }
        lastStory = `${op}${a},${b}`;
        const p = mkSum(a, b, op);
        const total = ctx.skill.total;
        const hidden = total >= 10 && Math.random() < (total >= 16 ? 0.85 : 0.6);
        const sd = makeSide('l', op === '+' ? a + b : a, C.pick(CARS));
        const cur = hidden ? makeCurtain(sd) : null;

        ctx.prompt(firstRound ? 'Here comes a clown car!' : 'Beep beep!', { speak: false });
        await driveIn([sd]);
        if (firstRound) firstRound = false;
        await popClowns([{ sd, n: a }]);
        ctx.prompt(`${a} ${clownsWord(a)}!`, { speak: false });
        await ctx.say(`${cap(W(a))} ${clownsWord(a)}!`);
        if (cur) {
          ctx.say('Into the magic curtain!');
          C.sfx.drumroll(0.7);
          await closeCurtain(cur);
          await ctx.wait(300);
        }
        if (op === '+') {
          C.sfx.honk();
          ctx.prompt(`${a} + ${b} more!`, { speak: false });
          await ctx.say(`Honk honk! ${cap(W(b))} more ${clownsWord(b)}!`);
          await runIn(sd, a, b, cur);
        } else {
          ctx.prompt(`${a} − ${b} jump off!`, { speak: false });
          await ctx.say(`Uh oh! ${cap(W(b))} ${b === 1 ? 'clown jumps' : 'clowns jump'} off!`);
          await jumpOff(sd, a - b, b, cur);
          sd.n = a - b;
        }
        const onCar = sd.clowns.slice(0, sd.n);

        eqWrap.innerHTML = C.equationHTML(p, { className: 'small' });
        const values = makeOptions(p.answer);
        const cards = makeCards(values);
        const q = `${p.text} = ?`;
        const spoken = op === '+' ? `${cap(p.spokenTake)} more. How many clowns now?` : `${cap(p.spokenTake)}. How many are left?`;
        let peeked = !cur;
        if (!peeked) setHint('👀');
        C.pipMood(pip, 'think');
        ctx.prompt(q, { spoken });
        if (!peeked && !toldPeek) { toldPeek = true; ctx.say('Psst! Press the eyes to peek.', { interrupt: false }); }

        let misses = 0;
        const eqSpoken = `${cap(p.spoken.replace('minus', 'take away'))} is ${W(p.answer)}!`;
        while (true) {
          const v = await ask(values, cards, peeked ? null : [peekBtn, cur]);
          if (v === 'hint') {
            C.hush(); setHint(null); peeked = true;
            await openCurtain(cur);
            ctx.prompt(q, { spoken: op === '+' ? 'How many clowns now?' : 'How many are left?' });
            continue;
          }
          if (v === p.answer) break;
          misses++;
          C.hush();
          markWrong(cards, values, v);
          shakeCar(sd);
          C.pipAnim(pip, 'pip-shake');
          if (misses === 1) {
            await ctx.oops({ text: "Let's count them together!" });
            if (!peeked) { setHint(null); peeked = true; await openCurtain(cur); }
            sd.group.classList.add('cs-counting');
            await countList(onCar);
            sd.group.classList.remove('cs-counting');
            ctx.prompt(q, { spoken: op === '+' ? 'How many clowns now?' : 'How many are left?' });
          } else {
            await ctx.oops({ text: "Good try! Let's look together." });
            if (!peeked) { setHint(null); peeked = true; await openCurtain(cur); }
            markRight(cards, values, p.answer);
            eqWrap.innerHTML = C.equationHTML(p, { answer: true, className: 'small' });
            ctx.prompt(`${p.text} = ${p.answer}`, { speak: false });
            await countList(onCar);
            showTotal(sd, false);
            await ctx.say(eqSpoken);
            await ctx.wait(700);
            await driveOff([sd]);
            if (cur) cur.remove();
            return;
          }
        }

        /* ---- correct! ---- */
        C.hush();
        const rightCard = markRight(cards, values, p.answer);
        eqWrap.innerHTML = C.equationHTML(p, { answer: true, className: 'small' });
        ctx.prompt(`${p.text} = ${p.answer}`, { speak: false });
        if (!peeked) { C.sfx.drumroll(0.6); await ctx.wait(600); await openCurtain(cur); }
        showTotal(sd, false);
        celebrate(sd, onCar);
        await ctx.correct({ at: rightCard, praise: `${yesWord()} ${eqSpoken}` });
        await ctx.wait(900);
        stopDance(sd);
        if (cur) cur.classList.add('cs-curtain-gone');
        await driveOff([sd]);
        if (cur) cur.remove();
      }

      /* ================================================================ main loop */
      const recent = [];
      function pickType() {
        const ops = C.mathOps();
        const force = C._ccForce || new URLSearchParams(location.search).get('cc'); // testing hook
        if (force) return force;
        if (!ops.length) return 'compare';
        const sums = ['more', 'add'].concat(ops.includes('-') ? ['take'] : []);
        let t = C.pick(sums);
        if (recent.length >= 2 && recent[0] === t && recent[1] === t) {
          t = C.pick(sums.filter((x) => x !== t));
        }
        return t;
      }
      while (true) {
        const type = pickType();
        recent.push(type); if (recent.length > 2) recent.shift();
        if (type === 'compare') await roundCompare();
        else if (type === 'more') await roundMore();
        else await roundStory(type === 'add' ? '+' : '-');
      }
    },
  });
})();
