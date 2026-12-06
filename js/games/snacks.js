/* Feed the Elephant — counting out a quantity, "make N" (missing part), taking away and quick sums.
 * A hungry circus elephant asks for N treats. Space / clicking the bag tosses one onto the plate
 * (counted out loud), Backspace / Left / clicking a treat takes one back, Enter / "Feed!" feeds.
 * The whole scene is laid out on a fixed 1400×760 design canvas and scaled to fit the stage.
 */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e';
  const BODY = '#b9c5e3', SHADE = '#97a6cf', EAR_IN = '#ffb3c7';
  const W = 1400, H = 760;
  const CAP = 10; // plate holds 10 (two rows of five)

  const PEANUT_PATH = 'M8 30 C8 11 30 5 42 16 Q50 22 58 16 C70 5 92 11 92 30 C92 49 70 55 58 44 Q50 38 42 44 C30 55 8 49 8 30Z';
  const PEANUT = `
<svg class="es-peanut" viewBox="0 0 100 60" aria-hidden="true">
  <path d="${PEANUT_PATH}" fill="#eab86b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M24 22 L28 26 M30 34 L34 38 M18 34 L21 37 M68 22 L72 26 M74 34 L78 38 M62 34 L65 37 M50 26 L50 34"
        stroke="#b9823c" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="26" cy="18" rx="9" ry="4" fill="#fff" opacity=".45" transform="rotate(-20 26 18)"/>
</svg>`;
  const PEANUT_GHOST = `
<svg class="es-peanut" viewBox="0 0 100 60" aria-hidden="true">
  <path d="${PEANUT_PATH}" fill="rgba(255,255,255,.35)" stroke="${INK}" stroke-width="4" stroke-dasharray="9 7" stroke-linejoin="round"/>
</svg>`;

  const FOODS = [
    { one: 'peanut', many: 'peanuts', html: PEANUT, ghost: PEANUT_GHOST, emoji: false },
    { one: 'apple', many: 'apples', html: '<span class="es-emo">🍎</span>', emoji: true },
    { one: 'banana', many: 'bananas', html: '<span class="es-emo">🍌</span>', emoji: true },
    { one: 'cupcake', many: 'cupcakes', html: '<span class="es-emo">🧁</span>', emoji: true },
  ];
  const foodName = (f, n) => (n === 1 ? f.one : f.many);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Trunk poses: M p0 C c1 c2 p1 C c3 c4 p2 (14 numbers, SVG coords) ---------- */
  const POSES = {
    idle: [230, 228, 228, 300, 222, 342, 250, 360, 276, 374, 306, 360, 302, 328],
    reach: [230, 228, 236, 330, 330, 450, 420, 474, 446, 481, 466, 479, 484, 466],
    up: [230, 228, 228, 160, 238, 112, 286, 72, 316, 48, 350, 40, 374, 58],
  };

  const ELEPHANT = `
<svg class="es-ele-svg" viewBox="0 0 460 500" aria-label="A hungry elephant">
 <g class="es-ele-all">
  <ellipse cx="230" cy="402" rx="152" ry="98" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
  <path d="M110 360 Q140 420 120 470" fill="none" stroke="${SHADE}" stroke-width="6" stroke-linecap="round"/>
  <path d="M350 360 Q320 420 340 470" fill="none" stroke="${SHADE}" stroke-width="6" stroke-linecap="round"/>
  <!-- hind feet -->
  <g>
   <ellipse cx="96" cy="478" rx="48" ry="22" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
   <ellipse cx="364" cy="478" rx="48" ry="22" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
   <g fill="#fff4e0" stroke="${INK}" stroke-width="3">
    <ellipse cx="66" cy="484" rx="8" ry="6"/><ellipse cx="84" cy="489" rx="8" ry="6"/><ellipse cx="102" cy="490" rx="8" ry="6"/>
    <ellipse cx="358" cy="490" rx="8" ry="6"/><ellipse cx="376" cy="489" rx="8" ry="6"/><ellipse cx="394" cy="484" rx="8" ry="6"/>
   </g>
  </g>
  <!-- front legs -->
  <rect x="150" y="372" width="68" height="124" rx="30" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
  <rect x="242" y="372" width="68" height="124" rx="30" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
  <g fill="#fff4e0" stroke="${INK}" stroke-width="3">
   <ellipse cx="164" cy="488" rx="8" ry="6"/><ellipse cx="184" cy="491" rx="8" ry="6"/><ellipse cx="204" cy="488" rx="8" ry="6"/>
   <ellipse cx="256" cy="488" rx="8" ry="6"/><ellipse cx="276" cy="491" rx="8" ry="6"/><ellipse cx="296" cy="488" rx="8" ry="6"/>
  </g>
  <!-- collar -->
  <path d="M120 292 Q230 372 340 292 L336 324 Q230 402 124 324Z" fill="#e63946" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <g fill="#ffc93c" stroke="${INK}" stroke-width="3">
   <circle cx="150" cy="342" r="9"/><circle cx="180" cy="356" r="9"/><circle cx="212" cy="364" r="9"/>
   <circle cx="248" cy="364" r="9"/><circle cx="280" cy="356" r="9"/><circle cx="310" cy="342" r="9"/>
  </g>
  <g class="es-head">
   <!-- ears -->
   <g class="es-ear-l">
    <ellipse cx="108" cy="198" rx="94" ry="110" transform="rotate(-12 108 198)" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="116" cy="204" rx="62" ry="78" transform="rotate(-12 116 204)" fill="${EAR_IN}"/>
   </g>
   <g class="es-ear-r">
    <ellipse cx="352" cy="198" rx="94" ry="110" transform="rotate(12 352 198)" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="344" cy="204" rx="62" ry="78" transform="rotate(12 344 204)" fill="${EAR_IN}"/>
   </g>
   <!-- plume -->
   <g class="es-plume" stroke="${INK}" stroke-width="4">
    <ellipse cx="200" cy="58" rx="15" ry="40" transform="rotate(-28 200 92)" fill="#8338ec"/>
    <ellipse cx="260" cy="58" rx="15" ry="40" transform="rotate(28 260 92)" fill="#2ec4b6"/>
    <ellipse cx="230" cy="44" rx="18" ry="48" fill="#ff6fae"/>
    <path d="M230 10 L230 80" stroke="#fff" stroke-width="3" opacity=".6"/>
   </g>
   <!-- head -->
   <ellipse class="es-head-shape" cx="230" cy="196" rx="112" ry="102" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
   <!-- headdress band + gem -->
   <path d="M140 140 Q230 62 320 140 Q230 108 140 140Z" fill="#ffc93c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   <circle cx="230" cy="104" r="15" fill="#e63946" stroke="${INK}" stroke-width="4"/>
   <circle cx="225" cy="99" r="4" fill="#fff" opacity=".8"/>
   <circle cx="180" cy="122" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
   <circle cx="280" cy="122" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
   <!-- cheeks -->
   <circle cx="158" cy="232" r="17" fill="#ff8fab" opacity=".55"/>
   <circle cx="302" cy="232" r="17" fill="#ff8fab" opacity=".55"/>
   <!-- eyes -->
   <g class="es-eyes">
    <ellipse cx="188" cy="182" rx="14" ry="19" fill="${INK}"/>
    <ellipse cx="272" cy="182" rx="14" ry="19" fill="${INK}"/>
    <circle cx="193" cy="175" r="5.5" fill="#fff"/><circle cx="277" cy="175" r="5.5" fill="#fff"/>
    <circle cx="184" cy="190" r="2.5" fill="#fff" opacity=".8"/><circle cx="268" cy="190" r="2.5" fill="#fff" opacity=".8"/>
   </g>
   <g class="es-eyes-happy" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round">
    <path d="M172 188 Q188 166 204 188"/><path d="M256 188 Q272 166 288 188"/>
   </g>
   <g class="es-brows" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round">
    <path d="M168 156 Q186 146 204 140"/><path d="M256 140 Q274 146 292 156"/>
   </g>
   <!-- mouth -->
   <path class="es-smile" d="M176 262 Q230 304 284 262" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
   <g class="es-mouth-open">
    <ellipse cx="230" cy="280" rx="36" ry="28" fill="#7a2140" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="230" cy="296" rx="20" ry="10" fill="#ff6b8b"/>
   </g>
   <!-- trunk -->
   <path class="es-trunk-o" fill="none" stroke="${INK}" stroke-width="54" stroke-linecap="round"/>
   <path class="es-trunk-f" fill="none" stroke="${BODY}" stroke-width="42" stroke-linecap="round"/>
   <path class="es-trunk-w" fill="none" stroke="${SHADE}" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 26 22 400"/>
   <circle cx="230" cy="228" r="28" fill="${BODY}"/>
   <circle class="es-trunk-tip" r="11" fill="${SHADE}"/>
  </g>
 </g>
</svg>`;

  const PEDESTAL = `
<svg viewBox="0 0 420 170" width="100%" height="100%" aria-hidden="true">
  <path d="M14 34 L14 136 Q210 176 406 136 L406 34Z" fill="#3a86ff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M14 70 Q210 104 406 70 L406 100 Q210 134 14 100Z" fill="#ffc93c" stroke="${INK}" stroke-width="4"/>
  <g fill="#fff" stroke="${INK}" stroke-width="3">
   <path d="M110 74 l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2Z" transform="translate(0 -6)"/>
   <path d="M210 82 l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2Z" transform="translate(0 -6)"/>
   <path d="M310 74 l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2Z" transform="translate(0 -6)"/>
  </g>
  <ellipse cx="210" cy="34" rx="196" ry="28" fill="#e63946" stroke="${INK}" stroke-width="6"/>
  <ellipse cx="210" cy="30" rx="160" ry="16" fill="#ff6b78" opacity=".6"/>
</svg>`;

  const PLATE = `
<svg viewBox="0 0 510 240" width="100%" height="100%" aria-hidden="true">
  <path d="M215 180 L205 214 L305 214 L295 180Z" fill="#e0a100" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="255" cy="218" rx="80" ry="16" fill="#ffc93c" stroke="${INK}" stroke-width="5"/>
  <ellipse cx="255" cy="116" rx="248" ry="90" fill="#e0a100" stroke="${INK}" stroke-width="6"/>
  <ellipse cx="255" cy="100" rx="248" ry="88" fill="#ffc93c" stroke="${INK}" stroke-width="6"/>
  <ellipse cx="255" cy="104" rx="206" ry="68" fill="#fff8ea" stroke="#e0a100" stroke-width="5"/>
  <ellipse cx="170" cy="70" rx="40" ry="10" fill="#fff" opacity=".7" transform="rotate(-8 170 70)"/>
</svg>`;

  const BAG = `
<svg viewBox="0 0 250 300" width="100%" height="100%" aria-hidden="true">
  <path d="M46 92 Q14 196 30 256 Q125 302 220 256 Q236 196 204 92Z" fill="#d9a066" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M60 110 Q38 190 48 246" fill="none" stroke="#b77a3d" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>
  <path d="M190 110 Q212 190 202 246" fill="none" stroke="#b77a3d" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>
  <path d="M70 268 Q125 284 180 268" fill="none" stroke="#b77a3d" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>
  <path d="M30 84 Q125 40 220 84 Q236 100 214 110 Q125 130 36 110 Q14 100 30 84Z" fill="#c98b4e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <ellipse cx="125" cy="86" rx="80" ry="20" fill="#6e3f1c"/>
</svg>`;

  const LID = `
<svg viewBox="0 0 460 300" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
  <path d="M14 250 Q14 34 230 34 Q446 34 446 250Z" fill="#dfe6f5" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M78 220 Q86 92 200 72" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".85"/>
  <path d="M370 230 Q370 150 330 108" fill="none" stroke="#aeb9d6" stroke-width="10" stroke-linecap="round"/>
  <rect x="2" y="240" width="456" height="34" rx="17" fill="#ffc93c" stroke="${INK}" stroke-width="6"/>
  <ellipse cx="230" cy="32" rx="34" ry="20" fill="#ff6fae" stroke="${INK}" stroke-width="6"/>
  <text x="230" y="190" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="120" fill="#8338ec" stroke="${INK}" stroke-width="5" paint-order="stroke">?</text>
</svg>`;

  const nw = (n) => C.numberWord(n);

  C.registerGame({
    id: 'snacks', title: 'Snack Sums', icon: '🥜', color: '#0f9d8a', math: true,
    intro: 'Give the elephant the right number of treats!',
    skill: { start: 5, min: 3, max: 10 },

    async start(ctx) {
      const stage = ctx.stage;
      stage.innerHTML = `
        <div class="es-root">
          <div class="es-scene">
            <div class="es-pedestal">${PEDESTAL}</div>
            <div class="es-ele">${ELEPHANT}</div>
            <div class="es-fx"></div>
            <div class="es-bubble"></div>
            <button class="es-feed"><span class="es-feed-label">🐘 Feed!</span><span class="es-key">Enter ⏎</span></button>
            <div class="es-cards answers-row"></div>
            <div class="es-plate">${PLATE}</div>
            <div class="es-ghosts"></div>
            <div class="es-items"></div>
            <div class="es-lid">${LID}</div>
            <div class="es-bag"><div class="es-bag-in">${BAG}<div class="es-pile"></div><div class="es-label"></div></div>
              <span class="es-key es-key-space">Space</span></div>
            <button class="es-back"><span class="es-back-icon">↩</span><span class="es-key">⬅ Back</span></button>
            <button class="es-peek"><span class="es-peek-icon">👀</span><span class="es-key">Space</span></button>
            <div class="es-pip">${C.pip({ size: 130, className: 'pip-bounce' })}</div>
          </div>
        </div>`;
      const $ = (s) => stage.querySelector(s);
      const root = $('.es-root'), scene = $('.es-scene');
      const ele = $('.es-ele'), svg = $('.es-ele-svg');
      const trunkO = $('.es-trunk-o'), trunkF = $('.es-trunk-f'), trunkW = $('.es-trunk-w'), trunkTip = $('.es-trunk-tip');
      const bubble = $('.es-bubble'), feedBtn = $('.es-feed'), plate = $('.es-plate');
      const ghostsEl = $('.es-ghosts'), itemsEl = $('.es-items'), fx = $('.es-fx');
      const bag = $('.es-bag'), bagIn = $('.es-bag-in'), pipBox = $('.es-pip');
      const headShape = $('.es-head-shape');
      const cardsEl = $('.es-cards'), lid = $('.es-lid'), backBtn = $('.es-back'), peekBtn = $('.es-peek');

      /* ---- fit the 1400×760 design canvas into the stage ---- */
      const fit = () => {
        const s = Math.min(root.clientWidth / W, root.clientHeight / H);
        scene.style.transform = `translate(-50%, -50%) scale(${s})`;
      };
      fit();
      if (window.ResizeObserver) {
        const ro = new ResizeObserver(fit); ro.observe(root); ctx.addCleanup(() => ro.disconnect());
      }

      /* ---- trunk animation (JS-interpolated so it works everywhere) ---- */
      let tFrom = POSES.idle.slice(), tTo = POSES.idle, tStart = 0, tDur = 1, tPose = 'idle';
      const cur = POSES.idle.slice();
      function setPose(name, ms = 450) {
        tFrom = cur.slice(); tTo = POSES[name]; tStart = performance.now(); tDur = ms; tPose = name;
      }
      const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
      ctx.loop((dt, t) => {
        const k = ease(Math.min(1, (t - tStart) / tDur));
        for (let i = 0; i < 14; i++) cur[i] = tFrom[i] + (tTo[i] - tFrom[i]) * k;
        const p = cur.slice();
        if (tPose === 'idle' && k >= 1) { // gentle sway
          const s = Math.sin(t / 700);
          p[8] += s * 6; p[10] += s * 10; p[11] -= s * 4; p[12] += s * 12; p[13] -= s * 6;
        }
        const d = `M${p[0]} ${p[1]} C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]} C${p[8]} ${p[9]} ${p[10]} ${p[11]} ${p[12]} ${p[13]}`;
        trunkO.setAttribute('d', d); trunkF.setAttribute('d', d); trunkW.setAttribute('d', d);
        trunkTip.setAttribute('cx', p[12]); trunkTip.setAttribute('cy', p[13]);
      });
      // trunk tip in scene coordinates (elephant svg sits at left 70, top 100, 1:1 scale)
      const tipScene = () => ({ x: 70 + cur[12], y: 100 + cur[13] });
      const MOUTH = { x: 70 + 230, y: 100 + 272 };

      const mood = (m) => {
        svg.classList.remove('es-happy', 'es-hopeful', 'es-munch');
        if (m) svg.classList.add('es-' + m);
      };
      const oneShot = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); ctx.setTimeout(() => el.classList.remove(cls), ms); };

      /* ---- plate slots: two rows of five ---- */
      const slotPos = (i) => ({ x: 775 + ((i % 5) - 2) * 92, y: 570 + Math.floor(i / 5) * 60 });
      const BAG_MOUTH = { x: 1135, y: 405 };
      const PIP_HAND = { x: 1300, y: 540 };

      function arcFrames(from, to, height, spin, endScale = 1, startScale = 0.75, rel = to) {
        const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - height };
        const frames = [];
        const N = 14;
        for (let i = 0; i <= N; i++) {
          const t = i / N, u = 1 - t;
          const x = u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x;
          const y = u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y;
          const sc = startScale + (endScale - startScale) * t;
          frames.push({ transform: `translate(${x - rel.x}px, ${y - rel.y}px) rotate(${spin * t}deg) scale(${sc})` });
        }
        return frames;
      }

      /* ---- round state ----
       * R.type: 'count' (v1: give me N), 'make' (a already there, make N), 'take' (a there, take back to N),
       *         'quick' (two kinds on the plate, how many altogether?)
       */
      let food = FOODS[0];
      let R = { type: 'count', target: 3, a: 0, b: 0, misses: 0, spoken: '' };
      let items = []; // { el, food, given, flight }
      let busy = true, roundDone = null, lastNag = 0, lastGivenNag = 0, answering = null;
      let lidOn = false, lidRevealed = false, lidOpen = false;
      const told = { space: false, enter: false, make: false, take: false, quick: false, lid: false };

      function placeItem(it, i) {
        const p = slotPos(i);
        it.el.style.left = (p.x - 45) + 'px';
        it.el.style.top = (p.y - 40) + 'px';
      }

      const clearExtra = () => items.forEach((it) => it.el.classList.remove('es-extra'));
      const clearBadges = () => items.forEach((it) => it.el.querySelectorAll('.es-badge').forEach((b) => b.remove()));
      const flights = () => Promise.all(items.map((it) => it.flight).filter(Boolean));

      /** Put one treat on the plate, flying from the bag (or from Pip). Counts it out loud on landing unless silent. */
      function spawnItem({ f = food, given = false, from = BAG_MOUTH, silent = false } = {}) {
        const el = C.el('div', 'es-item' + (given ? ' es-given' : ''),
          `<div class="es-item-in">${f.html}</div>` + (given ? '<span class="es-spark">✨</span>' : ''));
        const it = { el, food: f, given };
        items.push(it);
        const idx = items.length - 1;
        placeItem(it, idx);
        itemsEl.appendChild(el);
        el.addEventListener('click', (e) => { e.stopPropagation(); clickItem(it); });
        C.sfx.toss();
        const p = slotPos(idx);
        const anim = el.animate(arcFrames(from, p, from === BAG_MOUTH ? 150 : 210, C.pick([-360, 360])), { duration: 620, easing: 'ease-in-out' });
        it.flight = anim.finished.then(() => {
          it.flight = null;
          if (!ctx.alive || !el.isConnected) return;
          C.sfx.step();
          oneShot(el.firstElementChild, 'es-land', 400);
          oneShot(plate, 'es-bump', 300);
          if (given) C.sfx.sparkle();
          const n = items.indexOf(it) + 1;
          if (n > 0 && !silent) { C.sfx.note(n); ctx.say(cap(nw(n)) + '!'); }
        }, () => { it.flight = null; });
        return it;
      }

      function addOne() {
        if (busy) return;
        clearExtra();
        if (items.length >= CAP) { C.sfx.oops(); ctx.say('My plate is full!'); return; }
        oneShot(bagIn, 'es-bag-toss', 400);
        spawnItem();
      }

      function givenNudge() {
        items.forEach((o) => { if (o.given) oneShot(o.el, 'es-nope', 500); });
        C.sfx.boing();
        const now = performance.now();
        if (now - lastGivenNag < 2500) return;
        lastGivenNag = now;
        ctx.say('Pip gave me those! I want more!');
      }

      function clickItem(it) {
        if (busy) return;
        if (it.given) givenNudge(); else removeOne(it);
      }

      function removeOne(which, force) {
        if ((busy && !force) || !items.length) return;
        clearExtra();
        const it = which || [...items].reverse().find((o) => !o.given);
        if (!it) { givenNudge(); return; }
        const i = items.indexOf(it);
        if (i < 0) return;
        items.splice(i, 1);
        items.forEach((o, j) => placeItem(o, j));
        const from = slotPos(i);
        it.el.classList.add('es-leaving');
        it.el.getAnimations().forEach((a) => a.cancel());
        const anim = it.el.animate(arcFrames(from, BAG_MOUTH, 110, 0, 0.5, 1, from)
          .map((f, k, arr) => Object.assign(f, { opacity: k === arr.length - 1 ? 0 : 1 })),
        { duration: 480, easing: 'ease-in', fill: 'forwards' });
        anim.finished.then(() => it.el.remove(), () => it.el.remove());
        C.audio.tone(820, 0.2, { type: 'sine', vol: 0.18, slideTo: 330 });
        oneShot(bagIn, 'es-bag-toss', 400);
        if (force) return;
        const n = items.length;
        if (n > 0) ctx.say(cap(nw(n)) + '.');
        else ctx.say('None left.');
      }

      function nag() {
        const now = performance.now();
        if (R.type === 'take') { oneShot(backBtn, 'es-nudge', 1600); } else { oneShot(bag, 'es-nudge', 1600); }
        C.pipAnim(pipBox, 'pip-wave', 1800);
        if (now - lastNag < 2500) return;
        lastNag = now;
        if (R.type === 'take') ctx.say('Take some back first! Press the back arrow.');
        else if (R.type === 'make') ctx.say('Give me more! Press space!');
        else ctx.say(`Press space to give me ${food.many}!`);
      }

      function showGhosts() {
        ghostsEl.innerHTML = '';
        for (let i = 0; i < R.target; i++) {
          const p = slotPos(i);
          const g = C.el('div', 'es-ghost' + (food.emoji ? ' es-ghost-emo' : ''), food.ghost || food.html);
          g.style.left = (p.x - 45) + 'px'; g.style.top = (p.y - 40) + 'px';
          g.style.animationDelay = (i * 60) + 'ms';
          ghostsEl.appendChild(g);
        }
      }

      function spray() {
        const tip = tipScene();
        for (let i = 0; i < 22; i++) {
          const d = C.el('div', 'es-drop');
          d.style.left = tip.x + 'px'; d.style.top = tip.y + 'px';
          fx.appendChild(d);
          const ang = (-90 - 40 + Math.random() * 60) * Math.PI / 180;
          const sp = 160 + Math.random() * 140;
          const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp;
          const frames = [];
          for (let k = 0; k <= 10; k++) {
            const t = k / 10;
            frames.push({ transform: `translate(${dx * t}px, ${dy * t + 420 * t * t}px) scale(${1 - t * 0.4})`, opacity: t > 0.8 ? (1 - t) * 5 : 1 });
          }
          d.animate(frames, { duration: 1100 + Math.random() * 300, delay: i * 25, easing: 'linear', fill: 'both' })
            .finished.then(() => d.remove(), () => d.remove());
        }
        for (let i = 0; i < 6; i++) {
          const h = C.el('div', 'es-heart', C.pick(['💖', '💗', '💕', '⭐']));
          h.style.left = (130 + Math.random() * 300) + 'px'; h.style.top = (110 + Math.random() * 80) + 'px';
          h.style.animationDelay = (i * 120) + 'ms';
          fx.appendChild(h);
          ctx.setTimeout(() => h.remove(), 2200);
        }
      }

      /* ---- equation in the speech bubble ---- */
      function eqCard(parts) {
        const html = parts.map((p) => {
          if (p === '+') return '<span class="eq-op eq-plus">+</span>';
          if (p === '-') return '<span class="eq-op eq-minus">−</span>';
          if (p === '=') return '<span class="eq-op eq-eq">=</span>';
          if (p.ans) return `<span class="eq-ans${p.known ? ' eq-known' : ''}">${p.v != null ? p.v : '?'}</span>`;
          return `<span class="eq-num${p.cls ? ' ' + p.cls : ''}">${p.v}${p.icon ? `<span class="es-eq-icon">${p.icon}</span>` : ''}</span>`;
        }).join('');
        return `<div class="es-eq"><div class="equation">${html}</div></div>`;
      }
      function bubbleHTML(done) {
        const r = R;
        if (r.type === 'count') {
          return `<div class="es-num">${r.target}</div><div class="es-want"><span class="es-want-icon">${food.html}</span><span class="es-want-text">${foodName(food, r.target)}<br>please!</span></div>`;
        }
        if (r.type === 'make') return eqCard([{ v: r.a, cls: 'es-eq-given' }, '+', { ans: true, v: done ? r.b : null, known: done }, '=', { v: r.target }]);
        if (r.type === 'take') return eqCard([{ v: r.a }, '-', { ans: true, v: done ? r.b : null, known: done }, '=', { v: r.target }]);
        return eqCard([{ v: r.a, icon: r.f1.html }, '+', { v: r.b, icon: r.f2.html }, '=', { ans: true, v: done ? r.target : null, known: done }]);
      }
      function eqText(done) {
        const r = R, q = (v) => (done ? v : '?');
        if (r.type === 'make') return `${r.a} + ${q(r.b)} = ${r.target}`;
        if (r.type === 'take') return `${r.a} − ${q(r.b)} = ${r.target}`;
        if (r.type === 'quick') return `${r.a} + ${r.b} = ${q(r.target)}`;
        return `Give me ${r.target} ${foodName(food, r.target)}!`;
      }
      function praiseLine() {
        const r = R;
        if (r.type === 'make') return `${cap(nw(r.a))} and ${nw(r.b)} make ${nw(r.target)}!`;
        if (r.type === 'take') return `${cap(nw(r.a))} take away ${nw(r.b)} is ${nw(r.target)}!`;
        if (r.type === 'quick') return `${cap(nw(r.a))} and ${nw(r.b)} make ${nw(r.target)}! Yum!`;
        return `${cap(nw(r.target))} ${foodName(food, r.target)}! Yum!`;
      }

      /* ---- the elephant counts / eats ---- */
      async function elephantCount() {
        const n = items.length;
        const step = n > 6 ? 300 : 380;
        for (let i = 0; i < n; i++) {
          items[i].el.appendChild(C.el('div', 'es-badge', String(i + 1)));
          oneShot(items[i].el.firstElementChild, 'es-land', 400);
          C.sfx.note(i + 1);
          await ctx.wait(step);
        }
        await ctx.wait(350);
      }

      /** Count the plate together, out loud, one treat at a time. */
      async function countTogether() {
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          it.el.appendChild(C.el('div', 'es-badge es-badge-say', String(i + 1)));
          oneShot(it.el.firstElementChild, 'es-land', 400);
          C.sfx.note(i + 1);
          await Promise.all([ctx.say(cap(nw(i + 1)) + '!'), ctx.wait(520)]);
        }
        await ctx.wait(350);
      }

      async function eatAll() {
        const n = items.length;
        setPose('up', 450);
        mood('munch');
        clearBadges();
        items.forEach((it, i) => {
          const p = slotPos(i);
          it.el.animate(arcFrames(p, MOUTH, 90, 180, 0.25, 1, p)
            .map((f, k, arr) => Object.assign(f, { opacity: k >= arr.length - 2 ? 0 : 1 })),
          { duration: 560, delay: i * 70, easing: 'ease-in', fill: 'both' });
        });
        await ctx.wait(450);
        const chomps = Math.min(5, Math.max(3, Math.ceil(n / 2)));
        for (let k = 0; k < chomps; k++) {
          svg.classList.remove('es-munch'); C.sfx.chomp(); await ctx.wait(150);
          svg.classList.add('es-munch'); await ctx.wait(150);
        }
        items.forEach((it) => it.el.remove());
        items = [];
        ghostsEl.innerHTML = '';
        mood('happy');
        ele.classList.add('es-flap');
        C.sfx.trumpet();
        spray();
        C.pipAnim(pipBox, 'pip-jump');
        C.pipMood(pipBox, 'wow');
      }

      function afterParty() {
        ele.classList.remove('es-flap');
        C.pipMood(pipBox, 'happy');
        mood(null);
        setPose('idle', 500);
      }

      function showDone() {
        bubble.classList.add('es-yum');
        if (R.type === 'count') bubble.innerHTML = '<div class="es-yum-text">Yum! 😋</div>';
        else {
          bubble.innerHTML = bubbleHTML(true);
          ctx.prompt(eqText(true), { speak: false, spoken: praiseLine() });
        }
      }

      /** Right! Eat, celebrate, carrot. */
      async function success() {
        await eatAll();
        showDone();
        await ctx.wait(300);
        await Promise.all([ctx.correct({ at: headShape, praise: praiseLine() }), ctx.wait(2200)]);
        afterParty();
      }

      /** Second miss on the same problem: Pip helps fix the plate, we count it together, he eats. No carrot. */
      async function pipFix() {
        C.pipMood(pipBox, 'wow');
        C.pipAnim(pipBox, 'pip-jump');
        await ctx.say('Let me help!');
        clearExtra();
        while (items.length < R.target) { spawnItem({ from: PIP_HAND, silent: true }); await ctx.wait(330); }
        while (items.length > R.target) { removeOne(null, true); await ctx.wait(330); }
        await flights();
        await ctx.wait(400);
        C.pipMood(pipBox, 'happy');
        if (R.type !== 'count') {
          bubble.innerHTML = bubbleHTML(true);
          ctx.prompt(eqText(true), { speak: false, spoken: praiseLine() });
        }
        await countTogether();
        setPose('reach', 400);
        await ctx.wait(450);
        await eatAll();
        bubble.classList.add('es-yum');
        if (R.type === 'count') bubble.innerHTML = '<div class="es-yum-text">Yum! 😋</div>';
        await Promise.all([ctx.say(praiseLine()), ctx.wait(2000)]);
        afterParty();
        await ctx.wait(400);
      }

      async function wrongFeed(n) {
        R.misses++;
        setPose('idle', 500);
        await ctx.wait(300);
        mood('hopeful');
        oneShot(ele, 'es-tilt', 900);
        await ctx.oops({ text: C.pick(['Hmm! Let\'s count them together.', 'Oops! Let\'s count together.']) });
        await countTogether();
        clearBadges();
        if (R.misses >= 2) { await pipFix(); roundDone(); return; }
        showGhosts();
        const t = R.target, tw = nw(t);
        let text;
        if (n < t) text = R.type === 'take'
          ? `Oops, only ${nw(n)}. I want ${tw}. Give me some more!`
          : `That's ${nw(n)}. I want ${tw}! Give me more!`;
        else {
          text = `That's too many! I want ${tw}. Take ${n - t === 1 ? 'one' : 'some'} back.`;
          items.slice(t).forEach((it) => it.el.classList.add('es-extra'));
        }
        await Promise.all([ctx.say(text), ctx.wait(1200)]);
        mood(null);
        busy = false;
      }

      async function feed() {
        if (busy || R.type === 'quick') return;
        const n0 = items.length;
        if ((R.type === 'count' && !n0) || (R.type === 'make' && n0 <= R.a) || (R.type === 'take' && n0 === R.a)) { nag(); return; }
        busy = true;
        feedBtn.classList.add('es-pressed');
        await flights();
        await ctx.wait(150);
        feedBtn.classList.remove('es-pressed');
        C.sfx.whoosh();
        setPose('reach', 500);
        await ctx.wait(560);
        const n = items.length;
        if (n === R.target) {
          await elephantCount();
          await success();
          roundDone();
        } else {
          await wrongFeed(n);
        }
      }

      /* ---- the lid (cloche) for quick sums once he's good: treats hidden, peek with Space ---- */
      function closeLid() {
        lidOn = true; lidRevealed = false; lidOpen = false;
        lid.classList.remove('es-lid-open');
        lid.classList.add('es-lid-on');
        scene.classList.add('es-has-lid');
        C.sfx.whoosh();
        ctx.setTimeout(() => { C.sfx.step(); oneShot(plate, 'es-bump', 300); }, 380);
      }
      function openLid(perm) {
        if (!lidOn) return;
        if (perm) { lidRevealed = true; scene.classList.remove('es-has-lid'); }
        if (lidOpen) return;
        lidOpen = true;
        lid.classList.add('es-lid-open');
        C.sfx.sparkle();
      }
      function peek() {
        if (!lidOn || lidRevealed || lidOpen) return;
        openLid(false);
        oneShot(peekBtn, 'es-nudge', 900);
        ctx.setTimeout(() => {
          if (lidOn && !lidRevealed && lidOpen) { lidOpen = false; lid.classList.remove('es-lid-open'); C.sfx.whoosh(); }
        }, 2800);
      }
      function removeLid() {
        lidOn = lidRevealed = lidOpen = false;
        lid.classList.remove('es-lid-on', 'es-lid-open');
        scene.classList.remove('es-has-lid');
      }

      /* ---- input ---- */
      bag.addEventListener('click', () => addOne());
      backBtn.addEventListener('click', () => removeOne());
      feedBtn.addEventListener('click', () => feed());
      peekBtn.addEventListener('click', () => peek());
      lid.addEventListener('click', () => peek());
      bubble.addEventListener('click', () => { if ((!busy || answering) && R.spoken) ctx.say(R.spoken); });
      ele.addEventListener('click', () => {
        if (busy) return;
        C.sfx.trumpet(); oneShot(ele, 'es-flap', 900);
      });
      const isSpace = (e) => e.key === ' ' || e.code === 'Space';
      ctx.onKey((e) => {
        if (R.type === 'quick') {
          const n = C.keyNumber(e);
          if (answering && n != null) { answering.typed(n); return true; }
          if (answering && isSpace(e)) { peek(); return true; }
          return n != null || isSpace(e) || e.key === 'Enter' || e.key === 'Backspace';
        }
        if (isSpace(e) || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === '+') { addOne(); return true; }
        if (e.key === 'Backspace' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'Delete' || e.key === '-') { removeOne(); return true; }
        if (e.key === 'Enter') { feed(); return true; }
        if (C.keyNumber(e) != null) { if (!busy) nag(); return true; }
        return false;
      });

      /* ---- rounds ---- */
      function setFood(f) {
        food = f;
        const label = $('.es-label'), pile = $('.es-pile');
        label.innerHTML = f.html;
        pile.innerHTML = [0, 1, 2, 3, 4].map((i) => `<span class="es-pile-${i}">${f.html}</span>`).join('');
      }
      const randomFood = () => (Math.random() < 0.45 ? FOODS[0] : C.pick(FOODS.slice(1)));

      const history = [];
      let lastKey = '';
      function pickType() {
        const ops = C.mathOps();
        if (!ops.length) return 'count';
        const sums = ['make', 'make'];
        if (ops.includes('-')) sums.push('take', 'take');
        if (ctx.skill.total >= 10) sums.push('quick', 'quick');
        let t;
        for (let k = 0; k < 20; k++) {
          t = C.pick(sums);
          const h = history.length;
          if (!(h >= 2 && history[h - 1] === t && history[h - 2] === t)) break;
        }
        history.push(t);
        return t;
      }
      /** Pick numbers for a round, not repeating the last one exactly. */
      function numbers(type) {
        const max = Math.min(CAP, ctx.skill.max);
        let a = 0, target = 0, key;
        for (let k = 0; k < 20; k++) {
          if (type === 'count') { target = C.rand(Math.max(2, max - 5), max); a = 0; }
          else if (type === 'make') { target = C.rand(Math.max(3, max - 5), max); a = C.rand(1, target - (target >= 5 ? 2 : 1)); }
          else { a = C.rand(Math.max(3, max - 4), max); target = C.rand(Math.max(1, a - 5), a - 1); }
          key = type + a + ':' + target;
          if (key !== lastKey) break;
        }
        lastKey = key;
        return { a, target };
      }

      async function tossFromPip(count, f, given) {
        C.pipAnim(pipBox, 'pip-jump');
        for (let i = 0; i < count; i++) {
          spawnItem({ f, given, from: PIP_HAND, silent: true });
          await ctx.wait(count > 6 ? 200 : 260);
        }
        await flights();
      }

      function popBubble() {
        bubble.classList.remove('es-yum');
        bubble.innerHTML = bubbleHTML(false);
        oneShot(bubble, 'es-pop', 600);
        oneShot(ele, 'es-flap', 900);
        C.sfx.boing();
      }

      async function tellEnter() {
        if (told.enter) return;
        told.enter = true;
        oneShot(feedBtn, 'es-nudge', 1600);
        await ctx.say('Then press enter to feed me!');
      }

      async function feedRound(type) {
        const { a, target } = numbers(type);
        R = { type, a, target, b: Math.abs(target - a), misses: 0, spoken: '' };
        setFood(randomFood());
        const fn = (n) => foodName(food, n);
        popBubble();
        if (type === 'count') {
          R.spoken = `Give me ${nw(target)} ${fn(target)}!`;
          await ctx.prompt(eqText(false), { spoken: R.spoken });
          if (!told.space) {
            told.space = true;
            oneShot(bag, 'es-nudge', 1600);
            await ctx.say('Press space to toss them on my plate.');
            await tellEnter();
          }
        } else if (type === 'make') {
          ctx.prompt(eqText(false), { speak: false });
          await tossFromPip(a, food, true);
          R.spoken = `I have ${nw(a)}. I want ${nw(target)}! Give me more!`;
          await ctx.prompt(eqText(false), { spoken: R.spoken });
          if (!told.make) {
            told.make = true;
            oneShot(bag, 'es-nudge', 1600);
            await ctx.say(`Pip gave me ${nw(a)}. Press space to give me more!`);
            await tellEnter();
          }
        } else {
          ctx.prompt(eqText(false), { speak: false });
          await tossFromPip(a, food, false);
          mood('hopeful');
          oneShot(ele, 'es-tilt', 900);
          R.spoken = `That's too many! I only want ${nw(target)}. Take some back!`;
          await ctx.prompt(eqText(false), { spoken: R.spoken });
          mood(null);
          if (!told.take) {
            told.take = true;
            oneShot(backBtn, 'es-nudge', 1600);
            await ctx.say('Press the back arrow to take some back.');
            await tellEnter();
          }
        }
        const done = new Promise((r) => (roundDone = r));
        busy = false;
        await done;
      }

      let lastQuick = null;
      async function quickRound() {
        const qmax = Math.min(CAP, ctx.skill.max);
        const p = C.makeSum({ max: qmax, op: '+', avoid: lastQuick, minAnswer: Math.max(3, qmax - 4) });
        lastQuick = p;
        const f1 = randomFood(), f2 = C.pick(FOODS.filter((x) => x !== f1));
        R = { type: 'quick', a: p.a, b: p.b, target: p.answer, misses: 0, f1, f2, spoken: '' };
        setFood(f1);
        popBubble();
        ctx.prompt(eqText(false), { speak: false });
        await tossFromPip(p.a, f1, false);
        await ctx.wait(250);
        await tossFromPip(p.b, f2, false);
        const withLid = ctx.skill.total >= 20 && ctx.skill.max >= 6 && Math.random() < 0.7;
        if (withLid) { await ctx.wait(500); closeLid(); await ctx.wait(700); }
        R.spoken = `${cap(nw(p.a))} ${foodName(f1, p.a)} and ${nw(p.b)} ${foodName(f2, p.b)}. How many treats?`;
        await ctx.prompt(eqText(false), { spoken: R.spoken });
        if (!told.quick) { told.quick = true; await ctx.say('Press a number, or pick a card!'); }
        if (withLid && !told.lid) { told.lid = true; oneShot(peekBtn, 'es-nudge', 1600); await ctx.say('Press space to peek!'); }

        // three answer cards: the answer and two neighbours (±1 / ±2), all 1..10
        const pool = [-2, -1, 1, 2].map((d) => p.answer + d).filter((v) => v >= 1 && v <= 10);
        const vals = C.shuffle([p.answer, ...C.shuffle(pool).slice(0, 2)]);
        cardsEl.innerHTML = '';
        const btns = vals.map((v) => { const b = C.el('button', 'answer-btn es-card', String(v)); cardsEl.appendChild(b); return b; });
        cardsEl.classList.add('es-show');
        const ans = () => bubble.querySelector('.eq-ans');

        while (true) {
          let typed = null;
          answering = { typed: (n) => { typed = n; btns[0].click(); } };
          const pr = ctx.choose({ buttons: btns, values: vals });
          const unPeek = lidOn && !lidRevealed ? ctx.onKey((e) => (isSpace(e) ? (peek(), true) : false)) : null;
          const i = await pr;
          if (unPeek) unPeek();
          answering = null;
          const v = typed != null ? typed : vals[i];
          const card = btns[vals.indexOf(v)];
          const a = ans();
          if (a) { a.textContent = String(v); a.classList.toggle('eq-known', v === p.answer); }

          if (v === p.answer) {
            if (card) card.classList.add('right');
            openLid(true);
            C.sfx.pop();
            await ctx.wait(500);
            cardsEl.classList.remove('es-show');
            C.sfx.whoosh();
            setPose('reach', 500);
            await ctx.wait(560);
            await elephantCount();
            await success();
            break;
          }

          R.misses++;
          if (card) card.classList.add('wrong');
          if (a) { a.classList.add('es-wrong'); oneShot(a, 'es-shake', 500); }
          mood('hopeful');
          oneShot(ele, 'es-tilt', 900);
          await ctx.oops({ text: R.misses >= 2 ? 'Let\'s count them together.' : 'Hmm, not quite! Let\'s count them.' });
          openLid(true);
          await ctx.wait(400);
          if (R.misses >= 2) {
            btns.forEach((b, j) => b.classList.toggle('right', vals[j] === p.answer));
            bubble.innerHTML = bubbleHTML(true);
            ctx.prompt(eqText(true), { speak: false, spoken: praiseLine() });
            await countTogether();
            cardsEl.classList.remove('es-show');
            setPose('reach', 400);
            await ctx.wait(450);
            await eatAll();
            await Promise.all([ctx.say(praiseLine()), ctx.wait(2000)]);
            afterParty();
            await ctx.wait(400);
            break;
          }
          await countTogether();
          clearBadges();
          if (a) { a.textContent = '?'; a.classList.remove('eq-known', 'es-wrong'); }
          mood(null);
          await ctx.say('How many treats?');
        }
        cardsEl.classList.remove('es-show');
        cardsEl.innerHTML = '';
      }

      while (true) {
        busy = true;
        answering = null;
        removeLid();
        ghostsEl.innerHTML = '';
        itemsEl.innerHTML = '';
        items = [];
        cardsEl.innerHTML = '';
        cardsEl.classList.remove('es-show');
        mood(null);
        const type = pickType();
        scene.classList.remove('es-mode-count', 'es-mode-make', 'es-mode-take', 'es-mode-quick');
        scene.classList.add('es-mode-' + type);
        if (type === 'quick') await quickRound();
        else await feedRound(type);
      }
    },
  });
})();
