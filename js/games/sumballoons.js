/* Balloon Pop — numerals, one more / one less, and sums.
 * Shiny balloons float slowly up in lanes, each with a numeral. "Pop number four!", "Pop the number after 6!",
 * or "3 + 2 = ?" on a sign Pip hangs up — pop the answer. Pop by number key, click/tap, or arrows + Space.
 * Hint: h / ? / the 💡 button / Space when no balloon is highlighted. Pip fires a toy cork pop-gun.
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
    const id = 'sb-g' + (++uid);
    return `
<svg class="sb-body" viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true">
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
<svg class="sb-string" viewBox="0 0 40 120" aria-hidden="true">
  <path class="sb-string-line" d="M20 10 C 6 30, 34 46, 20 64 S 8 96, 22 118" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M20 12 L12 2 Q20 -1 28 2Z" fill="${col.dark}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
  }
  const GUN = `
<svg class="sb-gun" viewBox="0 0 140 90" aria-hidden="true">
  <rect x="34" y="22" width="88" height="30" rx="12" fill="#3a86ff" stroke="${INK}" stroke-width="5"/>
  <rect x="56" y="22" width="10" height="30" fill="#ffc93c" stroke="${INK}" stroke-width="3"/>
  <rect x="82" y="22" width="10" height="30" fill="#ffc93c" stroke="${INK}" stroke-width="3"/>
  <rect x="116" y="17" width="16" height="40" rx="6" fill="#ff4d6d" stroke="${INK}" stroke-width="5"/>
  <path d="M40 48 L30 84 Q42 90 54 84 L60 50Z" fill="#e63946" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="46" cy="36" r="5" fill="#fff" opacity=".6"/>
  <g class="sb-cork-home"><path d="M131 26 L144 29 L144 45 L131 48Z" fill="#d9a066" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
</svg>`;

  /** A tiny countable balloon for the sign's picture. */
  function miniHTML(col, i) {
    return `<span class="sb-mini" style="--i:${i}"><svg viewBox="0 0 40 58" aria-hidden="true">
  <path d="M20 41 C 15 47, 25 50, 19 57" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M20 39 L15 45 L25 45Z" fill="${col.dark}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="20" cy="21" rx="16.5" ry="19.5" fill="${col.fill}" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="13.5" cy="13" rx="4" ry="6.5" transform="rotate(28 13.5 13)" fill="#fff" opacity=".75"/>
</svg></span>`;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const W_ = (n) => C.numberWord(n);

  C.registerGame({
    id: 'sumballoons', title: 'Sum Balloons', icon: '🎉', color: '#d6336c', math: true,
    intro: 'Pop the balloon with the right number!',
    skill: { start: 5, min: 3, max: 10 },

    async start(ctx) {
      const root = C.el('div', 'sb-root');
      root.innerHTML = `
        <div class="sb-sky"></div>
        <div class="sb-sign"></div>
        <div class="sb-pip">
          <div class="sb-pip-bob">${C.pip({ size: 210, mood: 'happy' })}${GUN}</div>
        </div>`;
      ctx.stage.appendChild(root);
      const pipWrap = root.querySelector('.sb-pip');
      const pipBob = root.querySelector('.sb-pip-bob');
      const pipEl = root.querySelector('.pip');
      const gun = root.querySelector('.sb-gun');
      const sign = root.querySelector('.sb-sign');

      let W = 0, H = 0, signRight = 0;
      const measure = () => { W = root.clientWidth; H = root.clientHeight; signRight = sign.offsetLeft + sign.offsetWidth + 16; };
      measure();
      const ro = new ResizeObserver(measure); ro.observe(root);
      ctx.addCleanup(() => ro.disconnect());

      /** All balloons currently simulated. */
      let live = [];
      // `wide`: the sign hangs on the left, so the lanes start right of it.
      const geom = (n, wide) => {
        const pipRight = pipWrap.offsetWidth + pipWrap.offsetLeft + 10;
        const left = wide ? Math.max(pipRight, signRight) : pipRight;
        const laneW = Math.max(120, (W - left - 20) / n);
        const bw = Math.max(120, Math.min(190, laneW * 0.72, (H - 40) * 0.27));
        return { left, laneW, bw, bh: bw * 1.2 };
      };

      function makeBalloon(value, lane, n, col, golden, wide) {
        const el = C.el('div', 'sb-balloon' + (golden ? ' sb-golden' : ''));
        el.innerHTML = `
          <div class="sb-sway" style="animation-delay:${(-Math.random() * 4).toFixed(2)}s;animation-duration:${(3.2 + Math.random() * 1.4).toFixed(2)}s">
            <div class="sb-jig">
              <div class="sb-hit">${balloonSVG(col, golden)}<span class="sb-num">${value}</span></div>
              ${stringSVG(col)}
            </div>
          </div>`;
        root.appendChild(el);
        const b = {
          el, value, lane, n, col, golden, wide: !!wide,
          hit: el.querySelector('.sb-hit'),
          jig: el.querySelector('.sb-jig'),
          p: 0, speed: 1 / C.rand(14, 18), age: 0, hover: false, frozen: false, leaving: false, hint: false,
          drift: Math.random() * 6.28,
        };
        b.hit.addEventListener('pointerenter', () => { b.hover = true; });
        b.hit.addEventListener('pointerleave', () => { b.hover = false; });
        return b;
      }

      function place(b) {
        const g = geom(b.n, b.wide);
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
      const miniPop = () => { C.audio.noise(0.07, { freq: 2200, q: 0.9, vol: 0.3 }); C.audio.tone(1200, 0.06, { type: 'sine', vol: 0.15, slideTo: 300 }); };

      /* ---------- effects ---------- */
      function shoot(b) {
        return new Promise((resolve) => {
          const rr = root.getBoundingClientRect();
          const gr = gun.getBoundingClientRect();
          const hr = b.hit.getBoundingClientRect();
          const sx = gr.right - rr.left - 6, sy = gr.top - rr.top + gr.height * 0.4;
          const tx = hr.left - rr.left + hr.width / 2, ty = hr.top - rr.top + hr.height / 2;
          const cork = C.el('div', 'sb-cork');
          cork.style.transform = `translate(${sx}px, ${sy}px)`;
          root.appendChild(cork);
          gun.classList.remove('sb-recoil'); void gun.offsetWidth; gun.classList.add('sb-recoil');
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
        const box = C.el('div', 'sb-burst');
        box.style.left = at.x + 'px'; box.style.top = at.y + 'px';
        let html = `<div class="sb-pow">POP!</div>`;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
          const d = 90 + Math.random() * 90;
          html += `<i class="sb-shred" style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d + 60).toFixed(0)}px;--r:${C.rand(-540, 540)}deg;background:${i % 3 ? b.col.fill : b.col.dark};animation-delay:${(Math.random() * 0.05).toFixed(2)}s"></i>`;
        }
        box.innerHTML = html;
        root.appendChild(box);
        ctx.setTimeout(() => box.remove(), 4000);
        return box;
      }

      function setHint(b) {
        if (b.hint) return;
        b.hint = true;
        b.el.classList.add('sb-hint');
        const sp = C.el('div', 'sb-sparkles', '<i>✨</i><i>⭐</i><i>✨</i><i>⭐</i>');
        b.hit.appendChild(sp);
        C.sfx.sparkle();
      }

      function clearBalloons(fast) {
        const old = live.slice();
        old.forEach((b) => { b.leaving = true; b.el.classList.add('sb-leaving'); });
        ctx.setTimeout(() => {
          old.forEach((b) => b.el.remove());
          live = live.filter((b) => !old.includes(b));
        }, fast ? 50 : 900);
      }

      /** Fire the cork at a balloon and pop it. Resolves with the burst element (for confetti). */
      async function popIt(b) {
        b.frozen = true;
        C.pipMood(pipEl, 'wow');
        const at = await shoot(b);
        C.sfx.pop();
        b.el.remove();
        live = live.filter((x) => x !== b);
        const box = burst(at, b);
        pipBob.classList.remove('sb-jump'); void pipBob.offsetWidth; pipBob.classList.add('sb-jump');
        return box;
      }

      function jiggle(b) {
        b.jig.classList.remove('sb-jiggle'); void b.jig.offsetWidth; b.jig.classList.add('sb-jiggle');
        squeak();
      }

      /* ---------- the hanging sign (equation / number line) ---------- */
      let signHiddenAt = -1e9;
      function hideSign() {
        if (!sign.classList.contains('sb-show')) return;
        sign.classList.remove('sb-show');
        signHiddenAt = performance.now();
      }
      async function showSign(html, cls) {
        hideSign();
        const since = performance.now() - signHiddenAt;
        if (since < 500) await ctx.wait(500 - since);
        sign.className = 'sb-sign ' + (cls || '');
        sign.innerHTML = `<div class="sb-board">${html}</div>`;
        void sign.offsetWidth;
        sign.classList.add('sb-show');
        C.sfx.whoosh();
      }

      /* ---------- round state + input ---------- */
      let busy = true, nudging = false, hinting = false;
      let cur = null;            // the current round
      let pending = null;        // the live ctx.choose() promise (wrapped)
      let strayResolve = null, unguard = null, lastIdx = 0;

      function nudge(n) {
        // v1 counting round: a number that isn't on any balloon gets a friendly nudge, not a miss.
        if (nudging) return;
        nudging = true;
        C.sfx.oops();
        C.pipAnim(pipEl, 'pip-shake');
        ctx.say(`No ${W_(n)} balloon. Find ${W_(cur.target)}!`).then(() => { nudging = false; });
        ctx.setTimeout(() => { nudging = false; }, 2500);
      }

      /** Runs before the choose() handler: blocks input while busy, hint keys, stray number keys. */
      function installGuard() {
        if (unguard) unguard();
        unguard = ctx.onKey((e) => {
          if (!cur) return false;
          const n = C.keyNumber(e);
          const go = C.isGo(e);
          const hintKey = e.key === 'h' || e.key === 'H' || e.key === '?';
          if (busy) return n != null || go || hintKey;
          if (hintKey) { hint(); return true; }
          if (go && cur.type !== 'count' && !cur.balloons.some((b) => b.hit.classList.contains('is-focused'))) { hint(); return true; }
          if (n == null || cur.values.includes(n)) return false;
          if (cur.type === 'count') { nudge(n); return true; }
          if (strayResolve) { const r = strayResolve; strayResolve = null; r({ kind: 'key', n }); }
          return true;
        });
      }

      /** Wait for an answer: a balloon pick ({b, n}) or a number key that isn't on a balloon ({b: null, n}). */
      async function ask() {
        while (true) {
          if (!pending) {
            const bl = cur.balloons;
            pending = ctx.choose({
              buttons: bl.map((b) => b.hit), values: cur.values,
              start: Math.min(lastIdx, bl.length - 1),
              noHighlight: cur.type !== 'count', // so Space with nothing focused can be the hint
            }).then((i) => { if (unguard) { unguard(); unguard = null; } return { kind: 'pick', i, stale: busy }; });
            installGuard();
          }
          const stray = new Promise((r) => { strayResolve = r; });
          busy = false;
          const r = await Promise.race([pending, stray]);
          busy = true; strayResolve = null;
          if (r.kind === 'pick') {
            pending = null;
            if (r.stale) continue; // clicked while feedback was playing: ignore
            lastIdx = r.i;
            return { b: cur.balloons[r.i], n: cur.balloons[r.i].value };
          }
          return { b: null, n: r.n };
        }
      }

      /* ---------- spawning ---------- */
      function spawn(values, { goldenValue = null, wide = false } = {}) {
        const cols = C.shuffle(COLORS);
        const heights = C.shuffle(values.map((_, i) => 0.14 + (0.74 * (i + 0.6 * Math.random())) / values.length));
        const balloons = values.map((v, i) => {
          const isGold = v === goldenValue;
          const b = makeBalloon(v, i, values.length, isGold ? GOLDEN : cols[i % cols.length], isGold, wide);
          b.p = heights[i] - 0.35;
          place(b);
          return b;
        });
        live.push(...balloons);
        C.sfx.whoosh();
        return balloons;
      }
      /** The answer plus close neighbours (±1 first, then ±2, ±3…), all 1..10, shuffled. */
      function nearValues(t, k) {
        const out = [t];
        const rings = [[t - 1, t + 1], [t - 2, t + 2], [t - 3, t + 3], [t - 4, t + 4], [t - 5, t + 5]];
        for (const ring of rings) {
          for (const v of C.shuffle(ring)) if (out.length < k && v >= 1 && v <= 10) out.push(v);
        }
        return C.shuffle(out);
      }

      /* ---------- sum picture ---------- */
      const PLUS_A = COLORS[0], PLUS_B = COLORS[1], MINUS_C = COLORS[2];
      const cols = (n) => (n <= 3 ? n : n === 4 ? 2 : 3);
      const colsMinus = (n) => (n <= 5 ? n : Math.ceil(n / 2));
      function picHTML(p) {
        // Bigger little balloons when there are few columns.
        const span = p.op === '+' ? cols(p.a) + cols(p.b) + 1 : colsMinus(p.a);
        const rows = p.op === '+' ? Math.max(Math.ceil(p.a / cols(p.a)), Math.ceil(p.b / cols(p.b))) : Math.ceil(p.a / colsMinus(p.a));
        cur.mw = Math.max(36, Math.min(rows >= 3 ? 44 : 58, Math.floor(290 / span)));
        if (p.op === '+') {
          let a = '', b = '';
          for (let i = 0; i < p.a; i++) a += miniHTML(PLUS_A, i);
          for (let i = 0; i < p.b; i++) b += miniHTML(PLUS_B, p.a + i + 2);
          return `<div class="sb-grp" style="--cols:${cols(p.a)}">${a}</div><span class="sb-pic-op sb-plus">+</span><div class="sb-grp" style="--cols:${cols(p.b)}">${b}</div>`;
        }
        let s = '';
        for (let i = 0; i < p.a; i++) s += miniHTML(MINUS_C, i);
        return `<div class="sb-grp" style="--cols:${colsMinus(p.a)}">${s}</div>`;
      }
      /** Take-away story: the last b little balloons go pop. */
      function popMinis() {
        if (!cur.popP) cur.popP = popMinisNow();
        return cur.popP;
      }
      async function popMinisNow() {
        const minis = [...sign.querySelectorAll('.sb-mini')];
        const gone = minis.slice(cur.p.a - cur.p.b);
        for (const m of gone) {
          await ctx.wait(320);
          m.classList.add('sb-popped');
          miniPop();
        }
        await ctx.wait(250);
      }
      function revealPic() {
        if (!cur.revealP) cur.revealP = revealPicNow();
        return cur.revealP;
      }
      async function revealPicNow() {
        if (cur.picShown) { if (cur.p.op === '-') await popMinis(); return; }
        cur.picShown = true;
        const pic = sign.querySelector('.sb-pic');
        const peek = sign.querySelector('.sb-peek');
        if (peek) peek.hidden = true;
        if (pic) pic.hidden = false;
        C.sfx.sparkle();
        await ctx.wait(500);
        if (cur.p.op === '-') await popMinis();
      }
      /** The little balloons that count toward the answer. */
      const countables = () => [...sign.querySelectorAll('.sb-mini:not(.sb-popped)')];

      async function countTogether(items) {
        sign.querySelectorAll('.sb-badge').forEach((x) => x.remove());
        items.forEach((m) => m.classList.remove('sb-counted'));
        await ctx.say("Let's count!");
        for (let i = 0; i < items.length; i++) {
          const m = items[i];
          m.classList.add('sb-counted');
          m.appendChild(C.el('b', 'sb-badge', String(i + 1)));
          C.sfx.note(i + 1);
          await ctx.say(cap(W_(i + 1)));
          await ctx.wait(120);
        }
      }

      /* ---------- number line (after / before) ---------- */
      function lineHTML(cells) {
        const size = cells.length <= 2 ? 'l' : cells.length <= 3 ? 'm' : 's';
        return `<div class="sb-line sb-line-${size}">${cells.map((c) =>
          `<span class="sb-cell${c.q ? ' sb-cell-q' : ''}${c.key ? ' sb-cell-key' : ''}" data-v="${c.v}">${c.q ? '?' : c.v}</span>`).join('')}</div>`;
      }
      function setLine(cells) {
        const board = sign.querySelector('.sb-board');
        board.innerHTML = lineHTML(cells);
        placeHop();
      }
      /** Little hop arrow from the known number to the "?". */
      function placeHop() {
        const line = sign.querySelector('.sb-line');
        const k = line && line.querySelector('.sb-cell-key');
        const q = line && line.querySelector('.sb-cell-q');
        if (!k || !q) return;
        const x1 = k.offsetLeft + k.offsetWidth / 2, x2 = q.offsetLeft + q.offsetWidth / 2;
        const hop = C.el('div', 'sb-hop' + (x2 < x1 ? ' sb-hop-left' : ''),
          `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M6 36 Q50 -8 90 30" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><i>▼</i>`);
        hop.style.left = Math.min(x1, x2) + 'px';
        hop.style.width = Math.abs(x2 - x1) + 'px';
        line.appendChild(hop);
      }
      function lineCells(full) {
        const { n, type } = cur;
        if (!full) return type === 'after' ? [{ v: n, key: true }, { v: n + 1, q: true }] : [{ v: n - 1, q: true }, { v: n, key: true }];
        const cells = [];
        if (type === 'after') {
          for (let v = Math.max(1, n - 3); v <= n; v++) cells.push({ v, key: v === n });
          cells.push({ v: n + 1, q: true });
        } else {
          for (let v = Math.max(1, n - 4); v <= n; v++) cells.push({ v, key: v === n, q: v === n - 1 });
        }
        return cells;
      }
      async function lineHint(count) {
        if (!cur.lineFull) { cur.lineFull = true; setLine(lineCells(true)); C.sfx.sparkle(); await ctx.wait(450); }
        if (!count) return;
        const cells = [...sign.querySelectorAll('.sb-cell')];
        for (const c of cells) {
          c.classList.add('sb-counted');
          if (c.classList.contains('sb-cell-q')) {
            C.sfx.tick();
            await ctx.wait(cur.type === 'after' ? 300 : 700);
            if (cur.type === 'after') break;
            continue;
          }
          const v = +c.dataset.v;
          C.sfx.note(v);
          await ctx.say(cap(W_(v)));
          await ctx.wait(100);
        }
      }
      function fillLineAnswer() {
        const q = sign.querySelector('.sb-cell-q');
        if (q) { q.textContent = String(cur.target); q.classList.add('sb-cell-ans'); }
      }

      /* ---------- hints (h / ? / 💡 / Space with nothing focused) ---------- */
      async function hint() {
        if (!cur || busy || hinting || cur.type === 'count') return;
        hinting = true;
        try {
          if (cur.type === 'sum') {
            const had = cur.picShown;
            await revealPic();
            const items = countables();
            items.forEach((m) => { m.classList.remove('sb-wiggle'); void m.offsetWidth; m.classList.add('sb-wiggle'); });
            if (!busy) await ctx.say(cur.p.op === '+' ? (had ? 'Count them all!' : 'Peek! Count them all!') : 'Count the balloons that are left!');
          } else {
            await lineHint(false);
            if (!busy) await ctx.say(cur.type === 'after' ? `What comes after ${W_(cur.n)}?` : `What comes just before ${W_(cur.n)}?`);
          }
        } finally { hinting = false; }
      }
      sign.addEventListener('click', (e) => { if (e.target.closest('.sb-peek')) hint(); });

      /* ---------- picking a round type ---------- */
      const history = [];
      function pickType() {
        const beforeOK = C.settings.math !== 'add'; // "one less" is off when grown-ups chose adding only
        const w = C.mathOn()
          ? { sum: 6, count: 0, after: beforeOK ? 1 : 2, before: beforeOK ? 1 : 0 }
          : { count: 5, after: 3, before: beforeOK ? 2 : 0 };
        const lastTwo = history.length >= 2 && history[history.length - 1] === history[history.length - 2] ? history[history.length - 1] : null;
        if (lastTwo) w[lastTwo] = 0;
        let total = 0;
        for (const k in w) total += w[k];
        let r = Math.random() * total;
        let type = 'count';
        for (const k in w) { if ((r -= w[k]) < 0) { type = k; break; } }
        history.push(type);
        return type;
      }

      /* ---------- rounds ---------- */
      let round = 0, lastTarget = 0, lastGolden = 0, lastSum = null;

      /** v1: "Pop number four!" (now with bigger numbers). */
      async function countRound() {
        const max = ctx.skill.max;
        const count = Math.min(max, max <= 3 ? 3 : max <= 5 ? 4 : 5);
        let tgt;
        do { tgt = C.rand(1, max); } while (tgt === lastTarget && max > 1);
        lastTarget = tgt;
        const others = C.shuffle(Array.from({ length: max }, (_, i) => i + 1).filter((v) => v !== tgt)).slice(0, count - 1);
        const values = C.shuffle([tgt, ...others]);
        const golden = round - lastGolden >= 4 && Math.random() < 0.3;
        if (golden) lastGolden = round;
        hideSign();
        cur = { type: 'count', target: tgt, values, balloons: spawn(values, { goldenValue: golden ? tgt : null }) };

        const word = W_(tgt);
        C.pipMood(pipEl, 'happy');
        ctx.prompt(`Pop number ${tgt}!`, { spoken: golden ? `A golden balloon! Pop number ${word}!` : `Pop number ${word}!` });
        if (golden) C.sfx.sparkle();

        let misses = 0, picked;
        while (true) {
          const { b } = await ask();
          picked = b;
          if (picked.value === tgt) break;
          // Wrong: jiggle + squeak, no pop.
          misses++;
          jiggle(picked);
          C.pipMood(pipEl, 'think');
          C.pipAnim(pipEl, 'pip-shake');
          await ctx.oops({ text: `That's ${W_(picked.value)}. Find ${word}!` });
          C.pipMood(pipEl, 'happy');
          if (misses >= 2) setHint(cur.balloons[values.indexOf(tgt)]);
        }

        const box = await popIt(picked);
        if (golden) { C.sfx.sparkle(); C.confetti({ x: C.center(box).x, y: C.center(box).y, count: 90, power: 1.2 }); }
        await ctx.say(cap(word) + '!');
        cur = null;
        clearBalloons();
        await ctx.correct({ at: box, praise: golden ? 'Golden pop! Hooray!' : undefined });
      }

      /** "Pop the number after 6!" / "one more than 6" / "before" / "one less than". */
      async function nextRound(type) {
        const max = Math.max(3, ctx.skill.max);
        let n;
        do { n = type === 'after' ? C.rand(1, max - 1) : C.rand(2, max); } while ((type === 'after' ? n + 1 : n - 1) === lastTarget);
        const tgt = type === 'after' ? n + 1 : n - 1;
        lastTarget = tgt;
        const values = nearValues(tgt, 4);
        const moreLess = Math.random() < 0.4;
        const rel = type === 'after' ? (moreLess ? 'one more than' : 'the number after') : (moreLess ? 'one less than' : 'the number before');
        cur = { type, n, target: tgt, values, lineFull: false, balloons: [] };
        await showSign(lineHTML(lineCells(false)), 'sb-sign-line');
        placeHop();
        cur.balloons = spawn(values, { wide: true });
        C.pipMood(pipEl, 'happy');
        const promptText = `Pop ${rel} ${n}!`;
        ctx.prompt(promptText, { spoken: `Pop ${rel} ${W_(n)}!` });

        let misses = 0, gaveUp = false, picked;
        while (true) {
          const { b, n: got } = await ask();
          if (got === tgt) { picked = b; break; }
          if (b) jiggle(b); else C.sfx.boing();
          C.pipMood(pipEl, 'think');
          C.pipAnim(pipEl, 'pip-shake');
          if (gaveUp) { await ctx.say(`Pop the sparkly ${W_(tgt)}!`); C.pipMood(pipEl, 'happy'); continue; }
          misses++;
          const after = type === 'after';
          await ctx.oops({ text: `That's ${W_(got)}. Let's look at the number line!` });
          await lineHint(true);
          if (misses === 1) {
            await ctx.say(after ? `What comes after ${W_(n)}? Pop it!` : `What comes just before ${W_(n)}? Pop it!`);
          } else {
            gaveUp = true;
            fillLineAnswer();
            setHint(cur.balloons[values.indexOf(tgt)]);
            await ctx.say(`${cap(W_(tgt))} comes ${after ? 'after' : 'before'} ${W_(n)}! Pop the ${W_(tgt)}!`);
          }
          C.pipMood(pipEl, 'happy');
        }

        fillLineAnswer();
        const box = await popIt(picked);
        const fact = type === 'after'
          ? (moreLess ? `${cap(W_(tgt))} is one more than ${W_(n)}!` : `${cap(W_(tgt))} comes after ${W_(n)}!`)
          : (moreLess ? `${cap(W_(tgt))} is one less than ${W_(n)}!` : `${cap(W_(tgt))} comes before ${W_(n)}!`);
        cur = null;
        if (gaveUp) {
          await ctx.say(fact + ' Good popping!');
          hideSign(); clearBalloons();
          C.pipMood(pipEl, 'happy');
          await ctx.wait(600);
        } else {
          clearBalloons();
          await ctx.correct({ at: box, praise: fact });
          hideSign();
        }
      }

      /** "3 + 2 = ?" — pop the answer. */
      async function sumRound() {
        const p = C.makeSum({ max: ctx.skill.max, avoid: lastSum });
        lastSum = p;
        const plus = p.op === '+';
        const showPic = ctx.skill.total < 10; // concrete first; later only numbers + a 💡 peek
        const values = nearValues(p.answer, 4);
        cur = { type: 'sum', p, target: p.answer, values, picShown: showPic, revealP: null, popP: null, balloons: [] };
        lastTarget = p.answer;
        const pic = picHTML(p);
        await showSign(`
          <div class="sb-eq">${C.equationHTML(p)}</div>
          <div class="sb-pic" style="--mwb:${cur.mw}"${showPic ? '' : ' hidden'}>${pic}</div>
          ${showPic ? '' : '<button class="sb-peek" type="button" aria-label="Peek">💡</button>'}`, 'sb-sign-sum');
        cur.balloons = spawn(values, { wide: true });
        C.pipMood(pipEl, 'happy');
        const said = plus ? p.spoken : p.spokenTake; // "three plus two" / "five take away two"
        const spoken = `${cap(said)}. Pop the answer!`;
        ctx.prompt(`${p.text} = ?`, { speak: false, spoken });
        if (showPic) {
          // Tell the little story with the picture.
          if (plus) {
            await ctx.say(`${cap(W_(p.a))} balloons… and ${W_(p.b)} more!`);
          } else {
            await ctx.say(`${cap(W_(p.a))} balloons.`);
            await popMinis();
            await ctx.say(`${cap(W_(p.b))} went pop!`);
          }
          ctx.say(plus ? 'How many? Pop the answer!' : 'How many are left? Pop the answer!');
        } else {
          ctx.say(spoken);
        }

        const factSay = `${cap(said)} is ${W_(p.answer)}!`;
        let misses = 0, gaveUp = false, picked;
        while (true) {
          const { b, n: got } = await ask();
          if (got === p.answer) { picked = b; break; }
          if (b) jiggle(b); else C.sfx.boing();
          C.pipMood(pipEl, 'think');
          C.pipAnim(pipEl, 'pip-shake');
          if (gaveUp) { await ctx.say(`Pop the sparkly ${W_(p.answer)}!`); C.pipMood(pipEl, 'happy'); continue; }
          misses++;
          await ctx.oops({ text: misses === 1 ? `That's ${W_(got)}. Let's count together!` : `That's ${W_(got)}. Let's look!` });
          await revealPic();
          if (misses === 1) {
            await countTogether(countables());
            await ctx.say(plus ? 'How many balloons? Pop the answer!' : 'How many are left? Pop the answer!');
          } else {
            gaveUp = true;
            sign.querySelector('.sb-eq').innerHTML = C.equationHTML(p, { answer: true });
            setHint(cur.balloons[values.indexOf(p.answer)]);
            C.sfx.sparkle();
            await ctx.say(`${factSay} Pop the ${W_(p.answer)}!`);
          }
          C.pipMood(pipEl, 'happy');
        }

        sign.querySelector('.sb-eq').innerHTML = C.equationHTML(p, { answer: true });
        const box = await popIt(picked);
        cur = null;
        if (gaveUp) {
          await ctx.say(`${cap(W_(p.answer))}! Good popping!`);
          await ctx.wait(500);
          hideSign(); clearBalloons();
        } else {
          clearBalloons();
          await ctx.correct({ at: box, praise: factSay });
          hideSign();
        }
      }

      /* ---------- game loop ---------- */
      await ctx.wait(200);
      while (true) {
        round++;
        const type = pickType();
        if (type === 'sum') await sumRound();
        else if (type === 'after' || type === 'before') await nextRound(type);
        else await countRound();
        pipBob.classList.remove('sb-jump');
        C.pipMood(pipEl, 'happy');
        await ctx.wait(250);
      }
    },
  });
})();
