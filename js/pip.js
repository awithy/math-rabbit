/* Pip the bunny ringmaster — inline SVG so it scales crisply.
 *
 *   Circus.pip({ size: 220, mood: 'happy' | 'wow' | 'think', hat: true, className: '' }) -> HTML string
 *
 * The returned root is <div class="pip mood-happy">…</div>. Change mood later with
 * Circus.pipMood(el, 'wow'). Animate with CSS classes on the root:
 *   .pip-bounce (idle bounce), .pip-jump (one big jump, add & remove), .pip-wave (waves arm),
 *   .pip-dance (wiggle loop). Use Circus.pipAnim(el, 'pip-jump') for one-shot animations.
 */
(function () {
  'use strict';
  const C = window.Circus;
  const INK = '#3d2c4e', FUR = '#fffaf3', SHADE = '#f1e4d8', PINK = '#ffb3c7', RED = '#e63946', GOLD = '#ffc93c', BLUE = '#3a86ff';

  C.pip = function (opts = {}) {
    const size = opts.size || 220;
    const mood = opts.mood || 'happy';
    const hat = opts.hat !== false;
    const sw = 4; // outline width
    return `
<div class="pip mood-${mood} ${opts.className || ''}" style="width:${size}px;height:${size * 1.3}px">
<svg viewBox="0 0 200 260" width="100%" height="100%" aria-label="Pip the bunny">
  <g class="pip-all">
    <!-- feet -->
    <ellipse cx="76" cy="246" rx="22" ry="11" fill="${FUR}" stroke="${INK}" stroke-width="${sw}"/>
    <ellipse cx="124" cy="246" rx="22" ry="11" fill="${FUR}" stroke="${INK}" stroke-width="${sw}"/>
    <!-- left arm -->
    <g class="pip-arm-l">
      <ellipse cx="54" cy="196" rx="13" ry="26" transform="rotate(20 54 196)" fill="${RED}" stroke="${INK}" stroke-width="${sw}"/>
      <circle cx="46" cy="220" r="11" fill="${FUR}" stroke="${INK}" stroke-width="${sw}"/>
    </g>
    <!-- body / jacket -->
    <ellipse cx="100" cy="200" rx="46" ry="48" fill="${RED}" stroke="${INK}" stroke-width="${sw}"/>
    <path d="M100 160 Q82 200 100 244 Q118 200 100 160Z" fill="${FUR}"/>
    <ellipse cx="100" cy="208" rx="22" ry="34" fill="${FUR}" stroke="${INK}" stroke-width="3"/>
    <circle cx="68" cy="196" r="4.5" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>
    <circle cx="66" cy="214" r="4.5" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>
    <circle cx="132" cy="196" r="4.5" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>
    <circle cx="134" cy="214" r="4.5" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>
    <!-- right arm (waves) -->
    <g class="pip-arm-r">
      <ellipse cx="146" cy="196" rx="13" ry="26" transform="rotate(-20 146 196)" fill="${RED}" stroke="${INK}" stroke-width="${sw}"/>
      <circle cx="154" cy="220" r="11" fill="${FUR}" stroke="${INK}" stroke-width="${sw}"/>
    </g>
    <!-- head group -->
    <g class="pip-head">
      <!-- ears -->
      <g class="pip-ear-l">
        <ellipse cx="74" cy="48" rx="17" ry="44" transform="rotate(-14 74 92)" fill="${FUR}" stroke="${INK}" stroke-width="${sw}"/>
        <ellipse cx="74" cy="52" rx="8" ry="32" transform="rotate(-14 74 92)" fill="${PINK}"/>
      </g>
      <g class="pip-ear-r">
        <ellipse cx="126" cy="48" rx="17" ry="44" transform="rotate(14 126 92)" fill="${FUR}" stroke="${INK}" stroke-width="${sw}"/>
        <ellipse cx="126" cy="52" rx="8" ry="32" transform="rotate(14 126 92)" fill="${PINK}"/>
      </g>
      <!-- head -->
      <ellipse cx="100" cy="112" rx="56" ry="50" fill="${FUR}" stroke="${INK}" stroke-width="${sw}"/>
      <ellipse cx="100" cy="132" rx="30" ry="20" fill="${SHADE}" opacity=".7"/>
      ${hat ? `
      <g class="pip-hat" transform="rotate(-10 100 66)">
        <ellipse cx="100" cy="70" rx="30" ry="7" fill="#5a189a" stroke="${INK}" stroke-width="3"/>
        <path d="M82 70 L85 36 Q100 31 115 36 L118 70Z" fill="#7b2cbf" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M83.5 60 L116.5 60 L117 66 L83 66Z" fill="${GOLD}"/>
        <circle cx="109" cy="44" r="3" fill="#fff" opacity=".7"/>
      </g>` : ''}
      <!-- cheeks -->
      <circle cx="68" cy="128" r="10" fill="#ff8fab" opacity=".5"/>
      <circle cx="132" cy="128" r="10" fill="#ff8fab" opacity=".5"/>
      <!-- eyes -->
      <g class="pip-eyes">
        <ellipse cx="80" cy="108" rx="8" ry="11" fill="${INK}"/>
        <ellipse cx="120" cy="108" rx="8" ry="11" fill="${INK}"/>
        <circle cx="83" cy="103" r="3.2" fill="#fff"/>
        <circle cx="123" cy="103" r="3.2" fill="#fff"/>
        <circle cx="78" cy="113" r="1.6" fill="#fff" opacity=".8"/>
        <circle cx="118" cy="113" r="1.6" fill="#fff" opacity=".8"/>
      </g>
      <!-- nose -->
      <path d="M93 122 Q100 117 107 122 Q100 131 93 122Z" fill="#ff6b8b" stroke="${INK}" stroke-width="2"/>
      <!-- whiskers -->
      <g stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".55">
        <path d="M60 124 L40 120"/><path d="M60 131 L41 134"/>
        <path d="M140 124 L160 120"/><path d="M140 131 L159 134"/>
      </g>
      <!-- mouths (one shown per mood) -->
      <g class="pip-mouth-happy">
        <rect x="95.5" y="131" width="9" height="9" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>
        <path d="M86 130 Q93 138 100 130 Q107 138 114 130" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g class="pip-mouth-wow">
        <ellipse cx="100" cy="138" rx="8" ry="10" fill="${INK}"/>
        <ellipse cx="100" cy="143" rx="5" ry="4" fill="#ff6b8b"/>
      </g>
      <g class="pip-mouth-think">
        <path d="M90 136 Q100 132 110 138" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g>
    </g>
    <!-- bow tie -->
    <g class="pip-bow">
      <path d="M100 162 L80 152 L80 174Z" fill="${BLUE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M100 162 L120 152 L120 174Z" fill="${BLUE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="100" cy="163" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>
    </g>
  </g>
</svg>
</div>`;
  };

  C.pipMood = function (el, mood) {
    const root = el.classList.contains('pip') ? el : el.querySelector('.pip');
    if (!root) return;
    root.classList.remove('mood-happy', 'mood-wow', 'mood-think');
    root.classList.add('mood-' + mood);
  };

  /** Play a one-shot CSS animation class on Pip (or any element). */
  C.pipAnim = function (el, cls, ms = 700) {
    const root = el.classList.contains('pip') ? el : (el.querySelector('.pip') || el);
    root.classList.remove(cls);
    void root.offsetWidth; // restart animation
    root.classList.add(cls);
    setTimeout(() => root.classList.remove(cls), ms);
  };
})();
