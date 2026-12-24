// Shared reactions for the exercises: arrival from the catalog, right and wrong answers, score and finish.
// Load in <head>. It only watches what an exercise already does and never changes its logic.
(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  try {
    // Set by catalog.js when a card is opened.
    const launched = Number(sessionStorage.getItem('linguacode-launch'));
    sessionStorage.removeItem('linguacode-launch');
    if (launched && Date.now() - launched < 6000 && !reducedMotion.matches) {
      root.classList.add('lc-arriving');
      setTimeout(() => root.classList.remove('lc-arriving'), 900);
    }
  } catch { /* Without storage the exercise simply appears. */ }

  const GOOD = ['correct', 'is-correct', 'is-right', 'success', 'good', 'quiz-feedback--correct'];
  const GOOD_ONCE = ['done', 'solved', 'right']; // Only as a change: lists keep these on earlier items.
  const BAD = ['incorrect', 'is-wrong', 'wrong', 'bad', 'error', 'quiz-feedback--incorrect'];
  const FINISH = '.finish, .finish-card, #finish, #finish-screen, #finish-view, .celebration';
  const SCORE = 'body > header :is(b, strong, #score, #xp)';
  const GLYPHS = [...'abdeghkmnrstwzñßäöüéá¿¡?!{}[]()<>=+;:/*#%&0123456789'];

  let lastInput = -Infinity;
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'drop', 'change']) addEventListener(type, () => { lastInput = performance.now(); }, { capture: true, passive: true });

  /* ---------- Glyph burst ---------- */
  let canvas;
  let context;
  let pieces = [];
  let frame = 0;
  let previous = 0;
  function palette() {
    const style = getComputedStyle(root);
    return [style.getPropertyValue('--strong').trim() || '#172554', '#1463b5', '#ffb300', '#0d7359', '#e2553f'];
  }
  function tick(now) {
    const dt = Math.min((now - previous) / 1000, 0.04);
    previous = now;
    context.clearRect(0, 0, innerWidth, innerHeight);
    pieces = pieces.filter((p) => (p.age += dt) < p.life);
    for (const p of pieces) {
      p.vy += 900 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      context.save();
      context.globalAlpha = Math.min(1, (p.life - p.age) * 3);
      context.translate(p.x, p.y);
      context.rotate(p.angle);
      context.font = `850 ${p.size}px Recursive, system-ui, sans-serif`;
      context.fillStyle = p.colour;
      context.fillText(p.glyph, 0, 0);
      context.restore();
    }
    if (pieces.length) frame = requestAnimationFrame(tick);
    else { frame = 0; canvas.remove(); }
  }
  function burst(x, y, count, power) {
    if (reducedMotion.matches) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'lc-glyphs';
      canvas.setAttribute('aria-hidden', 'true');
      context = canvas.getContext('2d');
    }
    if (!canvas.isConnected) {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = innerWidth * ratio;
      canvas.height = innerHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      // In fullscreen only the fullscreen element is painted.
      (document.fullscreenElement ?? document.body).append(canvas);
    }
    const colours = palette();
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
      const speed = power * (0.45 + Math.random() * 0.75);
      pieces.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, angle: Math.random() * 6, spin: (Math.random() - 0.5) * 10, size: 16 + Math.random() * 18, life: 0.9 + Math.random() * 0.7, age: 0, glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], colour: colours[Math.floor(Math.random() * colours.length)] });
    }
    if (!frame) { previous = performance.now(); frame = requestAnimationFrame(tick); }
  }

  /* ---------- Watching the exercise ---------- */
  const has = (node, names) => names.some((name) => node.classList.contains(name));
  const visible = (node) => {
    const box = node.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight && node.textContent.trim() !== '';
  };
  // Prefer the thing the learner touched over the message about it.
  const pick = (nodes) => nodes.find((node) => node.matches('button, [role="button"], input, label, li')) ?? nodes[0];

  let quietUntil = 0;
  function react(good, bad, finish) {
    const now = performance.now();
    if (now - lastInput > 1500) return;
    if (finish) {
      quietUntil = now + 700;
      for (const at of [0.2, 0.5, 0.8]) burst(innerWidth * at, innerHeight * 0.62, 34, 900);
      return;
    }
    if (now < quietUntil) return;
    if (bad.length) {
      quietUntil = now + 300;
      if (!reducedMotion.matches) pick(bad).animate([0, -9, 8, -6, 4, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 380, easing: 'ease-out' });
    } else if (good.length) {
      quietUntil = now + 300;
      const node = pick(good);
      const box = node.getBoundingClientRect();
      if (!reducedMotion.matches) node.animate([{ scale: '1' }, { scale: '1.045' }, { scale: '1' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      burst(box.left + Math.min(box.width / 2, 260), box.top + box.height / 2, 22, 560);
    }
  }

  function watch() {
    new MutationObserver((records) => {
      const good = new Set();
      const bad = new Set();
      const scores = new Set();
      let finish = false;
      const inspect = (node, before) => {
        if (node.classList?.contains('lc-glyphs')) return;
        const gained = (names) => names.some((name) => node.classList.contains(name) && !before?.has(name));
        if (gained(BAD)) bad.add(node);
        else if (gained(GOOD) || (before && gained(GOOD_ONCE))) good.add(node);
      };
      for (const record of records) {
        const { target } = record;
        const score = (target.nodeType === 1 ? target : target.parentElement)?.closest(SCORE);
        if (score && record.type !== 'attributes') scores.add(score);
        if (record.type === 'attributes') {
          if (record.attributeName === 'class') inspect(target, new Set((record.oldValue ?? '').split(/\s+/)));
          else if (record.oldValue !== null && !target.hidden && (target.matches(FINISH) || target.querySelector(FINISH))) finish = true;
        } else {
          for (const node of record.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches(FINISH) || node.querySelector(FINISH)) finish = true;
            inspect(node);
            node.querySelectorAll('[class]').forEach((child) => inspect(child));
          }
          // A message box that already carries its state only gets new text.
          if (target.nodeType === 1 && target.matches('[class*="feedback"]')) {
            if (has(target, BAD)) bad.add(target);
            else if (has(target, GOOD)) good.add(target);
          }
        }
      }
      if (!reducedMotion.matches && performance.now() - lastInput < 3000) scores.forEach((node) => node.animate([{ scale: '1' }, { scale: '1.35' }, { scale: '1' }], { duration: 450, easing: 'cubic-bezier(.3,1.6,.5,1)' }));
      const shown = (set) => [...set].filter((node) => node.isConnected && visible(node));
      const goodNodes = shown(good);
      const badNodes = shown(bad);
      if (finish || goodNodes.length || badNodes.length) react(goodNodes, badNodes, finish);
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden'] });
  }
  if (document.body) watch();
  else addEventListener('DOMContentLoaded', watch);
})();
