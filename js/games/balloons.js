/* Balloon Pop — numeral recognition.
 * Shiny balloons float slowly up in lanes, each with a numeral. "Pop number four!"
 * Pop by number key, click/tap, or arrows + Space. Pip fires a toy cork pop-gun.
 */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e';
  const COLORS = [
    { fill: '#ff4d6d', dark: '#c9184a' }, // red
    { fill: '#3a86ff', dark: '#1d5fd0' }, // blue
    { fill: '#2ec4b6', dark: '#16958a' }, // teal
    { fill: '#8338ec', dark: '#5f1fb8' }, // purple
    { fill: '#fb8500', dark: '#c76a00' }, // orange
    { fill: '#06d6a0', dark: '#03a37a' }, // green
    { fill: '#ff6fae', dark: '#d9408a' }, // pink
  ];
  const GOLDEN = { fill: '#ffc93c', dark: '#e09a00' };
  let uid = 0;

  function balloonSVG(col, golden) {
    const id = 'bp-g' + (++uid);
    return `
<svg class="bp-body" viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true">
  <defs>
    <radialGradient id="${id}" cx="38%" cy="32%" r="75%">
      <stop offset="0%" stop-color="${golden ? '#fff3b0' : col.fill}"/>
      <stop offset="55%" stop-color="${col.fill}"/>
      <stop offset="100%" stop-color="${col.dark}"/>
    </radialGradient>
  </defs>
  <ellipse cx="50" cy="60" rx="47" ry="57" fill="url(#${id})" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="30" cy="30" rx="11" ry="19" transform="rotate(28 30 30)" fill="#fff" opacity=".75"/>
  <circle cx="22" cy="55" r="4.5" fill="#fff" opacity=".6"/>
  <path d="M72 96 Q84 84 87 66" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".25"/>
</svg>`;
  }
  function stringSVG(col) {
    return `
<svg class="bp-string" viewBox="0 0 40 120" aria-hidden="true">
  <path class="bp-string-line" d="M20 10 C 6 30, 34 46, 20 64 S 8 96, 22 118" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M20 12 L12 2 Q20 -1 28 2Z" fill="${col.dark}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
  }
  const GUN = `
<svg class="bp-gun" viewBox="0 0 140 90" aria-hidden="true">
  <rect x="34" y="22" width="88" height="30" rx="12" fill="#3a86ff" stroke="${INK}" stroke-width="5"/>
  <rect x="56" y="22" width="10" height="30" fill="#ffc93c" stroke="${INK}" stroke-width="3"/>
  <rect x="82" y="22" width="10" height="30" fill="#ffc93c" stroke="${INK}" stroke-width="3"/>
  <rect x="116" y="17" width="16" height="40" rx="6" fill="#ff4d6d" stroke="${INK}" stroke-width="5"/>
  <path d="M40 48 L30 84 Q42 90 54 84 L60 50Z" fill="#e63946" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="46" cy="36" r="5" fill="#fff" opacity=".6"/>
  <g class="bp-cork-home"><path d="M131 26 L144 29 L144 45 L131 48Z" fill="#d9a066" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
</svg>`;

  C.registerGame({
    id: 'balloons', title: 'Balloon Pop', icon: '🎈', color: '#ff4d6d',
    intro: 'Pop the balloon with the right number!',
    skill: { start: 3, min: 2, max: 10 },

    async start(ctx) {
      const root = C.el('div', 'bp-root');
      root.innerHTML = `
        <div class="bp-sky"></div>
        <div class="bp-pip">
          <div class="bp-pip-bob">${C.pip({ size: 210, mood: 'happy' })}${GUN}</div>
        </div>`;
      ctx.stage.appendChild(root);
      const pipWrap = root.querySelector('.bp-pip');
      const pipBob = root.querySelector('.bp-pip-bob');
      const pipEl = root.querySelector('.pip');
      const gun = root.querySelector('.bp-gun');

      let W = 0, H = 0;
      const measure = () => { W = root.clientWidth; H = root.clientHeight; };
      measure();
      const ro = new ResizeObserver(measure); ro.observe(root);
      ctx.addCleanup(() => ro.disconnect());

      /** All balloons currently simulated. */
      let live = [];
      const geom = (n) => {
        const left = pipWrap.offsetWidth + pipWrap.offsetLeft + 10;
        const laneW = Math.max(120, (W - left - 20) / n);
        const bw = Math.max(120, Math.min(190, laneW * 0.72, (H - 40) * 0.27));
        return { left, laneW, bw, bh: bw * 1.2 };
      };

      function makeBalloon(value, lane, n, col, golden) {
        const el = C.el('div', 'bp-balloon' + (golden ? ' bp-golden' : ''));
        el.innerHTML = `
          <div class="bp-sway" style="animation-delay:${(-Math.random() * 4).toFixed(2)}s;animation-duration:${(3.2 + Math.random() * 1.4).toFixed(2)}s">
            <div class="bp-jig">
              <div class="bp-hit">${balloonSVG(col, golden)}<span class="bp-num">${value}</span></div>
              ${stringSVG(col)}
            </div>
          </div>`;
        root.appendChild(el);
        const b = {
          el, value, lane, n, col, golden,
          hit: el.querySelector('.bp-hit'),
          jig: el.querySelector('.bp-jig'),
          p: 0, speed: 1 / C.rand(14, 18), age: 0, hover: false, frozen: false, leaving: false, hint: false,
          drift: Math.random() * 6.28,
        };
        b.hit.addEventListener('pointerenter', () => { b.hover = true; });
        b.hit.addEventListener('pointerleave', () => { b.hover = false; });
        return b;
      }

      function place(b) {
        const g = geom(b.n);
        b.el.style.setProperty('--bw', g.bw + 'px');
        const L = H + g.bh + 10;
        const y = H - b.p * L;
        const x = g.left + g.laneW * (b.lane + 0.5) - g.bw / 2 + Math.sin(b.drift + b.age * 0.6) * 10;
        b.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }

      ctx.loop((dt) => {
        for (const b of live) {
          b.age += dt;
          if (b.frozen) continue;
          let m = 1 + 14 * Math.exp(-2.5 * b.age); // whoosh in, then settle to a slow drift
          if (b.hover) m *= 0.3;
          if (b.hint) m *= 0.5;
          if (b.p < 0.1 || b.p > 0.9) m *= 2.5; // hurry past the edges so nothing hides for long
          if (b.leaving) m = 7;
          b.p += b.speed * m * dt;
          if (b.p >= 1 && !b.leaving) b.p -= 1;
          place(b);
        }
      });

      /* ---------- sounds ---------- */
      const squeak = () => {
        C.audio.tone(620, 0.12, { type: 'sine', vol: 0.22, slideTo: 1150 });
        C.audio.tone(1100, 0.16, { type: 'sine', vol: 0.18, slideTo: 700, when: 0.12, vibrato: 40 });
      };
      const corkPop = () => { C.audio.noise(0.05, { freq: 900, q: 1.5, vol: 0.35 }); C.audio.tone(500, 0.08, { type: 'sine', vol: 0.2, slideTo: 1200 }); };

      /* ---------- effects ---------- */
      function shoot(b) {
        return new Promise((resolve) => {
          const rr = root.getBoundingClientRect();
          const gr = gun.getBoundingClientRect();
          const hr = b.hit.getBoundingClientRect();
          const sx = gr.right - rr.left - 6, sy = gr.top - rr.top + gr.height * 0.4;
          const tx = hr.left - rr.left + hr.width / 2, ty = hr.top - rr.top + hr.height / 2;
          const cork = C.el('div', 'bp-cork');
          cork.style.transform = `translate(${sx}px, ${sy}px)`;
          root.appendChild(cork);
          gun.classList.remove('bp-recoil'); void gun.offsetWidth; gun.classList.add('bp-recoil');
          corkPop();
          const dur = Math.min(520, 200 + Math.hypot(tx - sx, ty - sy) * 0.35);
          cork.style.transition = `transform ${dur}ms cubic-bezier(.3,.1,.6,1)`;
          void cork.offsetWidth;
          const ang = Math.atan2(ty - sy, tx - sx) * 180 / Math.PI;
          cork.style.transform = `translate(${tx}px, ${ty}px) rotate(${ang + 720}deg)`;
          ctx.setTimeout(() => { cork.remove(); resolve({ x: tx, y: ty }); }, dur);
        });
      }

      function burst(at, b) {
        const box = C.el('div', 'bp-burst');
        box.style.left = at.x + 'px'; box.style.top = at.y + 'px';
        let html = `<div class="bp-pow">POP!</div>`;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
          const d = 90 + Math.random() * 90;
          html += `<i class="bp-shred" style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d + 60).toFixed(0)}px;--r:${C.rand(-540, 540)}deg;background:${i % 3 ? b.col.fill : b.col.dark};animation-delay:${(Math.random() * 0.05).toFixed(2)}s"></i>`;
        }
        box.innerHTML = html;
        root.appendChild(box);
        ctx.setTimeout(() => box.remove(), 4000);
        return box;
      }

      function setHint(b) {
        b.hint = true;
        b.el.classList.add('bp-hint');
        const sp = C.el('div', 'bp-sparkles', '<i>✨</i><i>⭐</i><i>✨</i><i>⭐</i>');
        b.hit.appendChild(sp);
        C.sfx.sparkle();
      }

      function clearBalloons(fast) {
        const old = live.slice();
        old.forEach((b) => { b.leaving = true; b.el.classList.add('bp-leaving'); });
        ctx.setTimeout(() => {
          old.forEach((b) => b.el.remove());
          live = live.filter((b) => !old.includes(b));
        }, fast ? 50 : 900);
      }

      /* ---------- stray number keys (not on any balloon) ---------- */
      let busy = true, target = 0, nudging = false;
      ctx.onKey((e) => {
        const n = C.keyNumber(e);
        if (n == null || busy || nudging) return false;
        // choose() handles numbers that are on a balloon; anything reaching here isn't.
        nudging = true;
        C.sfx.oops();
        C.pipAnim(pipEl, 'pip-shake');
        ctx.say(`No ${C.numberWord(n)} balloon. Find ${C.numberWord(target)}!`).then(() => { nudging = false; });
        ctx.setTimeout(() => { nudging = false; }, 2500);
        return true;
      });

      /* ---------- game loop ---------- */
      let round = 0, lastTarget = 0, lastIdx = 0, lastGolden = 0;
      await ctx.wait(200);
      while (true) {
        round++;
        const max = ctx.skill.max;
        const count = Math.min(max, max <= 3 ? 3 : max <= 5 ? 4 : 5);
        let tgt;
        do { tgt = C.rand(1, max); } while (tgt === lastTarget && max > 1);
        lastTarget = tgt; target = tgt;
        const others = C.shuffle(Array.from({ length: max }, (_, i) => i + 1).filter((v) => v !== tgt)).slice(0, count - 1);
        const values = C.shuffle([tgt, ...others]);
        const golden = round - lastGolden >= 4 && Math.random() < 0.3;
        if (golden) lastGolden = round;
        const cols = C.shuffle(COLORS);
        const heights = C.shuffle(values.map((_, i) => 0.14 + (0.74 * (i + 0.6 * Math.random())) / values.length));
        const balloons = values.map((v, i) => {
          const isGold = golden && v === tgt;
          const b = makeBalloon(v, i, values.length, isGold ? GOLDEN : cols[i % cols.length], isGold);
          b.p = heights[i] - 0.35;
          place(b);
          return b;
        });
        live.push(...balloons);
        C.sfx.whoosh();

        const word = C.numberWord(tgt);
        C.pipMood(pipEl, 'happy');
        ctx.prompt(`Pop number ${tgt}!`, { spoken: golden ? `A golden balloon! Pop number ${word}!` : `Pop number ${word}!` });
        if (golden) C.sfx.sparkle();
        busy = false;

        let misses = 0, picked;
        while (true) {
          const idx = await ctx.choose({ buttons: balloons.map((b) => b.hit), values, start: Math.min(lastIdx, balloons.length - 1) });
          busy = true;
          lastIdx = idx;
          picked = balloons[idx];
          if (picked.value === tgt) break;
          // Wrong: jiggle + squeak, no pop.
          misses++;
          picked.jig.classList.remove('bp-jiggle'); void picked.jig.offsetWidth; picked.jig.classList.add('bp-jiggle');
          squeak();
          C.pipMood(pipEl, 'think');
          C.pipAnim(pipEl, 'pip-shake');
          await ctx.oops({ text: `That's ${C.numberWord(picked.value)}. Find ${word}!` });
          C.pipMood(pipEl, 'happy');
          if (misses >= 2 && !balloons[values.indexOf(tgt)].hint) setHint(balloons[values.indexOf(tgt)]);
          busy = false;
        }

        // Right! Fire the cork, pop, confetti.
        picked.frozen = true;
        C.pipMood(pipEl, 'wow');
        const at = await shoot(picked);
        C.sfx.pop();
        picked.el.remove();
        live = live.filter((b) => b !== picked);
        const box = burst(at, picked);
        pipBob.classList.remove('bp-jump'); void pipBob.offsetWidth; pipBob.classList.add('bp-jump');
        if (golden) { C.sfx.sparkle(); C.confetti({ x: C.center(box).x, y: C.center(box).y, count: 90, power: 1.2 }); }
        await ctx.say(word.charAt(0).toUpperCase() + word.slice(1) + '!');
        clearBalloons();
        await ctx.correct({ at: box, praise: golden ? 'Golden pop! Hooray!' : undefined });
        pipBob.classList.remove('bp-jump');
        C.pipMood(pipEl, 'happy');
        await ctx.wait(250);
      }
    },
  });
})();
