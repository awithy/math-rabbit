/* Pip's Magic Hat — adding and taking away to 10.
 *
 * Pip the magician pulls things out of a big top hat. Rounds:
 *   add   : a things pop out, then b more  → "3 + 2 = ?"
 *   sub   : a things pop out, b go away    → "5 − 2 = ?"   (only if C.mathOps() has '-')
 *   count : N things pop out               → "How many?"   (also the fallback when sums are off)
 * Stages (by ctx.skill.total): 1 everything visible · 2 things go back in the hat / under a cloth ·
 * 3 bare equation first. Peek (👀 button or Space) brings the things back as a free hint.
 */
(function () {
  'use strict';
  const C = window.Circus;

  const THINGS = [
    { e: '🕊️', one: 'dove', many: 'doves', away: 'fly' },
    { e: '🐇', one: 'rabbit', many: 'rabbits', away: 'hat' },
    { e: '🎈', one: 'balloon', many: 'balloons', away: 'float' },
    { e: '🌸', one: 'flower', many: 'flowers', away: 'hat' },
    { e: '⭐', one: 'star', many: 'stars', away: 'puff' },
    { e: '🧣', one: 'scarf', many: 'scarves', away: 'hat' },
    { e: '🦋', one: 'butterfly', many: 'butterflies', away: 'fly' },
  ];
  const AWAY = { // [one, many]
    fly: ['flies away', 'fly away'],
    float: ['floats away', 'float away'],
    hat: ['hops back in the hat', 'hop back in the hat'],
    puff: ['goes poof', 'go poof'],
  };
  const word = (n) => C.numberWord(n);
  const Cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const nameOf = (t, n) => (n === 1 ? t.one : t.many);

  const INK = '#120b1c';
  const STAR4 = 'M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z';

  function hatSVG() {
    return `
<svg class="mh-hat-svg" viewBox="0 0 240 230" width="100%" aria-label="Magic hat">
  <defs>
    <clipPath id="mh-hat-clip"><rect x="0" y="-140" width="240" height="202"/><ellipse cx="120" cy="62" rx="67" ry="16.5"/></clipPath>
    <radialGradient id="mh-hole-grad" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#7b2cbf"/><stop offset="55%" stop-color="#2a0b45"/><stop offset="100%" stop-color="#07030c"/>
    </radialGradient>
    <linearGradient id="mh-hat-body" x1="0" x2="1">
      <stop offset="0%" stop-color="#3a2f55"/><stop offset="35%" stop-color="#2a2140"/><stop offset="100%" stop-color="#17112a"/>
    </linearGradient>
  </defs>
  <!-- body (upside-down top hat: brim on top, crown resting on the table) -->
  <path d="M52 62 L64 200 Q120 218 176 200 L188 62 Z" fill="url(#mh-hat-body)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M76 118 Q80 160 84 194" stroke="rgba(255,255,255,.22)" stroke-width="9" stroke-linecap="round" fill="none"/>
  <!-- red band -->
  <path d="M55 86 Q120 104 185 86 L182 114 Q120 132 58 114 Z" fill="#e63946" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M62 94 Q120 110 178 94" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none"/>
  <path transform="translate(152 108) scale(.9)" d="${STAR4}" fill="#ffc93c" stroke="${INK}" stroke-width="2.5"/>
  <!-- brim + hole -->
  <ellipse cx="120" cy="62" rx="106" ry="28" fill="#2a2140" stroke="${INK}" stroke-width="6"/>
  <path d="M30 56 Q120 30 210 56" stroke="rgba(255,255,255,.25)" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse class="mh-hole" cx="120" cy="62" rx="67" ry="16.5" fill="url(#mh-hole-grad)" stroke="${INK}" stroke-width="4"/>
  <!-- a rabbit that peeks out now and then -->
  <g clip-path="url(#mh-hat-clip)">
    <g class="mh-ears">
      <g class="mh-ear-l"><ellipse cx="104" cy="34" rx="11" ry="32" fill="#fffaf3" stroke="#3d2c4e" stroke-width="4"/><ellipse cx="104" cy="37" rx="5" ry="22" fill="#ffb3c7"/></g>
      <g class="mh-ear-r"><ellipse cx="136" cy="34" rx="11" ry="32" fill="#fffaf3" stroke="#3d2c4e" stroke-width="4"/><ellipse cx="136" cy="37" rx="5" ry="22" fill="#ffb3c7"/></g>
    </g>
  </g>
  <!-- twinkles -->
  <path class="mh-twinkle" transform="translate(16 26)" d="${STAR4}" fill="#ffe066"/>
  <path class="mh-twinkle mh-tw2" transform="translate(226 18) scale(.8)" d="${STAR4}" fill="#fff"/>
  <path class="mh-twinkle mh-tw3" transform="translate(212 160) scale(.7)" d="${STAR4}" fill="#ffe066"/>
  <path class="mh-twinkle mh-tw2" transform="translate(28 150) scale(.6)" d="${STAR4}" fill="#fff"/>
</svg>`;
  }

  function tableSVG() {
    let scallops = '';
    for (let i = 0; i < 7; i++) scallops += ` Q${20 + i * 32 + 16} 192 ${20 + (i + 1) * 32} 172`;
    return `
<svg class="mh-table-svg" viewBox="0 0 264 200" width="100%">
  <path d="M20 24 L20 172${scallops} L244 24 Z" fill="#7b2cbf" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M28 30 L28 160 M236 30 L236 160" stroke="rgba(0,0,0,.18)" stroke-width="10" stroke-linecap="round"/>
  <path d="M20 160${scallops.replace(/192/g, '180').replace(/ 172/g, ' 160')}" fill="none" stroke="#ffc93c" stroke-width="6"/>
  <path transform="translate(72 74)" d="${STAR4}" fill="#ffc93c"/>
  <path transform="translate(132 104) scale(1.5)" d="${STAR4}" fill="#ffe066"/>
  <path transform="translate(192 74)" d="${STAR4}" fill="#ffc93c"/>
  <path transform="translate(84 136) scale(.7)" d="${STAR4}" fill="#fff"/>
  <path transform="translate(182 138) scale(.7)" d="${STAR4}" fill="#fff"/>
  <rect x="6" y="10" width="252" height="22" rx="11" fill="#e63946" stroke="${INK}" stroke-width="6"/>
  <path d="M20 17 L244 17" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-linecap="round"/>
</svg>`;
  }

  // The wand lives inside Pip's right arm group, so it moves with the arm.
  const WAND = `
<g class="mh-wand">
  <line x1="146" y1="227" x2="232" y2="187" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
  <line x1="146" y1="227" x2="232" y2="187" stroke="#2a2140" stroke-width="7" stroke-linecap="round"/>
  <line x1="218" y1="193.5" x2="232" y2="187" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <path class="mh-wand-star" transform="translate(240 183) scale(1.3)" d="${STAR4}" fill="#ffc93c" stroke="${INK}" stroke-width="2.5"/>
  <circle class="mh-wand-tip" cx="240" cy="183" r="2" fill="none"/>
</g>`;

  C.registerGame({
    id: 'magichat', title: 'Magic Hat', icon: '🎩', color: '#5a189a', math: true,
    intro: "Pip's magic hat! Adding and taking away.",
    skill: { start: 5, min: 3, max: 10 },
    start(ctx) { return run(ctx); },
  });

  async function run(ctx) {
    /* ---------------- build the scene ---------------- */
    const root = C.el('div', 'mh-root');
    root.innerHTML = `
      <div class="mh-act">
        <div class="mh-backdrop">
          <div class="mh-spot"></div>
          <div class="mh-curtain mh-curtain-l"></div><div class="mh-curtain mh-curtain-r"></div>
          <div class="mh-valance"></div>
          <div class="mh-marquee"><span>✨ MAGIC ✨</span></div>
          <span class="mh-star" style="left:18%;top:22%">✦</span>
          <span class="mh-star mh-st2" style="left:78%;top:18%">✦</span>
          <span class="mh-star mh-st3" style="left:60%;top:34%">✦</span>
          <span class="mh-star mh-st2" style="left:30%;top:42%">✦</span>
          <div class="mh-floor"></div>
        </div>
        <div class="mh-act-inner">
          <div class="mh-pipwrap"></div>
          <div class="mh-hatcol">
            <div class="mh-hatbox"><div class="mh-hat">${hatSVG()}</div></div>
            <div class="mh-table">${tableSVG()}</div>
          </div>
        </div>
      </div>
      <div class="mh-board">
        <div class="mh-eq mh-s0"></div>
        <div class="mh-framewrap">
          <div class="mh-frame"></div>
          <div class="mh-cloth"><span>?</span></div>
        </div>
        <div class="mh-answers">
          <div class="answers-row mh-cards"></div>
        </div>
        <button class="mh-peek" hidden aria-label="Peek"><b>👀</b><span>Peek</span></button>
      </div>
      <div class="mh-fx"></div>`;
    ctx.stage.appendChild(root);
    const $ = (s) => root.querySelector(s);
    const pipWrap = $('.mh-pipwrap'), hatBox = $('.mh-hatbox'), hat = $('.mh-hat');
    const eqBox = $('.mh-eq'), frame = $('.mh-frame'), cloth = $('.mh-cloth');
    const cardsRow = $('.mh-cards'), peekBtn = $('.mh-peek'), fx = $('.mh-fx');

    pipWrap.innerHTML = C.pip({ size: 200, mood: 'happy', hat: true, className: 'pip-bounce mh-pip' });
    const pipEl = pipWrap.querySelector('.pip');
    const arm = pipEl.querySelector('.pip-arm-r');
    if (arm) arm.insertAdjacentHTML('afterbegin', WAND);

    /* ---------------- little helpers ---------------- */
    const rel = (pt) => { const r = root.getBoundingClientRect(); return { x: pt.x - r.left, y: pt.y - r.top }; };
    const centerOf = (el) => C.center(el);
    const hatPoint = () => { const r = $('.mh-hole').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.45 }; };
    const wandTip = () => { const t = $('.mh-wand-tip'); return t ? centerOf(t) : hatPoint(); };
    const mood = (m) => C.pipMood(pipEl, m);
    const sayN = (n, ms = 520) => Promise.all([ctx.say(Cap(word(n))), ctx.wait(ms)]);

    const snd = {
      bloop() { C.audio.tone(420, 0.14, { type: 'sine', vol: 0.18, slideTo: 1100 }); },
      poof() { C.audio.noise(0.4, { freq: 1400, freqTo: 300, q: 0.6, vol: 0.22 }); },
      intoHat() { C.audio.tone(900, 0.22, { type: 'sine', vol: 0.15, slideTo: 260 }); },
      floatAway() { C.audio.tone(500, 0.6, { type: 'sine', vol: 0.14, slideTo: 1300, vibrato: 12 }); },
      flap() { C.audio.noise(0.08, { freq: 900, q: 1, vol: 0.18 }); C.audio.noise(0.08, { freq: 900, q: 1, vol: 0.14, when: 0.12 }); C.audio.noise(0.08, { freq: 1000, q: 1, vol: 0.1, when: 0.24 }); },
      magic() { [72, 79, 84, 88, 91].forEach((m, i) => C.audio.tone(C.audio.mtof(m), 0.3, { type: 'sine', vol: 0.1, when: i * 0.05 })); },
    };

    function puff(pt, n = 7, big = 1) {
      const p = rel(pt);
      for (let i = 0; i < n; i++) {
        const d = C.el('div', 'mh-smoke');
        const s = (36 + Math.random() * 36) * big;
        d.style.cssText = `left:${p.x}px;top:${p.y}px;width:${s}px;height:${s}px`;
        fx.appendChild(d);
        const ang = -Math.PI * (0.1 + 0.8 * Math.random());
        const dist = (24 + Math.random() * 50) * big;
        d.animate([
          { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0.95 },
          { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1.5)`, opacity: 0 },
        ], { duration: 650 + Math.random() * 350, easing: 'ease-out', fill: 'forwards' });
        ctx.setTimeout(() => d.remove(), 1100);
      }
    }
    function sparkles(pt, n = 8, spread = 70) {
      const p = rel(pt);
      for (let i = 0; i < n; i++) {
        const d = C.el('div', 'mh-spark', '✦');
        d.style.cssText = `left:${p.x}px;top:${p.y}px;color:${C.pick(['#ffe066', '#fff', '#ffc93c', '#e0aaff'])};font-size:${18 + Math.random() * 18}px`;
        fx.appendChild(d);
        const ang = Math.random() * Math.PI * 2, dist = spread * (0.5 + Math.random() * 0.6);
        d.animate([
          { transform: 'translate(-50%,-50%) scale(.2) rotate(0)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1) rotate(160deg)`, opacity: 0 },
        ], { duration: 600 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' });
        ctx.setTimeout(() => d.remove(), 1000);
      }
    }
    /** A stream of stars from the wand tip to a point. */
    function trail(to) {
      const a = rel(wandTip()), b = rel(to);
      for (let i = 0; i < 7; i++) {
        const d = C.el('div', 'mh-spark', '✦');
        d.style.cssText = `left:${a.x}px;top:${a.y}px;color:${i % 2 ? '#fff' : '#ffe066'};font-size:${30 - i * 2}px`;
        fx.appendChild(d);
        const mx = (b.x - a.x) / 2, my = (b.y - a.y) / 2 - 70;
        d.animate([
          { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
          { transform: `translate(calc(-50% + ${mx}px), calc(-50% + ${my}px)) scale(1) rotate(90deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(.5) rotate(180deg)`, opacity: 0 },
        ], { duration: 520, delay: i * 45, easing: 'ease-in-out', fill: 'both' });
        ctx.setTimeout(() => d.remove(), 900);
      }
    }
    function wandTap(target) {
      C.pipAnim(pipEl, 'mh-tap', 650);
      C.sfx.sparkle();
      ctx.setTimeout(() => trail(target || hatPoint()), 180);
    }
    function hatHop() {
      hat.animate([
        { transform: 'scale(1,1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'scale(.94,1.1) translateY(-8px)' }, { transform: 'scale(1,1)' },
      ], { duration: 340, easing: 'ease-out' });
    }
    function hatMode(m) { // '', 'suspense', 'tip', 'shake'
      hatBox.classList.remove('mh-suspense', 'mh-tip', 'mh-shake');
      if (m) { void hatBox.offsetWidth; hatBox.classList.add('mh-' + m); }
    }
    // A rabbit peeks out of the hat now and then.
    ctx.setInterval(() => {
      if (Math.random() < 0.5) {
        hat.classList.add('mh-ears-up');
        ctx.setTimeout(() => hat.classList.remove('mh-ears-up'), 1700);
      }
    }, 6500);

    /* ---------------- equation card ---------------- */
    let R = null; // the current round
    function eqHTML(answer) {
      if (R.type === 'count') {
        const ans = answer ? String(R.answer) : '?';
        return `<div class="equation mh-counteq"><span class="mh-ceq-emo">${R.thing.e}</span><span class="eq-op eq-eq">=</span>` +
          `<span class="eq-ans${answer ? ' eq-known' : ''}">${ans}</span></div>`;
      }
      return C.equationHTML(R.p, { answer: !!answer });
    }
    function setEq(step) {
      const prev = +(eqBox.dataset.step || 0);
      eqBox.className = 'mh-eq mh-s' + step;
      eqBox.dataset.step = step;
      const eq = eqBox.querySelector('.equation');
      if (!eq) return;
      const vis = R.type === 'count' ? [0, 3, 3, 3] : [0, 1, 3, 5];
      const kids = [...eq.children];
      if (step > 0 && prev === 0) eq.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      for (let i = vis[prev]; i < vis[step]; i++) {
        if (kids[i]) kids[i].animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
      }
    }
    async function flyNumber(fromEl, n) {
      const ans = eqBox.querySelector('.eq-ans');
      if (!ans || !fromEl) return;
      const a = rel(centerOf(fromEl)), b = rel(centerOf(ans));
      const d = C.el('div', 'mh-flynum', String(n));
      d.style.left = a.x + 'px'; d.style.top = a.y + 'px';
      fx.appendChild(d);
      d.animate([
        { transform: 'translate(-50%,-50%) scale(1)' },
        { transform: `translate(calc(-50% + ${(b.x - a.x) / 2}px), calc(-50% + ${(b.y - a.y) / 2 - 90}px)) scale(1.25)` },
        { transform: `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(.8)` },
      ], { duration: 520, easing: 'ease-in-out', fill: 'forwards' });
      C.sfx.toss();
      await ctx.wait(520);
      d.remove();
    }
    function showEqAnswer() {
      eqBox.innerHTML = eqHTML(true);
      eqBox.className = 'mh-eq mh-s3'; eqBox.dataset.step = 3;
      const ans = eqBox.querySelector('.eq-ans');
      if (ans) sparkles(centerOf(ans), 10, 90);
    }
    function showWrongInEq(n) {
      const ans = eqBox.querySelector('.eq-ans');
      if (!ans) return;
      ans.textContent = n;
      ans.classList.remove('mh-wrongans'); void ans.offsetWidth; ans.classList.add('mh-wrongans');
      ctx.setTimeout(() => { if (ans.isConnected) { ans.textContent = '?'; ans.classList.remove('mh-wrongans'); } }, 1500);
    }

    /* ---------------- the ten-frame and its things ---------------- */
    function buildFrame(scatterN) {
      frame.innerHTML = '';
      frame.classList.remove('mh-hidden');
      frame.classList.toggle('mh-scatter', !!scatterN);
      const slots = [];
      for (let i = 0; i < 10; i++) {
        const s = C.el('div', scatterN ? 'mh-slot mh-ph' : 'mh-slot');
        frame.appendChild(s);
        if (!scatterN) slots.push(s);
      }
      if (scatterN) {
        const cells = C.shuffle([...Array(12).keys()]).slice(0, scatterN);
        cells.forEach((c) => {
          const col = c % 6, row = Math.floor(c / 6);
          const s = C.el('div', 'mh-slot mh-free');
          s.style.left = (((col + 0.5) / 6) * 100 + (Math.random() - 0.5) * 6) + '%';
          s.style.top = (((row + 0.5) / 2) * 100 + (Math.random() - 0.5) * 16) + '%';
          s.dataset.col = col; s.dataset.row = row;
          frame.appendChild(s);
          slots.push(s);
        });
        // count left to right, top row first within a column
        slots.sort((p, q) => (p.dataset.col - q.dataset.col) || (p.dataset.row - q.dataset.row));
      }
      return slots;
    }
    function makeItem(e) {
      const it = C.el('div', 'mh-item', `<span class="mh-emo">${R.thing.e}</span>`);
      if (R.thing.away === 'fly') it.classList.add('mh-flyer');
      return it;
    }
    function popOut(e, fast) {
      if (e.item || e.gone) return;
      const it = makeItem(e);
      e.slot.appendChild(it); e.item = it;
      const h = hatPoint(), s = centerOf(e.slot);
      const dx = h.x - s.x, dy = h.y - s.y;
      it.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 170}px) scale(1.15)`, opacity: 1, offset: 0.5 },
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
      ], { duration: fast ? 420 : 600, easing: 'cubic-bezier(.35,.5,.4,1)' });
      hatHop(); puff(h, fast ? 3 : 5); snd.bloop();
      ctx.setTimeout(() => {
        if (e.item !== it) return;
        e.slot.classList.add('mh-on', 'mh-on-' + e.group);
        if (e.group === 'b') sparkles(s, 6, 60);
        if (it.isConnected) it.querySelector('.mh-emo').animate([{ transform: 'scale(1.3,.75)' }, { transform: 'scale(.9,1.1)' }, { transform: 'scale(1)' }], { duration: 260 });
      }, fast ? 420 : 600);
    }
    function intoHat(e, dur = 480) {
      const it = e.item;
      if (!it) return;
      e.item = null;
      e.slot.classList.remove('mh-on', 'mh-on-a', 'mh-on-b');
      const h = hatPoint(), s = centerOf(e.slot);
      const dx = h.x - s.x, dy = h.y - s.y;
      it.classList.remove('mh-dance');
      it.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 150}px) scale(1.05)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 },
      ], { duration: dur, easing: 'ease-in', fill: 'forwards' });
      ctx.setTimeout(() => { it.remove(); hatHop(); }, dur);
    }
    function ghost(e) {
      e.slot.classList.add('mh-gone');
      e.slot.appendChild(C.el('span', 'mh-ghost', R.thing.e));
    }
    /** One thing leaves (taking away), in the style that suits it. */
    function goAway(e, fast) {
      const it = e.item;
      if (!it) return;
      e.gone = true;
      const how = R.thing.away;
      if (how === 'hat') {
        snd.intoHat(); intoHat(e, fast ? 380 : 520);
        ghost(e);
        return;
      }
      e.item = null;
      e.slot.classList.remove('mh-on', 'mh-on-a', 'mh-on-b');
      const dur = fast ? 600 : 900;
      let frames;
      if (how === 'float') {
        snd.floatAway();
        frames = [
          { transform: 'translate(0,0)', opacity: 1 },
          { transform: 'translate(18px,-160px) rotate(6deg)', opacity: 1, offset: 0.35 },
          { transform: 'translate(-14px,-340px) rotate(-6deg)', opacity: 0.9, offset: 0.7 },
          { transform: 'translate(10px,-560px)', opacity: 0 },
        ];
      } else if (how === 'fly') {
        snd.flap();
        frames = [
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: 'translate(60px,-120px) rotate(-12deg)', opacity: 1, offset: 0.35 },
          { transform: 'translate(220px,-300px) rotate(8deg) scale(.8)', opacity: 0.9, offset: 0.7 },
          { transform: 'translate(420px,-520px) scale(.5)', opacity: 0 },
        ];
      } else { // puff
        snd.poof(); C.sfx.sparkle();
        puff(centerOf(e.slot), 7, 1.1);
        sparkles(centerOf(e.slot), 8, 70);
        frames = [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0.6, offset: 0.3 }, { transform: 'scale(0)', opacity: 0 }];
      }
      it.animate(frames, { duration: how === 'puff' ? 380 : dur, easing: 'ease-in', fill: 'forwards' });
      ctx.setTimeout(() => it.remove(), dur + 50);
      ghost(e);
    }
    function bounce(e) {
      if (!e.item) return;
      e.item.querySelector('.mh-emo').animate([
        { transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-26px) scale(1.3)' }, { transform: 'translateY(0) scale(.92,1.06)' }, { transform: 'translateY(0) scale(1)' },
      ], { duration: 420, easing: 'ease-out' });
    }
    function badge(e, n) {
      if (!e.item) return;
      const old = e.item.querySelector('.mh-badge');
      if (old) old.remove();
      e.item.appendChild(C.el('span', 'mh-badge', String(n)));
    }
    function clearBadges() {
      frame.querySelectorAll('.mh-badge').forEach((b) => { b.classList.add('mh-fade'); ctx.setTimeout(() => b.remove(), 400); });
    }
    function clothDown() { cloth.classList.add('mh-down'); snd.magic(); }
    function clothUp() { cloth.classList.remove('mh-down'); C.sfx.whoosh(); }

    /* ---------------- making the hidden things visible again ---------------- */
    async function reveal() {
      if (R.view === 'shown') return;
      mood('wow');
      frame.classList.remove('mh-hidden');
      if (R.view === 'cloth') {
        clothUp();
        await ctx.wait(550);
      } else if (R.type === 'sub' && R.view === 'none') {
        hatMode('tip');
        const list = R.plan;
        for (let i = 0; i < list.length; i++) { popOut(list[i], true); C.sfx.note(i + 1, { vol: 0.15 }); await ctx.wait(230); }
        hatMode('');
        await ctx.wait(450);
        const leaving = R.plan.filter((e) => e.leaves && !e.gone).reverse();
        for (const e of leaving) { goAway(e, true); await ctx.wait(330); }
        await ctx.wait(400);
      } else {
        hatMode('tip');
        let n = 0;
        for (const e of R.plan) {
          if (!e.item && !e.gone) { popOut(e, true); C.sfx.note(++n, { vol: 0.15 }); await ctx.wait(230); }
        }
        hatMode('');
        await ctx.wait(450);
      }
      R.view = 'shown';
      frame.classList.remove('mh-hidden');
      mood('happy');
    }
    function visibleThings() { return R.plan.filter((e) => e.item && !e.gone); }

    /** Pip counts the things with him: wand points, each one bounces, note + spoken number. */
    async function countTogether() {
      await reveal();
      const list = visibleThings();
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        C.pipAnim(pipEl, 'mh-tap', 650);
        trail(centerOf(e.slot));
        await ctx.wait(260);
        bounce(e); badge(e, i + 1); C.sfx.note(i + 1);
        await sayN(i + 1, 560);
      }
      await ctx.wait(300);
    }

    /* ---------------- answering ---------------- */
    let busy = false;
    function makeOptions(ans) {
      const ok = (v) => v >= 1 && v <= 10;
      const near = C.shuffle([ans - 1, ans + 1]).filter(ok);
      const far = C.shuffle([ans - 2, ans + 2, ans + 3, ans - 3]).filter(ok);
      const picks = [near[0]].concat(C.shuffle(near.slice(1).concat(far.slice(0, 1))).concat(far.slice(1))).slice(0, 2);
      return C.shuffle([ans].concat(picks));
    }
    function setPeekable(on) {
      R.peekable = on;
      peekBtn.hidden = !on;
    }
    async function doPeek() {
      if (!R || busy) return;
      if (!R.peekable) { // already showing: a friendly wiggle
        visibleThings().forEach((e, i) => ctx.setTimeout(() => bounce(e), i * 60));
        return;
      }
      busy = true; cardsRow.classList.add('mh-busy');
      R.peeked = true;
      setPeekable(false);
      C.sfx.sparkle();
      wandTap();
      await ctx.wait(300);
      await reveal();
      busy = false; cardsRow.classList.remove('mh-busy');
    }
    peekBtn.addEventListener('click', (ev) => { ev.preventDefault(); doPeek(); });

    /** Wait for an answer: a card (click / arrows+Enter / number key) or any number key. Resolves { n, card }. */
    function getAnswer(cards, vals, dead) {
      return new Promise((resolve) => {
        const idx = vals.map((v, i) => i).filter((i) => !dead.has(i));
        const btns = idx.map((i) => cards[i]), bvals = idx.map((i) => vals[i]);
        let external = null, finished = false;
        const finish = (n, card) => { if (finished) return; finished = true; off(); resolve({ n, card }); };
        ctx.choose({ buttons: btns, values: bvals, start: Math.min(1, btns.length - 1) })
          .then((i) => finish(external != null ? external : bvals[i], external != null ? null : btns[i]));
        const hiddenRound = R.stage > 1;
        const off = ctx.onKey((e) => {
          if (e.key === 'Escape') return false;
          if (busy) return true;
          if (C.isGo(e) && e.key !== 'Enter' && hiddenRound) { doPeek(); return true; }
          const n = C.keyNumber(e);
          if (n != null && !bvals.includes(n)) { external = n; btns[0].click(); return true; }
          return false;
        });
        // A gentle reminder if he's been quiet for a while (never a time limit).
        const askedAt = R.askedAt = Date.now();
        ctx.setTimeout(() => {
          if (finished || busy || R.askedAt !== askedAt) return;
          if (R.peekable) ctx.say('Need help? Press the eyes to peek!');
          else ctx.say(R.question);
        }, 16000);
      });
    }

    async function answerPhase() {
      const vals = makeOptions(R.answer);
      cardsRow.innerHTML = '';
      const cards = vals.map((v, i) => {
        const b = C.el('button', 'answer-btn mh-card', String(v));
        b.style.animationDelay = (i * 0.08) + 's';
        cardsRow.appendChild(b);
        return b;
      });
      const dead = new Set();
      while (true) {
        const { n, card } = await getAnswer(cards, vals, dead);
        setPeekable(false);
        if (n === R.answer) { await celebrate(card); return; }
        // ---- wrong ----
        R.misses++;
        if (card) { card.classList.add('wrong', 'mh-dead'); dead.add(cards.indexOf(card)); }
        showWrongInEq(n);
        C.pipAnim(pipEl, 'pip-shake', 600);
        const hint = R.type === 'sub' ? "Let's count the ones that are left!" : "Let's count them together!";
        if (R.misses >= 2) {
          await ctx.oops({ text: "Good try! Here's the magic answer." });
          await reveal();
          const right = cards[vals.indexOf(R.answer)];
          right.classList.add('right');
          await flyNumber(right, R.answer);
          showEqAnswer();
          await countTogether();
          const line = R.type === 'count' ? `${Cap(word(R.answer))} ${nameOf(R.thing, R.answer)}!` : `${Cap(R.p.spokenTake)} is ${word(R.answer)}!`;
          await ctx.say(line);
          clearBadges();
          await ctx.say("Let's do another one!");
          return;
        }
        await ctx.oops({ text: hint });
        await countTogether();
        await ctx.prompt(R.banner, { spoken: 'Your turn! How many?', repeat: () => C.say(R.question) });
        clearBadges();
      }
    }

    async function celebrate(card) {
      if (card) {
        card.classList.add('right');
        [...cardsRow.children].forEach((c) => { if (c !== card) c.classList.add('mh-fadeout'); });
      }
      await flyNumber(card, R.answer);
      showEqAnswer();
      const inHead = R.stage > 1 && !R.peeked && R.misses === 0;
      if (R.view !== 'shown') { // ta-da: the things come back out
        hatMode('shake');
        C.sfx.drumroll(0.8);
        await ctx.wait(850);
        hatMode('');
        C.sfx.sparkle();
        puff(hatPoint(), 9, 1.4);
        await reveal();
      }
      mood('wow');
      pipEl.classList.add('pip-dance');
      visibleThings().forEach((e, i) => { e.item.style.setProperty('--d', (i * 0.07) + 's'); e.item.classList.add('mh-dance'); });
      let praise;
      if (R.type === 'count') praise = `${Cap(word(R.answer))} ${nameOf(R.thing, R.answer)}!`;
      else praise = `${Cap(R.p.spokenTake)} is ${word(R.answer)}!`;
      if (inHead) praise += ' You did it in your head!';
      else if (R.misses === 0 && Math.random() < 0.4) praise += ' ' + C.pick(['Magic!', 'Ta-da!', 'Amazing!', 'Wow!']);
      await ctx.correct({ at: eqBox.querySelector('.eq-ans') || eqBox, praise });
      pipEl.classList.remove('pip-dance');
      mood('happy');
    }

    /* ---------------- the three kinds of round ---------------- */
    async function introMagicSum() {
      const t = R.thing;
      hatMode('suspense');
      setEq(3);
      C.sfx.drumroll(1);
      mood('wow');
      await ctx.prompt("Pip's magic sum!", { spoken: C.pick(["Pip's magic sum!", 'A magic sum!', 'Hocus pocus! A magic sum!']) });
      mood('happy');
      R.view = 'none';
      frame.classList.add('mh-hidden');
      R.question = R.type === 'add'
        ? `${Cap(R.p.spokenTake)}. How many ${t.many} will pop out?`
        : `${Cap(R.p.spokenTake)}. How many ${t.many} are left?`;
    }

    async function introAdd() {
      const { a, b } = R.p, t = R.thing;
      if (R.stage === 3) return introMagicSum();
      const A = R.plan.filter((e) => e.group === 'a'), B = R.plan.filter((e) => e.group === 'b');
      wandTap();
      await ctx.wait(420);
      mood('wow');
      for (let i = 0; i < a; i++) { popOut(A[i]); C.sfx.note(i + 1, { vol: 0.15 }); await sayN(i + 1, 480); }
      mood('happy');
      setEq(1);
      await ctx.prompt(`${a} ${nameOf(t, a)}!`, { spoken: `${Cap(word(a))} ${nameOf(t, a)}!` });
      ctx.prompt(`… and ${b} more!`, { speak: false });
      await ctx.say(`${C.pick(['Abracadabra', 'Alakazam', 'Hocus pocus'])}… ${word(b)} more!`);
      wandTap();
      await ctx.wait(380);
      for (let j = 0; j < b; j++) { popOut(B[j]); C.sfx.note(a + j + 1, { vol: 0.15 }); await ctx.wait(560); }
      setEq(2);
      await ctx.wait(350);
      setEq(3);
      if (R.stage === 2) {
        await ctx.prompt('Into the hat!', { spoken: 'Into the hat they go!' });
        hatMode('tip');
        for (const e of R.plan.slice().reverse()) { intoHat(e, 440); snd.intoHat(); await ctx.wait(170); }
        await ctx.wait(450);
        hatMode('suspense');
        R.view = 'hat';
        frame.classList.add('mh-hidden');
      }
      R.question = `${Cap(R.p.spokenTake)}. How many ${t.many} ${R.view === 'hat' ? 'in the hat' : 'now'}?`;
    }

    async function introSub() {
      const { a, b } = R.p, t = R.thing;
      if (R.stage === 3) return introMagicSum();
      wandTap();
      await ctx.wait(420);
      mood('wow');
      for (let i = 0; i < a; i++) { popOut(R.plan[i]); C.sfx.note(i + 1, { vol: 0.15 }); await sayN(i + 1, 480); }
      mood('happy');
      setEq(1);
      await ctx.prompt(`${a} ${nameOf(t, a)}!`, { spoken: `${Cap(word(a))} ${nameOf(t, a)}!` });
      const phrase = AWAY[t.away][b === 1 ? 0 : 1];
      await ctx.prompt(`${b} ${nameOf(t, b)} ${phrase}!`, { spoken: `${Cap(word(b))} ${nameOf(t, b)} ${phrase}!` });
      const leaving = R.plan.filter((e) => e.leaves).reverse();
      for (let j = 0; j < leaving.length; j++) {
        C.pipAnim(pipEl, 'mh-tap', 650);
        trail(centerOf(leaving[j].slot));
        await ctx.wait(250);
        goAway(leaving[j]);
        await sayN(j + 1, 700);
      }
      setEq(2);
      await ctx.wait(350);
      setEq(3);
      if (R.stage === 2) {
        ctx.prompt('Magic cloth!', { speak: false });
        wandTap(centerOf(frame));
        await ctx.wait(250);
        clothDown();
        await ctx.say(C.pick(['Magic cloth!', 'Abracadabra… cover them up!']));
        R.view = 'cloth';
      }
      R.question = `${Cap(R.p.spokenTake)}. How many ${t.many} are left?`;
    }

    async function introCount() {
      const t = R.thing;
      wandTap();
      await ctx.wait(420);
      mood('wow');
      for (let i = 0; i < R.plan.length; i++) { popOut(R.plan[i], R.plan.length > 6); C.sfx.note(i + 1, { vol: 0.15 }); await ctx.wait(R.plan.length > 6 ? 330 : 420); }
      await ctx.wait(300);
      mood('happy');
      setEq(3);
      R.question = `How many ${t.many}?`;
    }

    /* ---------------- round setup + main loop ---------------- */
    let lastThing = null, lastP = null, hiddenHints = 0;
    const hist = [];
    function pickType() {
      const ops = C.mathOps();
      if (!ops.length) return 'count';
      const types = ['count'].concat(ops.map((o) => (o === '+' ? 'add' : 'sub')));
      let t = Math.random() < 1 / 3 ? 'count' : C.pick(types.filter((x) => x !== 'count'));
      const n = hist.length;
      if (n >= 2 && hist[n - 1] === t && hist[n - 2] === t) t = C.pick(types.filter((x) => x !== t));
      return t;
    }
    function pickStage(type) {
      if (type === 'count') return 1;
      const tot = ctx.skill.total;
      if (tot < 8) return 1;
      if (tot < 18) return 2;
      return Math.random() < 0.6 ? 3 : 2;
    }
    function newRound() {
      const type = pickType();
      hist.push(type);
      const max = ctx.skill.max;
      const thing = C.pick(THINGS.filter((t) => t !== lastThing));
      lastThing = thing;
      const r = { type, thing, p: null, answer: 0, stage: pickStage(type), plan: [], view: 'shown', peekable: false, peeked: false, misses: 0 };
      R = r;
      if (type === 'count') {
        r.answer = C.rand(Math.max(3, max - 3), max);
        const scatter = ctx.skill.total >= 6 && Math.random() < 0.6;
        const slots = buildFrame(scatter ? r.answer : 0);
        for (let i = 0; i < r.answer; i++) r.plan.push({ slot: slots[i], group: 'a' });
      } else {
        // Keep the numbers near the current level: + answers and − starting numbers in the top half of 1..max.
        const big = Math.max(2, Math.ceil(max / 2));
        for (let k = 0; k < 12; k++) {
          r.p = C.makeSum({ max, op: type === 'add' ? '+' : '-', avoid: lastP, minAnswer: type === 'add' ? big : 1 });
          if (type === 'add' || r.p.a >= big) break;
        }
        lastP = r.p;
        r.answer = r.p.answer;
        const slots = buildFrame(0);
        const { a, b } = r.p;
        if (type === 'add') {
          const split = a <= 5 && b <= 5; // A on the top row, B on the bottom row
          for (let i = 0; i < a; i++) r.plan.push({ slot: slots[i], group: 'a' });
          for (let j = 0; j < b; j++) r.plan.push({ slot: slots[split ? 5 + j : a + j], group: 'b' });
        } else {
          for (let i = 0; i < a; i++) r.plan.push({ slot: slots[i], group: 'a', leaves: i >= a - b });
        }
      }
      r.banner = type === 'count' ? `How many ${thing.many}?` : `${r.p.text} = ?`;
      return r;
    }

    async function clearRound() {
      setPeekable(false);
      const left = R ? visibleThings() : [];
      if (left.length) C.sfx.whoosh();
      left.forEach((e, i) => ctx.setTimeout(() => intoHat(e, 420), i * 50));
      cardsRow.querySelectorAll('.answer-btn').forEach((c) => c.classList.add('mh-fadeout'));
      eqBox.classList.add('mh-eqout');
      cloth.classList.remove('mh-down');
      await ctx.wait(450 + left.length * 50);
      hatMode('');
      cardsRow.innerHTML = '';
    }

    async function playRound() {
      newRound();
      eqBox.innerHTML = eqHTML(false);
      eqBox.className = 'mh-eq mh-s0'; eqBox.dataset.step = 0;
      ctx.prompt('', { speak: false });
      if (R.type === 'add') await introAdd();
      else if (R.type === 'sub') await introSub();
      else await introCount();
      if (R.view !== 'shown') setPeekable(true);
      // Show the answer cards and ask.
      const asking = ctx.prompt(R.banner, { spoken: R.question, repeat: () => C.say(R.question) });
      const p = answerPhase();
      await asking;
      if (R.view !== 'shown' && hiddenHints < 2 && R.peekable) {
        hiddenHints++;
        await ctx.say('Need help? Press the eyes to peek!', { interrupt: false });
      }
      await p;
      await clearRound();
    }

    // Opening flourish.
    pipEl.classList.add('pip-wave');
    hat.classList.add('mh-ears-up');
    await ctx.prompt("Pip's Magic Show!", { spoken: C.pick(["Welcome to Pip's magic show!", "Ta-da! It's Pip's magic show!"]) });
    pipEl.classList.remove('pip-wave');
    hat.classList.remove('mh-ears-up');
    while (true) await playRound();
  }
})();
