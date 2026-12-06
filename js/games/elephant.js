/* Feed the Elephant — counting out a quantity.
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
<svg class="fe-peanut" viewBox="0 0 100 60" aria-hidden="true">
  <path d="${PEANUT_PATH}" fill="#eab86b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M24 22 L28 26 M30 34 L34 38 M18 34 L21 37 M68 22 L72 26 M74 34 L78 38 M62 34 L65 37 M50 26 L50 34"
        stroke="#b9823c" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="26" cy="18" rx="9" ry="4" fill="#fff" opacity=".45" transform="rotate(-20 26 18)"/>
</svg>`;
  const PEANUT_GHOST = `
<svg class="fe-peanut" viewBox="0 0 100 60" aria-hidden="true">
  <path d="${PEANUT_PATH}" fill="rgba(255,255,255,.35)" stroke="${INK}" stroke-width="4" stroke-dasharray="9 7" stroke-linejoin="round"/>
</svg>`;

  const FOODS = [
    { one: 'peanut', many: 'peanuts', html: PEANUT, ghost: PEANUT_GHOST, emoji: false },
    { one: 'apple', many: 'apples', html: '<span class="fe-emo">🍎</span>', emoji: true },
    { one: 'banana', many: 'bananas', html: '<span class="fe-emo">🍌</span>', emoji: true },
    { one: 'cupcake', many: 'cupcakes', html: '<span class="fe-emo">🧁</span>', emoji: true },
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
<svg class="fe-ele-svg" viewBox="0 0 460 500" aria-label="A hungry elephant">
 <g class="fe-ele-all">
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
  <g class="fe-head">
   <!-- ears -->
   <g class="fe-ear-l">
    <ellipse cx="108" cy="198" rx="94" ry="110" transform="rotate(-12 108 198)" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="116" cy="204" rx="62" ry="78" transform="rotate(-12 116 204)" fill="${EAR_IN}"/>
   </g>
   <g class="fe-ear-r">
    <ellipse cx="352" cy="198" rx="94" ry="110" transform="rotate(12 352 198)" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="344" cy="204" rx="62" ry="78" transform="rotate(12 344 204)" fill="${EAR_IN}"/>
   </g>
   <!-- plume -->
   <g class="fe-plume" stroke="${INK}" stroke-width="4">
    <ellipse cx="200" cy="58" rx="15" ry="40" transform="rotate(-28 200 92)" fill="#8338ec"/>
    <ellipse cx="260" cy="58" rx="15" ry="40" transform="rotate(28 260 92)" fill="#2ec4b6"/>
    <ellipse cx="230" cy="44" rx="18" ry="48" fill="#ff6fae"/>
    <path d="M230 10 L230 80" stroke="#fff" stroke-width="3" opacity=".6"/>
   </g>
   <!-- head -->
   <ellipse class="fe-head-shape" cx="230" cy="196" rx="112" ry="102" fill="${BODY}" stroke="${INK}" stroke-width="6"/>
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
   <g class="fe-eyes">
    <ellipse cx="188" cy="182" rx="14" ry="19" fill="${INK}"/>
    <ellipse cx="272" cy="182" rx="14" ry="19" fill="${INK}"/>
    <circle cx="193" cy="175" r="5.5" fill="#fff"/><circle cx="277" cy="175" r="5.5" fill="#fff"/>
    <circle cx="184" cy="190" r="2.5" fill="#fff" opacity=".8"/><circle cx="268" cy="190" r="2.5" fill="#fff" opacity=".8"/>
   </g>
   <g class="fe-eyes-happy" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round">
    <path d="M172 188 Q188 166 204 188"/><path d="M256 188 Q272 166 288 188"/>
   </g>
   <g class="fe-brows" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round">
    <path d="M168 156 Q186 146 204 140"/><path d="M256 140 Q274 146 292 156"/>
   </g>
   <!-- mouth -->
   <path class="fe-smile" d="M176 262 Q230 304 284 262" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
   <g class="fe-mouth-open">
    <ellipse cx="230" cy="280" rx="36" ry="28" fill="#7a2140" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="230" cy="296" rx="20" ry="10" fill="#ff6b8b"/>
   </g>
   <!-- trunk -->
   <path class="fe-trunk-o" fill="none" stroke="${INK}" stroke-width="54" stroke-linecap="round"/>
   <path class="fe-trunk-f" fill="none" stroke="${BODY}" stroke-width="42" stroke-linecap="round"/>
   <path class="fe-trunk-w" fill="none" stroke="${SHADE}" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 26 22 400"/>
   <circle cx="230" cy="228" r="28" fill="${BODY}"/>
   <circle class="fe-trunk-tip" r="11" fill="${SHADE}"/>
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

  C.registerGame({
    id: 'elephant', title: 'Feed Elephant', icon: '🐘', color: '#2ec4b6',
    intro: 'Give the elephant the right number of treats!',
    skill: { start: 3, min: 2, max: 10 },

    async start(ctx) {
      const stage = ctx.stage;
      stage.innerHTML = `
        <div class="fe-root">
          <div class="fe-scene">
            <div class="fe-pedestal">${PEDESTAL}</div>
            <div class="fe-ele">${ELEPHANT}</div>
            <div class="fe-fx"></div>
            <div class="fe-bubble"><div class="fe-num"></div><div class="fe-want"><span class="fe-want-icon"></span><span class="fe-want-text"></span></div></div>
            <button class="fe-feed"><span class="fe-feed-label">🐘 Feed!</span><span class="fe-key">Enter ⏎</span></button>
            <div class="fe-plate">${PLATE}</div>
            <div class="fe-ghosts"></div>
            <div class="fe-items"></div>
            <div class="fe-bag"><div class="fe-bag-in">${BAG}<div class="fe-pile"></div><div class="fe-label"></div></div>
              <span class="fe-key fe-key-space">Space</span></div>
            <div class="fe-pip">${C.pip({ size: 130, className: 'pip-bounce' })}</div>
          </div>
        </div>`;
      const $ = (s) => stage.querySelector(s);
      const root = $('.fe-root'), scene = $('.fe-scene');
      const ele = $('.fe-ele'), svg = $('.fe-ele-svg');
      const trunkO = $('.fe-trunk-o'), trunkF = $('.fe-trunk-f'), trunkW = $('.fe-trunk-w'), trunkTip = $('.fe-trunk-tip');
      const bubble = $('.fe-bubble'), feedBtn = $('.fe-feed'), plate = $('.fe-plate');
      const ghostsEl = $('.fe-ghosts'), itemsEl = $('.fe-items'), fx = $('.fe-fx');
      const bag = $('.fe-bag'), bagIn = $('.fe-bag-in'), pipBox = $('.fe-pip');
      const headShape = $('.fe-head-shape');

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
        svg.classList.remove('fe-happy', 'fe-hopeful', 'fe-munch');
        if (m) svg.classList.add('fe-' + m);
      };
      const oneShot = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); ctx.setTimeout(() => el.classList.remove(cls), ms); };

      /* ---- plate slots: two rows of five ---- */
      const slotPos = (i) => ({ x: 775 + ((i % 5) - 2) * 92, y: 570 + Math.floor(i / 5) * 60 });
      const BAG_MOUTH = { x: 1135, y: 405 };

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

      /* ---- round state ---- */
      let food = FOODS[0], target = 3, lastTarget = 0;
      let items = []; // { el, flight }
      let busy = true, hintShown = false, roundDone = null, firstRound = true, lastNag = 0;

      function placeItem(it, i) {
        const p = slotPos(i);
        it.el.style.left = (p.x - 45) + 'px';
        it.el.style.top = (p.y - 40) + 'px';
      }

      const clearExtra = () => items.forEach((it) => it.el.classList.remove('fe-extra'));

      function addOne() {
        if (busy) return;
        clearExtra();
        if (items.length >= CAP) { C.sfx.oops(); ctx.say('My plate is full!'); return; }
        const el = C.el('div', 'fe-item', `<div class="fe-item-in">${food.html}</div>`);
        const it = { el };
        items.push(it);
        const idx = items.length - 1;
        placeItem(it, idx);
        itemsEl.appendChild(el);
        el.addEventListener('click', (e) => { e.stopPropagation(); removeOne(it); });
        C.sfx.toss();
        oneShot(bagIn, 'fe-bag-toss', 400);
        const p = slotPos(idx);
        const anim = el.animate(arcFrames(BAG_MOUTH, p, 150, C.pick([-360, 360])), { duration: 620, easing: 'ease-in-out' });
        it.flight = anim.finished.then(() => {
          it.flight = null;
          if (!ctx.alive || !el.isConnected) return;
          C.sfx.step();
          oneShot(el.firstElementChild, 'fe-land', 400);
          oneShot(plate, 'fe-bump', 300);
          const n = items.indexOf(it) + 1;
          if (n > 0) { C.sfx.note(n); ctx.say(cap(C.numberWord(n)) + '!'); }
        }, () => { it.flight = null; });
      }

      function removeOne(which) {
        if (busy || !items.length) return;
        clearExtra();
        const it = which || items[items.length - 1];
        const i = items.indexOf(it);
        if (i < 0) return;
        items.splice(i, 1);
        items.forEach((o, j) => placeItem(o, j));
        const from = slotPos(i);
        it.el.classList.add('fe-leaving');
        it.el.getAnimations().forEach((a) => a.cancel());
        const anim = it.el.animate(arcFrames(from, BAG_MOUTH, 110, 0, 0.5, 1, from)
          .map((f, k, arr) => Object.assign(f, { opacity: k === arr.length - 1 ? 0 : 1 })),
        { duration: 480, easing: 'ease-in', fill: 'forwards' });
        anim.finished.then(() => it.el.remove(), () => it.el.remove());
        C.audio.tone(820, 0.2, { type: 'sine', vol: 0.18, slideTo: 330 });
        oneShot(bagIn, 'fe-bag-toss', 400);
        const n = items.length;
        if (n > 0) ctx.say(cap(C.numberWord(n)) + '.');
        else ctx.say('None left.');
      }

      function nag() {
        const now = performance.now();
        oneShot(bag, 'fe-nudge', 1600);
        C.pipAnim(pipBox, 'pip-wave', 1800);
        if (now - lastNag < 2500) return;
        lastNag = now;
        ctx.say(`Press space to give me ${food.many}!`);
      }

      function showGhosts() {
        hintShown = true;
        ghostsEl.innerHTML = '';
        for (let i = 0; i < target; i++) {
          const p = slotPos(i);
          const g = C.el('div', 'fe-ghost' + (food.emoji ? ' fe-ghost-emo' : ''), food.ghost || food.html);
          g.style.left = (p.x - 45) + 'px'; g.style.top = (p.y - 40) + 'px';
          g.style.animationDelay = (i * 60) + 'ms';
          ghostsEl.appendChild(g);
        }
      }

      function spray() {
        const tip = tipScene();
        for (let i = 0; i < 22; i++) {
          const d = C.el('div', 'fe-drop');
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
          const h = C.el('div', 'fe-heart', C.pick(['💖', '💗', '💕', '⭐']));
          h.style.left = (130 + Math.random() * 300) + 'px'; h.style.top = (110 + Math.random() * 80) + 'px';
          h.style.animationDelay = (i * 120) + 'ms';
          fx.appendChild(h);
          ctx.setTimeout(() => h.remove(), 2200);
        }
      }

      async function feed() {
        if (busy) return;
        if (!items.length) { nag(); return; }
        busy = true;
        feedBtn.classList.add('fe-pressed');
        await Promise.all(items.map((it) => it.flight).filter(Boolean));
        await ctx.wait(150);
        feedBtn.classList.remove('fe-pressed');
        C.sfx.whoosh();
        setPose('reach', 500);
        await ctx.wait(560);
        // the elephant counts what's on the plate
        const n = items.length;
        const step = n > 6 ? 300 : 380;
        for (let i = 0; i < n; i++) {
          const b = C.el('div', 'fe-badge', String(i + 1));
          items[i].el.appendChild(b);
          oneShot(items[i].el.firstElementChild, 'fe-land', 400);
          C.sfx.note(i + 1);
          await ctx.wait(step);
        }
        await ctx.wait(350);

        if (n === target) {
          // munch!
          setPose('up', 450);
          mood('munch');
          items.forEach((it, i) => {
            const p = slotPos(i);
            it.el.querySelectorAll('.fe-badge').forEach((b) => b.remove());
            it.el.animate(arcFrames(p, MOUTH, 90, 180, 0.25, 1, p)
              .map((f, k, arr) => Object.assign(f, { opacity: k >= arr.length - 2 ? 0 : 1 })),
            { duration: 560, delay: i * 70, easing: 'ease-in', fill: 'both' });
          });
          await ctx.wait(450);
          const chomps = Math.min(5, Math.max(3, Math.ceil(n / 2)));
          for (let k = 0; k < chomps; k++) {
            svg.classList.remove('fe-munch'); C.sfx.chomp(); await ctx.wait(150);
            svg.classList.add('fe-munch'); await ctx.wait(150);
          }
          items.forEach((it) => it.el.remove());
          items = [];
          ghostsEl.innerHTML = '';
          mood('happy');
          ele.classList.add('fe-flap');
          C.sfx.trumpet();
          spray();
          C.pipAnim(pipBox, 'pip-jump');
          C.pipMood(pipBox, 'wow');
          bubble.classList.add('fe-yum');
          bubble.innerHTML = '<div class="fe-yum-text">Yum! 😋</div>';
          await ctx.wait(300);
          await Promise.all([
            ctx.correct({ at: headShape, praise: `${cap(C.numberWord(n))} ${foodName(food, n)}! Yum!` }),
            ctx.wait(2200),
          ]);
          ele.classList.remove('fe-flap');
          C.pipMood(pipBox, 'happy');
          mood(null);
          setPose('idle', 500);
          roundDone();
        } else {
          setPose('idle', 500);
          await ctx.wait(300);
          items.forEach((it) => it.el.querySelectorAll('.fe-badge').forEach((b) => b.remove()));
          mood('hopeful');
          oneShot(ele, 'fe-tilt', 900);
          showGhosts();
          const tw = C.numberWord(target);
          const text = n < target
            ? `That's ${C.numberWord(n)}. I want ${tw}! Can you give me more?`
            : `Whoa, that's too many! Take ${n - target === 1 ? 'one' : 'some'} back.`;
          if (n > target) items.slice(target).forEach((it) => it.el.classList.add('fe-extra'));
          await Promise.all([ctx.oops({ text }), ctx.wait(1800)]);
          mood(null);
          busy = false;
        }
      }

      /* ---- input ---- */
      bag.addEventListener('click', () => addOne());
      feedBtn.addEventListener('click', () => feed());
      bubble.addEventListener('click', () => { if (!busy) ctx.say(`Give me ${C.numberWord(target)} ${foodName(food, target)}!`); });
      ele.addEventListener('click', () => {
        if (busy) return;
        C.sfx.trumpet(); oneShot(ele, 'fe-flap', 900);
      });
      ctx.onKey((e) => {
        if (e.key === ' ' || e.code === 'Space' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === '+') { addOne(); return true; }
        if (e.key === 'Backspace' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'Delete' || e.key === '-') { removeOne(); return true; }
        if (e.key === 'Enter') { feed(); return true; }
        if (C.keyNumber(e) != null) { if (!busy) nag(); return true; }
        return false;
      });

      /* ---- rounds ---- */
      function setFood(f) {
        food = f;
        const label = $('.fe-label'), pile = $('.fe-pile');
        label.innerHTML = f.html;
        pile.innerHTML = [0, 1, 2, 3, 4].map((i) => `<span class="fe-pile-${i}">${f.html}</span>`).join('');
      }

      while (true) {
        busy = true;
        hintShown = false;
        ghostsEl.innerHTML = '';
        itemsEl.innerHTML = '';
        items = [];
        const f = firstRound ? FOODS[0] : (Math.random() < 0.45 ? FOODS[0] : C.pick(FOODS.slice(1)));
        setFood(f);
        let t;
        do { t = C.rand(1, ctx.skill.max); } while (t === lastTarget && ctx.skill.max > 1);
        target = lastTarget = t;
        bubble.classList.remove('fe-yum');
        bubble.innerHTML = `<div class="fe-num">${t}</div><div class="fe-want"><span class="fe-want-icon">${f.html}</span><span class="fe-want-text">${foodName(f, t)}<br>please!</span></div>`;
        oneShot(bubble, 'fe-pop', 600);
        oneShot(ele, 'fe-flap', 900);
        C.sfx.boing();
        const done = new Promise((r) => (roundDone = r));
        await ctx.prompt(`Give me ${t} ${foodName(f, t)}!`, { spoken: `Give me ${C.numberWord(t)} ${foodName(f, t)}!` });
        if (firstRound) {
          firstRound = false;
          oneShot(bag, 'fe-nudge', 1600);
          await ctx.say('Press space to toss them on my plate.');
          oneShot(feedBtn, 'fe-nudge', 1600);
          await ctx.say('Then press enter to feed me!');
        }
        busy = false;
        await done;
      }
    },
  });
})();
