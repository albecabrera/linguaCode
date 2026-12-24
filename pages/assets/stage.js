// Hero animation: letters and code characters assemble into the symbol of the chosen subject.
(() => {
  const stage = document.querySelector('.stage');
  const canvas = document.querySelector('.stage-canvas');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const copy = stage.querySelector('.stage-copy');
  const buttons = [...stage.querySelectorAll('[data-pick]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const GLYPHS = [...'abdeghkmnrstwzñßäöüéá¿¡?!{}[]()<>=+;:/*#%&0123456789'];
  const FONT = '"Recursive", system-ui, sans-serif';
  const SPRITE = 48;
  const BOX = 240;

  const text = (value, size) => (c) => {
    c.font = `900 ${size}px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    const m = c.measureText(value);
    c.fillText(value, BOX / 2, BOX / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  };
  const path = (data) => (c) => c.fill(new Path2D(data));

  // colours: main glyph colour plus two accents
  const SUBJECTS = {
    all: { draw: text('?', 290), colours: ['#ffffff', '#ffd452', '#7fb2ff'] },
    Spanisch: { draw: text('ñ', 330), colours: ['#ffffff', '#ffd452', '#ffb3a6'] },
    Englisch: { draw: text('&', 290), colours: ['#ffffff', '#ffd452', '#cfa6f5'] },
    Informatik: { draw: text('{ }', 190), colours: ['#ffffff', '#c8eddf', '#ffd452'] },
    Mathematik: { draw: text('π', 330), colours: ['#172554', '#bf2f1d', '#1463b5'] },
    Sport: { draw: path('M10 90h26v60H10zM42 62h34v116H42zM76 106h88v28H76zM164 62h34v116h-34zM204 90h26v60h-26z'), colours: ['#ffffff', '#ffd452', '#8fe3c8'] },
    Weihnachten: { draw: path('M120 6 168 74H146L190 132H164L214 194H136V234H104V194H26L76 132H50L94 74H72Z'), colours: ['#bfeedd', '#ffd452', '#ff8f7d'] },
    Vertretung: { draw: path('M52 14h34v26h17V14h34v26h17V14h34v66l-24 20v78l26 24v32H50v-32l26-24v-78L52 80z'), colours: ['#172554', '#1463b5', '#0d7359'] },
  };

  let width = 0;
  let height = 0;
  let particles = [];
  let selected = 'all';
  let shown = '';
  let sprites = [];
  let frame = 0;
  let previous = 0;
  let inView = true;
  const pointer = { x: -9999, y: -9999, active: false };
  const spriteCache = new Map();
  const pointCache = new Map();

  function spritesFor(name) {
    if (!spriteCache.has(name)) {
      spriteCache.set(name, SUBJECTS[name].colours.map((colour) => GLYPHS.map((glyph) => {
        const tile = document.createElement('canvas');
        tile.width = SPRITE;
        tile.height = SPRITE;
        const c = tile.getContext('2d');
        c.fillStyle = colour;
        c.font = `800 ${SPRITE * 0.72}px ${FONT}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(glyph, SPRITE / 2, SPRITE / 2);
        return tile;
      })));
    }
    return spriteCache.get(name);
  }

  // Filled pixels of the symbol, normalised to -0.5..0.5, in random order.
  function pointsFor(name) {
    if (!pointCache.has(name)) {
      const tile = document.createElement('canvas');
      tile.width = BOX;
      tile.height = BOX;
      const c = tile.getContext('2d', { willReadFrequently: true });
      SUBJECTS[name].draw(c);
      const { data } = c.getImageData(0, 0, BOX, BOX);
      const points = [];
      for (let y = 0; y < BOX; y += 2) for (let x = 0; x < BOX; x += 2) {
        if (data[(y * BOX + x) * 4 + 3] > 128) points.push([x / BOX - 0.5, y / BOX - 0.5]);
      }
      for (let i = points.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [points[i], points[j]] = [points[j], points[i]];
      }
      pointCache.set(name, points);
    }
    return pointCache.get(name);
  }

  function symbolArea() {
    if (innerWidth > 900) return { x: width * 0.745, y: height * 0.5, size: Math.min(width * 0.44, height * 0.86) };
    const room = copy.offsetTop;
    return { x: width / 2, y: room / 2 + 6, size: Math.min(width * 0.8, room * 0.94) };
  }

  function aim(burst) {
    const area = symbolArea();
    const points = pointsFor(shown);
    particles.forEach((p, i) => {
      if (p.dust) {
        // Loose characters stay on the symbol's side, never behind the text.
        p.tx = innerWidth > 900 ? width * (0.52 + p.dust[0] * 0.47) : p.dust[0] * width;
        p.ty = innerWidth > 900 ? p.dust[1] * height : p.dust[1] * (copy.offsetTop - 16);
      } else {
        const [x, y] = points[i % points.length];
        p.tx = area.x + x * area.size;
        p.ty = area.y + y * area.size;
      }
      if (burst && !p.dust) {
        // A short swirl around the centre makes the change of symbol readable.
        const dx = p.x - area.x;
        const dy = p.y - area.y;
        p.vx += -dy * 0.05 + (Math.random() - 0.5) * 9;
        p.vy += dx * 0.05 + (Math.random() - 0.5) * 9;
      }
    });
    if (reducedMotion.matches) particles.forEach((p) => { p.x = p.tx; p.y = p.ty; p.vx = 0; p.vy = 0; });
    wake();
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    for (const p of particles) {
      context.globalAlpha = p.alpha;
      context.drawImage(sprites[p.colour][p.glyph], p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }

  function tick(now) {
    const dt = Math.min((now - previous) / 16.67, 2);
    previous = now;
    let energy = 0;
    const friction = 0.84 ** dt;
    for (const p of particles) {
      p.vx += (p.tx - p.x) * p.pull * dt;
      p.vy += (p.ty - p.y) * p.pull * dt;
      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 120) {
          const force = (1 - distance / 120) * 5 * dt;
          p.vx += (dx / distance) * force;
          p.vy += (dy / distance) * force;
        }
      }
      p.vx *= friction;
      p.vy *= friction;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      energy = Math.max(energy, Math.abs(p.vx) + Math.abs(p.vy));
    }
    draw();
    // Sleep once everything has settled; the next interaction wakes the loop again.
    frame = inView && energy > 0.03 ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (reducedMotion.matches) { draw(); return; }
    if (frame || !inView) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function show(name) {
    const next = SUBJECTS[name] ? name : 'all';
    if (next === shown) return;
    const first = shown === '';
    shown = next;
    stage.dataset.tone = next;
    sprites = spritesFor(next);
    aim(!first);
  }

  function resize() {
    const box = stage.getBoundingClientRect();
    if (Math.round(box.width) === width && Math.round(box.height) === height) return;
    width = Math.round(box.width);
    height = Math.round(box.height);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const wide = innerWidth > 900;
    const count = wide ? 1150 : 620;
    if (particles.length !== count) {
      const scale = wide ? 1 : 0.68;
      particles = Array.from({ length: count }, (_, i) => {
        const dust = i % 24 === 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height * 1.4 - height * 0.2,
          vx: 0,
          vy: 0,
          tx: 0,
          ty: 0,
          pull: 0.012 + Math.random() * 0.03,
          size: (dust ? 26 : 15 + Math.random() * 14) * scale,
          alpha: dust ? 0.22 : 0.95,
          colour: Math.random() < 0.68 ? 0 : Math.random() < 0.6 ? 1 : 2,
          glyph: Math.floor(Math.random() * GLYPHS.length),
          dust: dust && [Math.random(), Math.random()],
        };
      });
    }
    if (shown) aim(false);
  }

  buttons.forEach((button) => {
    button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') show(button.dataset.pick); });
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) show(button.dataset.pick); });
    button.addEventListener('blur', () => show(selected));
  });
  stage.querySelector('.stage-subjects').addEventListener('pointerleave', () => show(selected));
  document.addEventListener('subjectchange', (event) => { selected = event.detail; show(selected); });

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    pointer.active = true;
    wake();
  });
  stage.addEventListener('pointerleave', () => { pointer.active = false; wake(); });

  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView && shown) wake();
  }).observe(stage);

  const start = () => {
    resize();
    show(selected);
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    else addEventListener('resize', resize);
  };
  // Symbols are sampled from the web font, so wait for it, but never for long.
  Promise.race([
    document.fonts?.load(`900 100px ${FONT}`, 'ñ?{}') ?? Promise.resolve(),
    new Promise((resolve) => setTimeout(resolve, 1200)),
  ]).then(start, start);
})();
