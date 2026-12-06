/* Juggle Count — Pip juggles; count them, add two colours, take some away, find what is behind Pip's back. */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e';
  const COLORS = ['#e63946', '#ffc93c', '#3a86ff', '#2ec4b6', '#8338ec', '#ff6fae', '#fb8500', '#06d6a0'];

  /* ---------------- Item art ---------------- */
  let uid = 0;
  const svg = (inner) => `<svg viewBox="0 0 100 100" width="100%" height="100%">${inner}</svg>`;
  function ball(c) {
    return svg(`<circle cx="50" cy="50" r="40" fill="${c}" stroke="${INK}" stroke-width="6"/>
      <path d="M13 46 Q50 66 87 46" fill="none" stroke="#fff" stroke-width="8" opacity=".85"/>
      <ellipse cx="35" cy="29" rx="11" ry="6" fill="#fff" opacity=".6" transform="rotate(-30 35 29)"/>`);
  }
  function ring(c) {
    return svg(`<circle cx="50" cy="50" r="33" fill="none" stroke="${INK}" stroke-width="24"/>
      <circle cx="50" cy="50" r="33" fill="none" stroke="${c}" stroke-width="13"/>
      <path d="M27 31 A30 30 0 0 1 48 19" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>`);
  }
  function club(c) {
    const id = 'jgclub' + (++uid);
    const body = 'M50 5 C57 5 58 13 55 20 C52 27 53 33 57 42 C68 62 67 81 59 92 C55 97 45 97 41 92 C33 81 32 62 43 42 C47 33 48 27 45 20 C42 13 43 5 50 5Z';
    return svg(`<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
      <path d="${body}" fill="#fff"/>
      <g clip-path="url(#${id})"><rect x="0" y="0" width="100" height="16" fill="${c}"/>
        <rect x="0" y="46" width="100" height="10" fill="${c}"/><rect x="0" y="64" width="100" height="36" fill="${c}"/></g>
      <path d="${body}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="44" cy="74" rx="3.5" ry="9" fill="#fff" opacity=".55"/>`);
  }
  function star(c) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 19 : 44, a = (Math.PI / 5) * i - Math.PI / 2;
      d += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (54 + Math.sin(a) * r).toFixed(1);
    }
    return svg(`<path d="${d}Z" fill="${c}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="40" cy="42" r="4" fill="${INK}"/><circle cx="60" cy="42" r="4" fill="${INK}"/>
      <path d="M42 56 Q50 63 58 56" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`);
  }
  const emoji = (e) => () => `<span class="ju-emoji">${e}</span>`;
  const KINDS = [
    { one: 'ball', many: 'balls', draw: ball },
    { one: 'ring', many: 'rings', draw: ring },
    { one: 'pin', many: 'pins', draw: club },
    { one: 'star', many: 'stars', draw: star },
    { one: 'carrot', many: 'carrots', draw: emoji('🥕') },
    { one: 'fish', many: 'fish', draw: emoji('🐟') },
    { one: 'apple', many: 'apples', draw: emoji('🍎') },
    { one: 'duck', many: 'ducks', draw: emoji('🦆') },
    { one: 'cupcake', many: 'cupcakes', draw: emoji('🧁') },
  ];

  const PODIUM = `<svg viewBox="0 0 260 110" width="100%" height="100%">
    <path d="M12 32 L12 82 A118 24 0 0 0 248 82 L248 32Z" fill="#e63946" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M60 52 L60 103 M110 56 L110 106 M150 56 L150 106 M200 52 L200 103" stroke="#fff4e0" stroke-width="14" opacity=".9"/>
    <path d="M12 82 A118 24 0 0 0 248 82" fill="none" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="130" cy="32" rx="118" ry="24" fill="#ffc93c" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="130" cy="32" rx="88" ry="14" fill="#ffe08a"/>
  </svg>`;

  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  const place = (el, x, y, s, r) => {
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${s.toFixed(3)}) rotate(${r.toFixed(1)}deg)`;
  };
  const W = (n) => C.numberWord(n);
  const norm = (r) => ((r % 360) + 360) % 360;

  /* Colour pairs for the "red and blue" adding rounds (red + blue is the classic, so it comes up most). */
  const PAIRS = [
    [{ name: 'red', c: '#e63946' }, { name: 'blue', c: '#3a86ff' }],
    [{ name: 'red', c: '#e63946' }, { name: 'blue', c: '#3a86ff' }],
    [{ name: 'red', c: '#e63946' }, { name: 'blue', c: '#3a86ff' }],
    [{ name: 'yellow', c: '#ffc93c' }, { name: 'green', c: '#06d6a0' }],
    [{ name: 'pink', c: '#ff6fae' }, { name: 'purple', c: '#8338ec' }],
    [{ name: 'orange', c: '#fb8500' }, { name: 'blue', c: '#3a86ff' }],
  ];
  const COLOR_KINDS = [KINDS[0], KINDS[0], KINDS[1], KINDS[2], KINDS[3]]; // things that come in colours (balls most often)

  /* A seal friend who catches the balls that fly away (faces left, towards Pip). */
  const SEAL = `<svg viewBox="0 0 200 200" width="100%" height="100%">
    <path d="M138 176 Q170 150 196 160 Q186 178 196 196 Q166 196 138 186Z" fill="#6b7f96" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="112" cy="140" rx="58" ry="46" transform="rotate(-28 112 140)" fill="#7d93ab" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="104" cy="150" rx="30" ry="32" transform="rotate(-28 104 150)" fill="#b9cadb"/>
    <circle cx="78" cy="78" r="42" fill="#7d93ab" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="48" cy="92" rx="24" ry="17" fill="#b9cadb" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="30" cy="84" rx="9" ry="7" fill="${INK}"/>
    <ellipse cx="27" cy="81" rx="3" ry="2" fill="#fff" opacity=".7"/>
    <circle cx="68" cy="64" r="7" fill="${INK}"/><circle cx="96" cy="62" r="7" fill="${INK}"/>
    <circle cx="70" cy="61" r="2.5" fill="#fff"/><circle cx="98" cy="59" r="2.5" fill="#fff"/>
    <path d="M40 101 Q48 108 58 101" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity=".6">
      <path d="M44 92 L18 96"/><path d="M46 97 L22 106"/><path d="M58 92 L78 96"/>
    </g>
    <circle cx="58" cy="78" r="6" fill="#ff8fab" opacity=".55"/>
    <path class="ju-flip" d="M88 150 Q60 168 54 190 Q82 188 102 164Z" fill="#6b7f96" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  </svg>`;
  /* Pip's mystery sack (sits behind Pip: "behind my back"). */
  const SACK = `<svg viewBox="0 0 120 130" width="100%" height="100%">
    <path d="M24 50 Q2 122 60 126 Q118 122 96 50 Q78 42 60 44 Q42 42 24 50Z" fill="#8338ec" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M40 46 L28 16 L48 30 L60 8 L72 30 L92 16 L80 46Z" fill="#9d5cf0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M36 48 Q60 38 84 48" fill="none" stroke="#ffc93c" stroke-width="7" stroke-linecap="round"/>
    <text x="60" y="108" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="52" fill="#ffc93c" stroke="${INK}" stroke-width="3" paint-order="stroke">?</text>
    <circle cx="36" cy="70" r="3" fill="#fff" opacity=".7"/><circle cx="88" cy="96" r="2.5" fill="#fff" opacity=".7"/>
  </svg>`;

  /** Equation card for a missing part: "4 + ? = 6" (same look as C.equationHTML). */
  function missingHTML(k, h, t, show) {
    return `<div class="equation small"><span class="eq-num">${k}</span><span class="eq-op eq-plus">+</span>` +
      `<span class="eq-ans${show ? ' eq-known' : ''}">${show ? h : '?'}</span><span class="eq-op eq-eq">=</span>` +
      `<span class="eq-num">${t}</span></div>`;
  }

  C.registerGame({
    id: 'jugglesums', title: 'Juggle Sums', icon: '🏀', color: '#4361ee', math: true,
    intro: 'Count what Pip juggles!',
    skill: { start: 5, min: 2, max: 10 },

    async start(ctx) {
      ctx.stage.innerHTML = `
        <div class="ju-root">
          <div class="ju-vignette"></div>
          <div class="ju-spot"></div>
          <div class="ju-left">
            <div class="ju-floorglow"></div>
            <div class="ju-podium">${PODIUM}</div>
            <div class="ju-sack">${SACK}</div>
            <div class="ju-pipwrap">${C.pip({ size: 200, className: 'pip-bounce' })}</div>
          </div>
          <div class="ju-right">
            <div class="ju-eq"></div>
            <div class="ju-shelf"></div>
            <div class="answers-row ju-answers"></div>
          </div>
          <div class="ju-seal"><div class="ju-seal-in">${SEAL}</div></div>
          <div class="ju-air"></div>
        </div>`;
      const root = ctx.stage.querySelector('.ju-root');
      const pip = root.querySelector('.ju-pipwrap .pip');
      const right = root.querySelector('.ju-right');
      const eqBox = root.querySelector('.ju-eq');
      const shelf = root.querySelector('.ju-shelf');
      const answers = root.querySelector('.ju-answers');
      const air = root.querySelector('.ju-air');
      const seal = root.querySelector('.ju-seal');
      const sack = root.querySelector('.ju-sack');

      const rel = (r) => { const s = root.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; };
      function geom() {
        const s = root.getBoundingClientRect(), p = pip.getBoundingClientRect();
        const x = (f) => p.left - s.left + p.width * f, y = (f) => p.top - s.top + p.height * f;
        return { cx: x(0.5), lx: x(0.23), rx: x(0.77), handY: y(212 / 260), headY: y(66 / 260), w: p.width };
      }
      const itemSize = () => parseFloat(getComputedStyle(root).getPropertyValue('--ju-s')) || 96;
      function sealNose() {
        const s = root.getBoundingClientRect(), r = seal.querySelector('svg').getBoundingClientRect();
        return { x: r.left - s.left + r.width * 0.15, y: r.top - s.top + r.height * 0.4 };
      }
      function sackMouth() {
        const s = root.getBoundingClientRect(), r = sack.getBoundingClientRect();
        return { x: r.left - s.left + r.width * 0.5, y: r.top - s.top + r.height * 0.3 };
      }

      function fly(el, a, b, ms, o = {}) {
        const arc = o.arc == null ? 80 : o.arc, s0 = o.s0 == null ? 1 : o.s0, s1 = o.s1 == null ? 1 : o.s1;
        const r0 = o.r0 || 0, r1 = o.r1 || 0;
        return new Promise((res) => {
          let t = 0;
          ctx.loop((dt) => {
            t += dt * 1000;
            const u = Math.min(1, t / ms), e = o.linear ? u : ease(u);
            place(el, a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e - arc * 4 * u * (1 - u), s0 + (s1 - s0) * e, r0 + (r1 - r0) * e);
            if (u >= 1) { res(); return false; }
            return true;
          });
        });
      }

      /* Juggle items above Pip's paws for `dur` seconds.
       * Normal: one big "shower" loop. o.mirror: two mirrored fountains (it.side -1/+1, it.k index, it.n group size).
       * Items with it.free = true are left alone (they're flying somewhere else). o.onTick(t) runs every frame. */
      function juggle(items, dur, o = {}) {
        const g = geom(), N = items.length, half = itemSize() * 0.36;
        const T = 1.25 + 0.13 * N;                     // seconds for one item's full loop
        const H = Math.max(140, Math.min(g.handY - half - 16, 150 + 34 * N));
        const R = Math.max(g.w * 0.42, 70 + 7 * N);    // half-width of the loop
        const prev = items.map(() => 1);
        let t = 0;
        return new Promise((res) => {
          ctx.loop((dt) => {
            t += dt;
            if (o.onTick) o.onTick(t);
            const grow = Math.min(1, t / 0.35);
            items.forEach((it, i) => {
              if (it.free) return;
              let x, y, p;
              if (o.mirror) {                             // two fountains, one above each paw, mirror images
                const n = it.n, Tm = 1.05 + 0.16 * n;
                const Hm = Math.max(140, Math.min(g.handY - half - 16, 170 + 40 * n));
                const hx = it.side < 0 ? g.lx : g.rx, Wd = 60 + 10 * n;
                p = (t / Tm + it.k / n) % 1;
                if (p < 0.74) {                           // up and outwards
                  const u = p / 0.74;
                  x = hx - it.side * 22 + it.side * (Wd + 22) * u; y = g.handY - Hm * 4 * u * (1 - u);
                } else {                                  // carried back in, low
                  const u = (p - 0.74) / 0.26;
                  x = hx + it.side * Wd - it.side * (Wd + 22) * u; y = g.handY + 4 + 40 * u * (1 - u);
                }
              } else {
                p = (t / T + i / N) % 1;
                if (N === 1) {
                  x = g.cx + Math.sin(p * Math.PI * 2) * 14;
                  y = g.handY - H * 0.8 * 4 * p * (1 - p);
                } else if (p < 0.72) {                      // high arc: right paw → left paw
                  const u = p / 0.72;
                  x = g.cx + R - 2 * R * u; y = g.handY - H * 4 * u * (1 - u);
                } else {                                    // quick low pass back: left → right
                  const u = (p - 0.72) / 0.28;
                  x = g.cx - R + 2 * R * u; y = g.handY + 4 - 34 * 4 * u * (1 - u) * 0.5;
                }
              }
              if (p < prev[i]) C.audio.tone(380 + i * 30, 0.1, { type: 'sine', vol: 0.05, slideTo: 760 });
              prev[i] = p;
              it.rot += dt * it.spin;
              it.pos = { x, y };
              it.scale = 0.72 * grow;
              place(it.el, x, y, it.scale, it.rot);
            });
            if (t >= dur) { res(); return false; }
            return true;
          });
        });
      }

      function dizzy(at) {
        const d = C.el('div', 'ju-dizzy', '💫');
        d.style.left = at.x + 'px'; d.style.top = at.y + 'px';
        air.appendChild(d);
        ctx.setTimeout(() => d.remove(), 1100);
      }

      /* One item bonks Pip on the head. */
      async function bonk(it, talk) {
        const g = geom(), head = { x: g.cx, y: g.headY - itemSize() * 0.2 };
        await fly(it.el, it.pos, head, 380, { arc: 60, s0: it.scale || 0.72, s1: 0.8, r0: it.rot, r1: it.rot + 200 });
        it.rot += 200; it.pos = head; it.scale = 0.8;
        C.audio.tone(620, 0.14, { type: 'square', vol: 0.12, slideTo: 240, filter: 1800 });
        C.audio.noise(0.08, { freq: 900, q: 1, vol: 0.3 });
        C.pipMood(pip, 'wow');
        C.pipAnim(pip, 'pip-shake', 650);
        dizzy({ x: g.cx, y: g.headY - 10 });
        if (talk) ctx.say('Bonk!');
        C.sfx.boing();
        ctx.setTimeout(() => C.pipMood(pip, 'happy'), 800);
      }

      /* Items fly from wherever they are into their shelf slots. */
      async function land(list, o = {}) {
        const jobs = list.map(async (it, i) => {
          await ctx.wait((o.delay || 0) + i * (o.stagger || 170));
          const r = it.slot.getBoundingClientRect();
          const to = rel(r), r0 = norm(it.rot);
          await fly(it.el, it.pos, to, 560, { arc: 120, s0: it.scale || 0.72, s1: r.width / itemSize(), r0, r1: r0 > 180 ? 360 : 0 });
          it.slot.classList.remove('ju-ghost', 'ju-show');
          it.slot.appendChild(it.el);
          it.el.style.transform = '';
          it.el.classList.remove('ju-hid');
          it.el.classList.add('ju-landed');
          C.sfx.step();
        });
        await Promise.all(jobs);
      }

      /* ---- the seal: catches balls that fly away and juggles them on its nose ---- */
      const sealSt = { on: false, caught: [] };
      function sealIn() {
        if (sealSt.on) return;
        sealSt.on = true; sealSt.caught = [];
        seal.classList.add('ju-on');
        ctx.setTimeout(arf, 450);
        let t = 0;
        ctx.loop((dt) => {
          if (!sealSt.on) return false;
          t += dt;
          const n = sealNose(), list = sealSt.caught, s = itemSize() * 0.44;
          const ry = s * 0.5 + list.length * s * 0.32, rx = s * 0.55;   // a tall little fountain over its head
          list.forEach((it, i) => {
            it.ot = Math.min(1, (it.ot || 0) + dt / 0.35);
            const a = t * 2.4 + (i / list.length) * Math.PI * 2;
            it.rot += dt * 280;
            place(it.el, n.x + s * 0.9 + Math.cos(a) * rx * it.ot, n.y - s * 0.8 - ry - Math.sin(a) * ry * it.ot, 0.44, it.rot);
          });
          return true;
        });
      }
      function arf() {
        C.audio.tone(520, 0.11, { type: 'square', vol: 0.09, slideTo: 360, filter: 1400 });
        C.audio.tone(560, 0.13, { type: 'square', vol: 0.09, slideTo: 380, filter: 1400, when: 0.17 });
        seal.classList.remove('ju-arf'); void seal.offsetWidth; seal.classList.add('ju-arf');
        ctx.setTimeout(() => seal.classList.remove('ju-arf'), 480);
      }
      function sealOut() {
        if (!sealSt.on) return;
        sealSt.on = false;
        sealSt.caught.forEach((it) => it.el.classList.add('ju-fade'));
        seal.classList.remove('ju-on');
      }
      async function flyToSeal(it, talk) {
        it.free = true;
        await bonk(it, talk);
        const n = sealNose(), s = itemSize() * 0.44, to = { x: n.x + s * 0.9, y: n.y - s * 1.3 };
        await fly(it.el, it.pos, to, 900, { arc: 260, s0: it.scale, s1: 0.44, r0: it.rot, r1: it.rot + 540 });
        it.rot += 540; it.ot = 0;
        sealSt.caught.push(it);
        C.sfx.pop();
        if (sealSt.caught.length === 1 || Math.random() < 0.5) arf();
      }

      /* ---- the curtain (hides the shelf; 👀 / Space peeks) ---- */
      let curtain = null, asking = false, curtainTipGiven = false;
      function addCurtain() {
        curtain = C.el('div', 'ju-curtain', '<div class="ju-peek">👀</div>');
        shelf.appendChild(curtain);
        curtain.addEventListener('click', () => { if (asking) peek(); });
      }
      const curtainDown = () => !!curtain && curtain.classList.contains('ju-down');
      function liftCurtain() {
        if (!curtainDown()) return false;
        curtain.classList.remove('ju-down');
        C.sfx.whoosh();
        return true;
      }
      function peek() {
        if (liftCurtain()) { C.sfx.sparkle(); C.pipMood(pip, 'wow'); ctx.setTimeout(() => C.pipMood(pip, 'happy'), 900); }
      }

      /* ---- counting helpers ---- */
      function clearLit(list) {
        list.forEach((it) => {
          it.el.classList.remove('ju-lit');
          const b = it.slot.querySelector('.ju-badge'); if (b) b.remove();
        });
      }
      function light(it, n) {
        it.el.classList.remove('ju-lit'); void it.el.offsetWidth; it.el.classList.add('ju-lit');
        const old = it.slot.querySelector('.ju-badge'); if (old) old.remove();
        it.slot.appendChild(C.el('div', 'ju-badge', String(n)));
        C.sfx.note(n);
      }
      /* Count out loud, one at a time (the "let's count together" helper). */
      async function countAlong(list, slow, from = 0) {
        for (let i = 0; i < list.length; i++) {
          light(list[i], from + i + 1);
          // speech paces the count, but never let it rush past (e.g. when speech is unavailable)
          await Promise.all([ctx.say(W(from + i + 1), { caption: false }), ctx.wait(slow ? 900 : 560)]);
          if (slow) await ctx.wait(250);
        }
      }
      /* A quick happy ripple of numbers (after a right answer). */
      async function wave(list, from = 0) {
        for (let i = 0; i < list.length; i++) { light(list[i], from + i + 1); await ctx.wait(230); }
        await ctx.wait(250);
      }
      const ghostOf = (slot) => ({ el: slot, slot });

      function distractors(n) {
        const pool = C.shuffle([n - 2, n - 1, n + 1, n + 2].filter((v) => v >= 1 && v <= 10));
        // prefer at least one immediate neighbour
        pool.sort((a, b) => (Math.abs(a - n) === 1 ? 0 : 1) - (Math.abs(b - n) === 1 ? 0 : 1));
        const out = [pool[0]];
        out.push(C.pick(pool.slice(1)));
        return out;
      }

      /* ---- building a round ---- */
      /* Build shelf slots. groups: [n] → rows of 5 (like a ten-frame); [a, b] → two colour groups with a gap. */
      function buildShelf(groups, sum) {
        shelf.innerHTML = '';
        curtain = null;
        shelf.classList.remove('ju-out');
        shelf.classList.toggle('ju-two', groups.length > 1);
        shelf.classList.toggle('ju-small', !!sum || groups.length > 1); // sums also show the equation: smaller things
        const out = groups.map(() => []);
        if (groups.length === 1) {
          const n = groups[0], rows = [];
          for (let r = 0; r < Math.ceil(n / 5); r++) { const row = C.el('div', 'ju-row'); shelf.appendChild(row); rows.push(row); }
          for (let i = 0; i < n; i++) { const slot = C.el('div', 'ju-slot'); rows[Math.floor(i / 5)].appendChild(slot); out[0].push(slot); }
          return out;
        }
        const total = groups.reduce((s, n) => s + n, 0);
        const nRows = total <= 6 && groups.every((n) => n <= 5) ? 1 : 2;
        const cols = groups.map((n) => Math.ceil(n / nRows));
        const rows = [];
        for (let r = 0; r < nRows; r++) { const row = C.el('div', 'ju-row'); shelf.appendChild(row); rows.push(row); }
        groups.forEach((n, g) => {
          rows.forEach((row, r) => {
            const seg = C.el('div', 'ju-grp');
            seg.dataset.g = g;
            row.appendChild(seg);
            for (let c = 0; c < cols[g]; c++) {
              const i = r * cols[g] + c, slot = C.el('div', 'ju-slot');
              if (i < n) out[g].push(slot); else slot.classList.add('ju-pad');
              seg.appendChild(slot);
            }
          });
        });
        return out;
      }
      function makeItem(kind, color, slot) {
        const el = C.el('div', 'ju-item', `<div class="ju-item-in">${kind.draw(color)}</div>`);
        air.appendChild(el);
        return { el, slot, rot: C.rand(0, 360), spin: C.pick([-1, 1]) * C.rand(160, 320), pos: null, scale: 0.72 };
      }
      /* Show the equation card. With quiet=true it only reserves its space (invisible), so the shelf never jumps. */
      function showEq(html, quiet) {
        eqBox.innerHTML = html;
        eqBox.classList.add('ju-on');
        eqBox.classList.toggle('ju-wait', !!quiet);
        right.classList.add('ju-sum');
        if (!quiet) C.sfx.pop();
      }
      function hideEq() {
        eqBox.classList.remove('ju-on', 'ju-wait');
        right.classList.remove('ju-sum');
        eqBox.innerHTML = '';
      }
      function typed(n) { // a number key that isn't on a card: show it, so he sees it was heard
        const t = C.el('div', 'ju-typed', String(n));
        answers.appendChild(t);
        ctx.setTimeout(() => t.remove(), 1500);
      }

      /* Wait for an answer: a card (click / arrows+Space/Enter / number key) or any other number key. */
      function ask(cards) {
        return new Promise((res) => {
          let done = false;
          const ch = C.makeChoice({ buttons: cards, values: cards.map((b) => +b.dataset.v), layer: { push: (fn) => ctx.onKey(fn) } });
          // pushed after the choice, so this handler sees keys first
          const un = ctx.onKey((e) => {
            if (done) return false;
            if ((e.key === ' ' || e.code === 'Space') && curtainDown()) { peek(); return true; }
            const n = C.keyNumber(e);
            if (n != null && !cards.some((b) => +b.dataset.v === n)) { ch.cancel(); finish({ value: n, btn: null }); return true; }
            return false;
          });
          ctx.addCleanup(() => ch.cancel());
          ch.promise.then((i) => finish({ value: +cards[i].dataset.v, btn: cards[i] }));
          function finish(r) {
            if (done) return;
            done = true; asking = false; un();
            cards.forEach((b) => b.classList.remove('is-focused'));
            res(r);
          }
          asking = true;
        });
      }

      /* The shared question flow: 3 cards, gentle misses with a "count together", give the answer after 2 misses.
       * q: { answer, ask: {text, spoken}, oops(miss) → text, hint() async, right(btn) async, praise, giveUp() async, after } */
      async function question(q) {
        const vals = C.shuffle([q.answer].concat(distractors(q.answer)));
        answers.innerHTML = '';
        const cards = vals.map((v, i) => {
          const b = C.el('button', 'answer-btn ju-card ju-in', String(v));
          b.dataset.v = v;
          b.style.animationDelay = i * 0.09 + 's';
          answers.appendChild(b);
          return b;
        });
        const answerCard = cards.find((b) => +b.dataset.v === q.answer);
        C.sfx.pop();
        ctx.prompt(q.ask.text, { spoken: q.ask.spoken });
        let remaining = cards.slice(), misses = 0;
        while (true) {
          const r = await ask(remaining);
          cards.forEach((b) => { b.style.animationDelay = ''; });
          if (r.value === q.answer) {
            answerCard.classList.add('right');
            cards.forEach((b) => { if (b !== answerCard) b.classList.add('ju-dim'); });
            C.pipMood(pip, 'wow');
            await q.right(answerCard);
            C.pipMood(pip, 'happy');
            C.pipAnim(pip, 'ju-bow', 1200);
            await ctx.correct({ at: answerCard, praise: q.praise });
            return true;
          }
          misses++;
          if (r.btn) { r.btn.classList.remove('ju-in'); r.btn.classList.add('wrong'); } else typed(r.value);
          C.pipMood(pip, 'think');
          await ctx.oops({ text: misses >= 2 ? "Good try! Let's look together." : q.oops });
          if (r.btn) {
            r.btn.classList.remove('wrong'); r.btn.classList.add('ju-dim');
            remaining = remaining.filter((b) => b !== r.btn);
          }
          if (misses >= 2) {
            await q.giveUp();
            answerCard.classList.add('right');
            cards.forEach((b) => { if (b !== answerCard) b.classList.add('ju-dim'); });
            C.pipMood(pip, 'happy');
            C.sfx.sparkle();
            await ctx.say(q.after);
            await ctx.wait(500);
            return false;
          }
          await q.hint();
          C.pipMood(pip, 'happy');
          await ctx.wait(200);
          ctx.prompt(q.ask.text, { spoken: q.ask.retry || q.ask.spoken });
        }
      }

      async function tidy() {
        await ctx.wait(700);
        shelf.classList.add('ju-out');
        answers.querySelectorAll('.ju-card').forEach((b) => b.classList.add('ju-gone'));
        eqBox.classList.add('ju-leave');
        sack.classList.remove('ju-on');
        sealOut();
        C.sfx.whoosh();
        await ctx.wait(450);
        eqBox.classList.remove('ju-leave');
        hideEq();
        air.innerHTML = '';
      }

      let round = 0, lastBonk = 0, lastKind = null, lastN = 0, lastSig = '';
      const sig = (t, a, b) => `${t}:${a}:${b}`;
      function startShow() {
        C.pipMood(pip, 'happy');
        ctx.prompt('Watch Pip juggle!', { speak: false });
        if (round === 1 || round % 6 === 0) ctx.say('Watch Pip juggle!');
      }
      function useCurtain() {
        const tot = ctx.skill.total;
        return tot >= 10 && Math.random() < (tot >= 20 ? 0.65 : 0.45);
      }
      async function maybeCurtain() {
        if (!useCurtain()) return;
        addCurtain();
        await ctx.wait(500);
        void curtain.offsetWidth;
        curtain.classList.add('ju-down');
        C.sfx.whoosh();
        ctx.setTimeout(() => C.audio.tone(110, 0.22, { type: 'sine', vol: 0.3, slideTo: 70 }), 420);
        await ctx.wait(650);
        if (!curtainTipGiven) { curtainTipGiven = true; await ctx.say('Curtain! Tap the eyes to peek.'); }
      }

      /* ---------- Round: how many? (the v1 round, bigger numbers) ---------- */
      async function roundCount() {
        const max = ctx.skill.max;
        let N = C.rand(Math.max(2, max - 4), max);
        if (N === lastN) N = C.rand(Math.max(2, max - 4), max);
        lastN = N;
        const kind = C.pick(KINDS.filter((k) => k !== lastKind));
        lastKind = kind;
        const [slots] = buildShelf([N]);
        const colors = C.shuffle(COLORS);
        const items = slots.map((s, i) => makeItem(kind, colors[i % colors.length], s));

        startShow();
        pip.classList.add('ju-juggling');
        C.sfx.drumroll(2.3);
        await juggle(items, 2.4);
        pip.classList.remove('ju-juggling');
        if (round > 1 && round - lastBonk > 3 && Math.random() < 0.3) { lastBonk = round; await bonk(items[0], true); }
        await land(items);
        await ctx.wait(250);

        const name = (n) => `${cap(W(n))} ${n === 1 ? kind.one : kind.many}!`;
        await question({
          answer: N,
          ask: { text: `How many ${kind.many}?` },
          oops: "Let's count together!",
          hint: async () => { clearLit(items); await countAlong(items, true); },
          right: async () => { clearLit(items); await countAlong(items, false); },
          praise: name(N),
          giveUp: async () => { clearLit(items); await countAlong(items, true); },
          after: name(N),
        });
      }

      /* ---------- Round: two colours make a sum (and "Double trouble!") ---------- */
      async function roundAdd(double) {
        const max = ctx.skill.max;
        let p;
        if (double) {
          const h = Math.max(1, Math.floor(max / 2));
          let a = C.rand(Math.min(2, h), h);
          if (sig('d', a, a) === lastSig && h > 1) a = a > 1 ? a - 1 : a + 1;
          p = { a, b: a, op: '+', answer: a * 2, text: `${a} + ${a}`, spoken: `${W(a)} plus ${W(a)}` };
        } else {
          const minAnswer = Math.max(2, Math.ceil(max / 2));   // keep sums meaty as he grows
          for (let i = 0; i < 6; i++) { p = C.makeSum({ max, op: '+', minAnswer }); if (sig('a', p.a, p.b) !== lastSig) break; }
        }
        lastSig = sig(double ? 'd' : 'a', p.a, p.b);
        const pair = C.pick(PAIRS), kind = C.pick(COLOR_KINDS);
        const [sa, sb] = buildShelf([p.a, p.b]);
        showEq(C.equationHTML(p, { className: 'small' }), true);
        const A = sa.map((s, k) => Object.assign(makeItem(kind, pair[0].c, s), { side: -1, k, n: p.a }));
        const B = sb.map((s, k) => Object.assign(makeItem(kind, pair[1].c, s), { side: 1, k, n: p.b }));
        if (double) { A.concat(B).forEach((it) => { it.spin = it.side * Math.abs(it.spin); }); }
        const all = A.concat(B);

        C.pipMood(pip, 'happy');
        if (double) {
          ctx.prompt('Double trouble!');
          C.sfx.honk();
        } else startShow();
        pip.classList.add('ju-juggling');
        C.sfx.drumroll(2.5);
        // shower: interleave the colours so both are in the air; landing sorts them
        const order = double ? all : all.slice().sort((x, y) => (x.k / x.n) - (y.k / y.n));
        await juggle(order, double ? 2.8 : 2.5, { mirror: double });
        pip.classList.remove('ju-juggling');
        await land(A, { stagger: 150 });
        await land(B, { stagger: 150 });
        await ctx.wait(200);
        showEq(C.equationHTML(p, { className: 'small' }));
        await maybeCurtain();

        const story = double ? `${cap(W(p.a))} and ${W(p.b)}.` : `${cap(W(p.a))} ${pair[0].name} and ${W(p.b)} ${pair[1].name}.`;
        const says = `${cap(p.spoken)} is ${W(p.answer)}!`;
        await question({
          answer: p.answer,
          ask: { text: `${p.text} = ?`, spoken: `${story} How many ${kind.many}?`, retry: `${cap(p.spoken)}. How many ${kind.many}?` },
          oops: 'Let\'s count them all together!',
          hint: async () => { if (liftCurtain()) await ctx.wait(500); clearLit(all); await countAlong(all, true); },
          right: async () => {
            if (liftCurtain()) await ctx.wait(450);
            clearLit(all); await wave(all);
            showEq(C.equationHTML(p, { answer: true, className: 'small' }));
          },
          praise: says,
          giveUp: async () => {
            if (liftCurtain()) await ctx.wait(500);
            clearLit(all); await countAlong(all, true);
            showEq(C.equationHTML(p, { answer: true, className: 'small' }));
          },
          after: says,
        });
      }

      /* ---------- Round: oops, some flew away (taking away) ---------- */
      async function roundTake() {
        const max = ctx.skill.max;
        let p;
        for (let i = 0; i < 8; i++) { p = C.makeSum({ max, op: '-' }); if (sig('t', p.a, p.b) !== lastSig && (p.a >= 3 || max < 4) && p.b <= 5) break; }
        lastSig = sig('t', p.a, p.b);
        const left = p.answer;
        const kind = C.pick(KINDS.filter((k) => k !== lastKind));
        lastKind = kind;
        const [slots] = buildShelf([p.a], true);
        showEq(C.equationHTML(p, { className: 'small' }), true);
        const colors = C.shuffle(COLORS);
        const items = slots.map((s, i) => makeItem(kind, colors[i % colors.length], i < left ? s : null));
        const stay = items.slice(0, left);
        const away = C.shuffle(items.slice(left));
        slots.slice(left).forEach((s) => s.classList.add('ju-empty'));

        startShow();
        pip.classList.add('ju-juggling');
        const t0 = 1.5, gap = p.b > 4 ? 0.3 : 0.5;
        const dur = t0 + gap * (p.b - 1) + 0.7;
        C.sfx.drumroll(dur);
        const flights = [];
        let launched = 0, sealCalled = false;
        await juggle(items, dur, {
          onTick: (t) => {
            if (!sealCalled && t > 0.6) { sealCalled = true; sealIn(); }
            while (launched < away.length && t >= t0 + launched * gap) { flights.push(flyToSeal(away[launched], launched === 0)); launched++; }
          },
        });
        pip.classList.remove('ju-juggling');
        await land(stay);
        await Promise.all(flights);
        slots.slice(left).forEach((s) => s.classList.add('ju-show'));
        await ctx.wait(250);
        showEq(C.equationHTML(p, { className: 'small' }));
        await maybeCurtain();

        const says = `${cap(p.spokenTake)} is ${W(left)}!`;
        const flew = `${cap(W(p.b))} flew away.`;
        await question({
          answer: left,
          ask: { text: `${p.text} = ?`, spoken: `Pip had ${W(p.a)}. ${flew} How many are left?`, retry: `${cap(p.spokenTake)}. How many are left?` },
          oops: "Let's count what's left!",
          hint: async () => { if (liftCurtain()) await ctx.wait(500); clearLit(stay); await countAlong(stay, true); },
          right: async () => {
            if (liftCurtain()) await ctx.wait(450);
            clearLit(stay); await wave(stay);
            showEq(C.equationHTML(p, { answer: true, className: 'small' }));
            arf();
          },
          praise: says,
          giveUp: async () => {
            if (liftCurtain()) await ctx.wait(500);
            clearLit(stay); await countAlong(stay, true);
            showEq(C.equationHTML(p, { answer: true, className: 'small' }));
          },
          after: says,
        });
      }

      /* ---------- Round: behind my back (missing part) ---------- */
      async function roundMissing() {
        const max = ctx.skill.max;
        let t, k;
        for (let i = 0; i < 6; i++) {
          t = C.rand(Math.min(max, Math.max(4, Math.ceil(max / 2) + 1)), max); k = C.rand(1, t - 1);
          if (sig('m', k, t) !== lastSig) break;
        }
        lastSig = sig('m', k, t);
        const h = t - k;
        const kind = C.pick(COLOR_KINDS.filter((x) => x !== lastKind));
        lastKind = kind;
        const [sk, sh] = buildShelf([k, h]);
        showEq(missingHTML(k, h, t, false), true);
        sh.forEach((s) => s.classList.add('ju-ghost'));
        const segs = [...shelf.querySelectorAll('.ju-grp[data-g="1"]')];
        segs.forEach((g) => g.classList.add('ju-collapse'));   // no space for them until we look
        const openGhosts = () => { segs.forEach((g) => g.classList.remove('ju-collapse')); sh.forEach((s) => s.classList.add('ju-ghost', 'ju-show')); };
        const colors = C.shuffle(COLORS);
        const items = [];
        for (let i = 0; i < t; i++) items.push(makeItem(kind, colors[i % colors.length], i < k ? sk[i] : sh[i - k]));
        const shown = items.slice(0, k), hidden = items.slice(k);
        const ghosts = sh.map(ghostOf);

        C.pipMood(pip, 'happy');
        sack.classList.add('ju-on');
        C.sfx.pop();
        ctx.prompt(`I have ${t} ${kind.many}!`, { spoken: `I have ${W(t)} ${kind.many}!` });
        pip.classList.add('ju-juggling');
        C.sfx.drumroll(2.4);
        await juggle(items, 2.6);
        pip.classList.remove('ju-juggling');
        // some go on the shelf, the rest hop into the sack behind Pip
        const toSack = hidden.map(async (it, i) => {
          await ctx.wait(120 + i * 200);
          const m = sackMouth();
          await fly(it.el, it.pos, m, 520, { arc: 90, s0: it.scale, s1: 0.35, r0: it.rot, r1: it.rot + 180 });
          it.el.classList.add('ju-hid');
          it.pos = m; it.scale = 0.35; it.rot += 180;
          C.audio.tone(300, 0.12, { type: 'sine', vol: 0.18, slideTo: 140 });
          C.pipAnim(sack, 'ju-wiggle', 450);
        });
        await Promise.all([land(shown), Promise.all(toSack)]);
        await ctx.wait(250);
        showEq(missingHTML(k, h, t, false));

        const reveal = async () => {
          openGhosts();
          clearLit(shown.concat(ghosts));
          C.pipMood(pip, 'wow');
          for (let i = 0; i < hidden.length; i++) {
            const it = hidden[i];
            it.el.classList.remove('ju-hid');
            C.pipAnim(sack, 'ju-wiggle', 450);
            C.sfx.toss();
            await land([it]);
            light(it, k + i + 1);
            await ctx.wait(220);
          }
          showEq(missingHTML(k, h, t, true));
        };
        const says = `${cap(W(k))} plus ${W(h)} is ${W(t)}!`;
        await question({
          answer: h,
          ask: { text: `${k} + ? = ${t}`, spoken: `Here are ${W(k)}. How many are behind my back?`, retry: `I have ${W(t)}. How many are behind my back?` },
          oops: `We need ${W(t)}. Let's count on!`,
          hint: async () => {
            openGhosts();
            C.sfx.sparkle();
            clearLit(shown.concat(ghosts));
            await countAlong(shown, false);
            await countAlong(ghosts, true, k);
          },
          right: reveal,
          praise: says,
          giveUp: async () => {
            openGhosts();
            clearLit(shown.concat(ghosts));
            await countAlong(shown, false);
            await countAlong(ghosts, true, k);
            await reveal();
          },
          after: says,
        });
      }

      /* ---------- Mix the rounds ---------- */
      const recent = [];
      function pickRound() {
        const ops = C.mathOps(), max = ctx.skill.max, tot = ctx.skill.total;
        if (!ops.length) return 'count';
        const sums = [['add', 1.3]];
        if (max >= 4) sums.push(['double', 0.5]);
        if (ops.includes('-')) sums.push(['take', 1.0]);
        if (tot >= 6 && max >= 3) sums.push(['missing', 0.8]);
        const sw = sums.reduce((s, x) => s + x[1], 0);
        let opts = sums.slice();   // sums only (counting lives in Juggle Count)
        const n = recent.length;
        if (n >= 2 && recent[n - 1] === recent[n - 2] && opts.length > 1) opts = opts.filter((o) => o[0] !== recent[n - 1]);
        let r = Math.random() * opts.reduce((s, x) => s + x[1], 0);
        for (const [type, w] of opts) { if ((r -= w) <= 0) return type; }
        return opts[0][0];
      }

      while (true) {
        round++;
        const type = pickRound();
        recent.push(type); if (recent.length > 4) recent.shift();
        if (type === 'count') await roundCount();
        else if (type === 'add') await roundAdd(false);
        else if (type === 'double') await roundAdd(true);
        else if (type === 'take') await roundTake();
        else await roundMissing();
        await tidy();
      }
    },
  });
})();
