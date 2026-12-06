/* Juggle Count — Pip juggles some things, they land on a shelf, the child says how many. */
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
  const emoji = (e) => () => `<span class="jg-emoji">${e}</span>`;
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

  C.registerGame({
    id: 'juggle', title: 'Juggle Count', icon: '🤹', color: '#3a86ff',
    intro: 'Count what Pip juggles!',
    skill: { start: 3, min: 2, max: 10 },

    async start(ctx) {
      ctx.stage.innerHTML = `
        <div class="jg-root">
          <div class="jg-vignette"></div>
          <div class="jg-spot"></div>
          <div class="jg-left">
            <div class="jg-floorglow"></div>
            <div class="jg-podium">${PODIUM}</div>
            <div class="jg-pipwrap">${C.pip({ size: 200, className: 'pip-bounce' })}</div>
          </div>
          <div class="jg-right">
            <div class="jg-shelf"></div>
            <div class="answers-row jg-answers"></div>
          </div>
          <div class="jg-air"></div>
        </div>`;
      const root = ctx.stage.querySelector('.jg-root');
      const pip = root.querySelector('.jg-pipwrap .pip');
      const shelf = root.querySelector('.jg-shelf');
      const answers = root.querySelector('.jg-answers');
      const air = root.querySelector('.jg-air');

      const rel = (r) => { const s = root.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; };
      function geom() {
        const s = root.getBoundingClientRect(), p = pip.getBoundingClientRect();
        const x = (f) => p.left - s.left + p.width * f, y = (f) => p.top - s.top + p.height * f;
        return { cx: x(0.5), lx: x(0.23), rx: x(0.77), handY: y(212 / 260), headY: y(66 / 260), w: p.width };
      }
      const itemSize = () => parseFloat(getComputedStyle(root).getPropertyValue('--jg-s')) || 96;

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

      /* Juggle all items above Pip's paws for `dur` seconds (a big "shower" pattern). */
      function juggle(items, dur) {
        const g = geom(), N = items.length, half = itemSize() * 0.36;
        const T = 1.25 + 0.13 * N;                     // seconds for one item's full loop
        const H = Math.max(140, Math.min(g.handY - half - 16, 150 + 34 * N));
        const R = Math.max(g.w * 0.42, 70 + 7 * N);    // half-width of the loop
        const prev = items.map(() => 1);
        let t = 0;
        return new Promise((res) => {
          ctx.loop((dt) => {
            t += dt;
            const grow = Math.min(1, t / 0.35);
            items.forEach((it, i) => {
              const p = (t / T + i / N) % 1;
              let x, y;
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
              if (p < prev[i]) C.audio.tone(380 + i * 30, 0.1, { type: 'sine', vol: 0.05, slideTo: 760 });
              prev[i] = p;
              it.rot += dt * it.spin;
              it.pos = { x, y };
              place(it.el, x, y, 0.72 * grow, it.rot);
            });
            if (t >= dur) { res(); return false; }
            return true;
          });
        });
      }

      function dizzy(at) {
        const d = C.el('div', 'jg-dizzy', '💫');
        d.style.left = at.x + 'px'; d.style.top = at.y + 'px';
        air.appendChild(d);
        ctx.setTimeout(() => d.remove(), 1100);
      }

      async function land(items, bonk) {
        const g = geom();
        if (bonk) {
          const it = items[0], head = { x: g.cx, y: g.headY - itemSize() * 0.2 };
          await fly(it.el, it.pos, head, 380, { arc: 60, s0: 0.72, s1: 0.8, r0: it.rot, r1: it.rot + 200 });
          it.rot += 200; it.pos = head;
          C.audio.tone(620, 0.14, { type: 'square', vol: 0.12, slideTo: 240, filter: 1800 });
          C.audio.noise(0.08, { freq: 900, q: 1, vol: 0.3 });
          C.pipMood(pip, 'wow');
          C.pipAnim(pip, 'pip-shake', 650);
          dizzy({ x: g.cx, y: g.headY - 10 });
          ctx.say('Bonk!');
          C.sfx.boing();
        }
        const jobs = items.map(async (it, i) => {
          await ctx.wait(i * 170);
          const to = rel(it.slot.getBoundingClientRect());
          const r0 = ((it.rot % 360) + 360) % 360;
          await fly(it.el, it.pos, to, 560, { arc: 120, s0: bonk && i === 0 ? 0.8 : 0.72, s1: 1, r0, r1: r0 > 180 ? 360 : 0 });
          it.slot.appendChild(it.el);
          it.el.style.transform = '';
          it.el.classList.add('jg-landed');
          C.sfx.step();
        });
        await Promise.all(jobs);
      }

      function clearLit(items) {
        items.forEach((it) => {
          it.el.classList.remove('jg-lit');
          const b = it.slot.querySelector('.jg-badge'); if (b) b.remove();
        });
      }
      async function countAlong(items, slow) {
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          it.el.classList.remove('jg-lit'); void it.el.offsetWidth; it.el.classList.add('jg-lit');
          const old = it.slot.querySelector('.jg-badge'); if (old) old.remove();
          it.slot.appendChild(C.el('div', 'jg-badge', String(i + 1)));
          C.sfx.note(i + 1);
          // speech paces the count, but never let it rush past (e.g. when speech is unavailable)
          await Promise.all([ctx.say(C.numberWord(i + 1), { caption: false }), ctx.wait(slow ? 900 : 560)]);
          if (slow) await ctx.wait(250);
        }
      }

      function distractors(n) {
        const pool = C.shuffle([n - 2, n - 1, n + 1, n + 2].filter((v) => v >= 1 && v <= 10));
        // prefer at least one immediate neighbour
        pool.sort((a, b) => (Math.abs(a - n) === 1 ? 0 : 1) - (Math.abs(b - n) === 1 ? 0 : 1));
        const out = [pool[0]];
        out.push(C.pick(pool.slice(1)));
        return out;
      }

      let lastKind = null, lastN = 0, round = 0, lastBonk = 0;
      while (true) {
        round++;
        let N = C.rand(1, ctx.skill.max);
        if (N === lastN) N = C.rand(1, ctx.skill.max);
        lastN = N;
        const kind = C.pick(KINDS.filter((k) => k !== lastKind));
        lastKind = kind;

        // --- build the shelf (rows of 5, like a ten-frame) and hidden cards
        shelf.innerHTML = '';
        shelf.classList.remove('jg-out');
        const rows = [];
        for (let r = 0; r < Math.ceil(N / 5); r++) { const row = C.el('div', 'jg-row'); shelf.appendChild(row); rows.push(row); }
        const colors = C.shuffle(COLORS);
        const items = [];
        for (let i = 0; i < N; i++) {
          const slot = C.el('div', 'jg-slot');
          rows[Math.floor(i / 5)].appendChild(slot);
          const el = C.el('div', 'jg-item', `<div class="jg-item-in">${kind.draw(colors[i % colors.length])}</div>`);
          air.appendChild(el);
          items.push({ el, slot, rot: C.rand(0, 360), spin: C.pick([-1, 1]) * C.rand(160, 320), pos: null });
        }
        const vals = C.shuffle([N].concat(distractors(N)));
        answers.innerHTML = '';
        const cards = vals.map((v) => {
          const b = C.el('button', 'answer-btn jg-card jg-hidden', String(v));
          b.dataset.v = v;
          answers.appendChild(b);
          return b;
        });

        // --- the show: drum roll + juggling
        C.pipMood(pip, 'happy');
        const watch = round === 1 || round % 6 === 0;
        ctx.prompt('Watch Pip juggle!', { speak: false });
        if (watch) ctx.say('Watch Pip juggle!');
        pip.classList.add('jg-juggling');
        C.sfx.drumroll(2.3);
        await juggle(items, 2.4);
        pip.classList.remove('jg-juggling');

        const bonk = round > 1 && round - lastBonk > 3 && Math.random() < 0.3;
        if (bonk) lastBonk = round;
        await land(items, bonk);
        if (bonk) ctx.setTimeout(() => C.pipMood(pip, 'happy'), 700);
        await ctx.wait(250);

        // --- ask
        const ask = `How many ${kind.many}?`;
        cards.forEach((b, i) => { b.style.animationDelay = i * 0.09 + 's'; b.classList.remove('jg-hidden'); b.classList.add('jg-in'); });
        C.sfx.pop();
        ctx.prompt(ask);
        let remaining = cards.slice();
        while (true) {
          const idx = await ctx.choose({ buttons: remaining, values: remaining.map((b) => +b.dataset.v) });
          const btn = remaining[idx];
          btn.style.animationDelay = '';
          if (+btn.dataset.v === N) {
            btn.classList.add('right');
            cards.forEach((b) => { if (b !== btn) b.classList.add('jg-dim'); });
            C.pipMood(pip, 'wow');
            clearLit(items);
            await countAlong(items, false);
            C.pipMood(pip, 'happy');
            C.pipAnim(pip, 'jg-bow', 1200);
            await ctx.correct({ at: btn, praise: `${cap(C.numberWord(N))} ${N === 1 ? kind.one : kind.many}!` });
            break;
          }
          btn.classList.remove('jg-in');
          btn.classList.add('wrong');
          C.pipMood(pip, 'think');
          await ctx.oops({ text: "Let's count together!" });
          btn.classList.remove('wrong');
          btn.classList.add('jg-dim');
          remaining = remaining.filter((b) => b !== btn);
          clearLit(items);
          await countAlong(items, true);
          C.pipMood(pip, 'happy');
          await ctx.wait(200);
          ctx.prompt(ask);
        }

        // --- tidy away
        await ctx.wait(700);
        shelf.classList.add('jg-out');
        cards.forEach((b) => b.classList.add('jg-gone'));
        C.sfx.whoosh();
        await ctx.wait(420);
        air.innerHTML = '';
      }
    },
  });
})();
