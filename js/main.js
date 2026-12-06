/* Pip's Number Circus — screens (title, menu, game host, rewards, grown-ups panel). */
(function () {
  'use strict';
  const C = window.Circus;
  const $ = (s) => document.querySelector(s);
  const screenEl = $('#screen');
  const topbar = $('#topbar');
  const ROUND = 5; // correct answers per sticker

  /* ---------- key routing ---------- */
  let layer = C.keyLayer();
  const SWALLOW = new Set([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Backspace', 'Enter', 'Tab']);
  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (SWALLOW.has(e.key)) e.preventDefault();
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; // held keys do nothing — no accidental spam
    C.audio.ensure();
    layer.dispatch(e);
  });
  function newLayer() { layer.clear(); layer = C.keyLayer(); return layer; }

  /* ---------- screens ---------- */
  let current = null; // { kind, cleanup() }
  function show(kind, build) {
    if (current && current.cleanup) current.cleanup();
    screenEl.innerHTML = '';
    document.body.classList.toggle('in-game', kind === 'game');
    topbar.hidden = kind !== 'game';
    current = { kind };
    current.cleanup = build(screenEl, newLayer()) || null;
  }

  /* ---------- Title ---------- */
  function titleScreen() {
    show('title', (root, keys) => {
      root.innerHTML = `
        <div class="title-screen">
          <h1 class="logo"><span class="wob">Pip's</span><small>Number Circus</small></h1>
          <div class="title-row">
            ${C.pip({ size: 230, className: 'pip-bounce pip-wave' })}
          </div>
          <button class="big-btn gold start-btn">▶ Let's Play!</button>
          <div class="start-hint">Press <span class="key">Space</span> or click!</div>
        </div>`;
      let started = false;
      const go = () => {
        if (started) return; started = true;
        C.audio.ensure();
        C.music.start();
        C.sfx.fanfare();
        C.confettiRain(120);
        C.say("Welcome to Pip's Number Circus! Pick a game!");
        menuScreen();
      };
      root.querySelector('.start-btn').addEventListener('click', go);
      keys.push(() => { go(); return true; });
    });
  }

  /* ---------- Menu ---------- */
  let lastMenuIndex = 0;
  function menuScreen() {
    C.music.start();
    show('menu', (root, keys) => {
      const stickers = C.stickers.list();
      root.innerHTML = `
        <div class="menu">
          <div class="menu-head">
            ${C.pip({ size: 120, className: 'pip-bounce' })}
            <div class="bubble">Pick a game!</div>
          </div>
          <div class="menu-cards"></div>
          <div class="shelf">${stickers.length
            ? '<span>My stickers:</span>' + stickers.map((s, i) => `<span class="stk" style="animation-delay:${i * 40}ms">${s}</span>`).join('')
            : '<span class="empty-note">⭐ Win games to collect stickers! ⭐</span>'}</div>
        </div>
        <button class="music-btn" title="Music on/off">${C.settings.music ? '🎵' : '🔇'}</button>
        <button class="gear-btn" title="Grown-ups">⚙️</button>`;
      // Two rows: sums games first (the harder ones), then the original counting games.
      const cardsEl = root.querySelector('.menu-cards');
      const groups = [
        { label: '1+2', title: 'Sums', games: C.games.filter((g) => g.math) },
        { label: '123', title: 'Counting', games: C.games.filter((g) => !g.math) },
      ].filter((grp) => grp.games.length);
      const games = [];
      const cards = [];
      groups.forEach((grp) => {
        const row = C.el('div', 'menu-row');
        row.appendChild(C.el('div', 'menu-row-label', `<span>${grp.label}</span>`)).title = grp.title;
        grp.games.forEach((g) => {
          const b = C.el('button', 'game-card' + (g.math ? ' math' : ''));
          b.style.setProperty('--card', g.color || '#3a86ff');
          b.innerHTML = `<div class="gc-icon">${g.icon || '🎪'}</div><div class="gc-title">${g.title}</div>`;
          row.appendChild(b);
          games.push(g); cards.push(b);
        });
        cardsEl.appendChild(row);
      });
      let speakT = null;
      const choice = C.makeChoice({
        buttons: cards, layer: keys, start: Math.min(lastMenuIndex, cards.length - 1),
        onFocus: (i) => {
          lastMenuIndex = i;
          clearTimeout(speakT);
          speakT = setTimeout(() => C.say(games[i].title + '!'), 180);
        },
      });
      choice.promise.then((i) => { lastMenuIndex = i; startGame(games[i]); });

      root.querySelector('.music-btn').addEventListener('click', (e) => {
        C.settings.music = !C.settings.music; C.saveSettings();
        e.currentTarget.textContent = C.settings.music ? '🎵' : '🔇';
        if (C.settings.music) C.music.start(); else C.music.stop();
      });
      root.querySelector('.gear-btn').addEventListener('click', () => { choice.cancel(); grownUps(); });
      return () => { clearTimeout(speakT); choice.cancel(); };
    });
  }

  /* ---------- Grown-ups panel ---------- */
  function grownUps() {
    show('grownups', (root, keys) => {
      const s = C.settings;
      root.innerHTML = `
        <div class="overlay">
          <div class="panel">
            <h2>⚙️ For grown-ups</h2>
            <label>Voice <input type="checkbox" id="gu-voice" ${s.voice ? 'checked' : ''}></label>
            <label>Music on the menu <input type="checkbox" id="gu-music" ${s.music ? 'checked' : ''}></label>
            <label>Sums
              <select id="gu-math">
                ${[['off', 'Counting only'], ['add', 'Adding'], ['both', 'Adding & taking away']]
                  .map(([v, t]) => `<option value="${v}" ${s.math === v ? 'selected' : ''}>${t}</option>`).join('')}
              </select></label>
            <label>Start at
              <select id="gu-start">
                ${[[2, 'Very easy (2)'], [3, 'Easy (3)'], [5, 'Medium (5)'], [7, 'Hard (7)'], [10, 'Hardest (10)']]
                  .map(([v, t]) => `<option value="${v}" ${s.startLevel === v ? 'selected' : ''}>${t}</option>`).join('')}
              </select></label>
            <label>Biggest number
              <select id="gu-max">
                ${[3, 5, 7, 10].map((n) => `<option value="${n}" ${s.maxCap === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select></label>
            <p>Each game starts with numbers up to “Start at”, grows toward “Biggest number” as your child
               gets answers right, and eases back after misses (never below “Start at”).
               Sums never go above 10.</p>
            <div class="row">
              <button class="danger" id="gu-reset">Reset stickers &amp; levels</button>
              <button id="gu-close">Done</button>
            </div>
          </div>
        </div>`;
      const close = () => {
        s.voice = $('#gu-voice').checked;
        s.music = $('#gu-music').checked;
        s.maxCap = +$('#gu-max').value;
        s.startLevel = +$('#gu-start').value;
        s.math = $('#gu-math').value;
        C.saveSettings();
        if (!s.music) C.music.stop();
        menuScreen();
      };
      $('#gu-close').addEventListener('click', close);
      $('#gu-reset').addEventListener('click', () => {
        if (!confirm('Clear all stickers and difficulty levels?')) return;
        const keep = Object.assign({}, C.settings);
        C.store.clear(); Object.assign(C.settings, keep); C.saveSettings();
        close();
      });
      keys.push((e) => { if (e.key === 'Escape') { close(); return true; } return false; });
    });
  }

  /* ---------- Game host ---------- */
  function renderProgress(n, animateLast) {
    const p = $('#progress');
    p.innerHTML = '';
    for (let i = 0; i < ROUND; i++) {
      const s = C.el('div', 'slot' + (i < n ? ' full' : ''), '🥕');
      if (i < n && !(animateLast && i === n - 1)) s.style.animation = 'none';
      p.appendChild(s);
    }
  }

  function startGame(game) {
    C.music.stop();
    C.hush();
    show('game', (stage, keys) => {
      const ctx = makeCtx(game, stage, keys);
      renderProgress(0);
      setPrompt('');
      keys.push((e) => { if (e.key === 'Escape') { menuScreen(); return true; } return false; });
      Promise.resolve()
        .then(() => game.start(ctx))
        .catch((err) => { if (ctx.alive) console.error('[game ' + game.id + ']', err); });
      return () => ctx._exit();
    });
  }

  let promptText = '', promptRepeat = null;
  function setPrompt(text) {
    promptText = text;
    $('#prompt-text').textContent = text;
    $('#prompt').classList.toggle('empty', !text);
  }
  $('#prompt').addEventListener('click', () => {
    if (promptRepeat) promptRepeat(); else if (promptText) C.say(promptText);
    $('#prompt').classList.remove('pulse'); void $('#prompt').offsetWidth; $('#prompt').classList.add('pulse');
  });
  $('#home-btn').addEventListener('click', () => menuScreen());

  /**
   * The ctx object handed to every game's start(ctx).
   * All promise-returning helpers simply never resolve once the player leaves the game,
   * so a game's async loop stops by itself — no need to check anything after each await
   * (but ctx.alive is there if you want it).
   */
  function makeCtx(game, stage, keys) {
    let progress = 0;
    const timers = new Set(), intervals = new Set(), rafs = new Set(), cleanups = [], choices = new Set();
    const guard = (p) => new Promise((res, rej) => p.then((v) => { if (ctx.alive) res(v); }, (e) => { if (ctx.alive) rej(e); }));

    const ctx = {
      alive: true,
      game,
      /** Empty element that fills the screen under the top bar. Put your game here. */
      stage,
      /** Adaptive difficulty for this game: ctx.skill.max is the biggest number to use right now. */
      skill: C.skill(game.id, game.skill),

      say: (text, opts) => guard(C.say(text, opts)),
      wait: (ms) => guard(new Promise((r) => ctx.setTimeout(r, ms))),

      /** Show an instruction in the top banner and (by default) speak it. Clicking the banner repeats it. */
      prompt(text, opts = {}) {
        setPrompt(text);
        promptRepeat = opts.repeat || (() => C.say(opts.spoken || text));
        return opts.speak === false ? Promise.resolve() : ctx.say(opts.spoken || text);
      },

      /** Listen to keydown events while this game runs. fn(e) should return true if it used the key. Returns an unsubscribe fn. */
      onKey: (fn) => keys.push(fn),

      /** Let the player choose between big buttons (see Circus.makeChoice). Resolves with the index. */
      choose(opts) {
        const ch = C.makeChoice(Object.assign({}, opts, { layer: keys }));
        choices.add(ch);
        return guard(ch.promise.then((i) => { choices.delete(ch); return i; }));
      },

      /**
       * Call when the child gets something right. Plays a ding, confetti, fills a carrot and says praise.
       * After 5 carrots a big celebration + sticker plays automatically, then this resolves and you just continue.
       * opts: { at: element for the confetti, praise: custom string or false for none, silent: no sound/praise }
       */
      async correct(opts = {}) {
        ctx.skill.right();
        if (!opts.silent) C.sfx.ding();
        const pos = opts.at ? C.center(opts.at) : {};
        C.confetti({ x: pos.x, y: pos.y, count: 45 });
        progress++;
        renderProgress(progress, true);
        const praise = opts.silent || opts.praise === false ? null : (opts.praise || C.pick(C.PRAISE));
        if (praise) await ctx.say(praise);
        if (progress >= ROUND) {
          await guard(roundComplete(keys));
          progress = 0;
          renderProgress(0);
        }
      },

      /** Call when the child gets something wrong. Gentle sound + encouragement. opts: { text } */
      async oops(opts = {}) {
        ctx.skill.wrong();
        C.sfx.oops();
        await ctx.say(opts.text || C.pick(C.OOPS));
      },

      /** Auto-cleared timers. */
      setTimeout(fn, ms) { const id = setTimeout(() => { timers.delete(id); if (ctx.alive) fn(); }, ms); timers.add(id); return id; },
      setInterval(fn, ms) { const id = setInterval(() => ctx.alive && fn(), ms); intervals.add(id); return id; },
      /** requestAnimationFrame loop helper: fn(dtSeconds, timeMs) is called every frame until it returns false or the game ends. */
      loop(fn) {
        let last = performance.now();
        const step = (t) => {
          if (!ctx.alive) return;
          const dt = Math.min(0.05, (t - last) / 1000); last = t;
          if (fn(dt, t) === false) return;
          rafs.add(requestAnimationFrame(step));
        };
        rafs.add(requestAnimationFrame(step));
      },
      addCleanup(fn) { cleanups.push(fn); },

      _exit() {
        ctx.alive = false;
        C.hush();
        setPrompt(''); promptRepeat = null;
        choices.forEach((c) => c.cancel());
        timers.forEach(clearTimeout); intervals.forEach(clearInterval); rafs.forEach(cancelAnimationFrame);
        cleanups.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
        if (game.stop) try { game.stop(ctx); } catch (e) { console.error(e); }
      },
    };
    return ctx;
  }

  /* ---------- Round complete: the big show + a sticker ---------- */
  function roundComplete(keys) {
    return new Promise((resolve) => {
      const sticker = C.stickers.award();
      const ov = C.el('div', 'overlay');
      ov.innerHTML = `
        <div class="spotlight"></div>
        <div class="win-card">
          <h2 class="win-title">You did it!</h2>
          <div class="win-row">
            ${C.pip({ size: 200, mood: 'wow', className: 'pip-dance' })}
            <div class="new-sticker">${sticker}</div>
          </div>
          <div class="win-buttons">
            <button class="big-btn teal">▶ Play more</button>
            <button class="big-btn gold">🏠 Home</button>
          </div>
        </div>`;
      document.getElementById('app').appendChild(ov);
      C.sfx.drumroll(0.9);
      setTimeout(() => { C.sfx.fanfare(); C.confettiRain(220); }, 900);
      setTimeout(() => C.confetti({ count: 120, power: 1.3 }), 1300);
      C.say('You did it! You won a new sticker!');
      const btns = [...ov.querySelectorAll('.win-buttons .big-btn')];
      // Swallow every key except Esc while the show is on, so the game underneath doesn't react.
      const unblock = keys.push((e) => e.key !== 'Escape');
      // Ignore keys for a moment so a child mashing Space doesn't skip the sticker show.
      const openedAt = Date.now();
      btns.forEach((b) => b.addEventListener('click', (ev) => { if (Date.now() - openedAt < 1800) ev.stopImmediatePropagation(); }, true));
      const ch = C.makeChoice({ buttons: btns, layer: keys });
      const unguard = keys.push((e) => e.key !== 'Escape' && Date.now() - openedAt < 1800); // pushed last = checked first
      const remove = () => { unblock(); unguard(); ov.remove(); };
      // If the player leaves the game some other way (Esc / home), take the overlay down too.
      const obs = new MutationObserver(() => { if (!document.body.classList.contains('in-game')) { ch.cancel(); remove(); obs.disconnect(); } });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      ch.promise.then((i) => {
        obs.disconnect(); remove();
        if (i === 0) { C.say("Let's play more!"); resolve(); } else menuScreen();
      });
    });
  }

  // Expose a couple of things for debugging in the console.
  C._debug = { menuScreen, titleScreen, startGame };

  // ?game=<id> jumps straight into a game (handy for testing).
  const direct = new URLSearchParams(location.search).get('game');
  const directGame = direct && C.games.find((g) => g.id === direct);
  if (directGame) startGame(directGame); else titleScreen();
})();
