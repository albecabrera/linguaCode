// Plays the intro as one continuous shot. Every frame is a pure function of the time t, so any moment can be frozen with ?t=<seconds>.
(() => {
  const el = (id) => document.getElementById(id);
  const scene = window.introScene;
  const portal = el('portal');
  try { sessionStorage.setItem('linguacode-intro-seen', '1'); } catch { /* The return URL also prevents a redirect loop. */ }

  el('colour').innerHTML = scene.colour;
  el('plan').innerHTML = scene.plan;
  const foxNode = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  foxNode.innerHTML = scene.fox;
  el('behind').append(foxNode);
  el('film').hidden = false;

  const cameras = [...document.querySelectorAll('.camera')];
  const strokes = [...el('plan').querySelectorAll('path')].map((node) => ({ node, delay: Math.max(0, Math.min(1, (Number(node.dataset.x) + 200) / 2000)) }));
  const crowns = [...document.querySelectorAll('.crown')];
  const clouds = [...document.querySelectorAll('.cloud')];
  const windows = [...document.querySelectorAll('.window')];
  const canvas = el('leaves');
  const context = canvas.getContext('2d');
  const letters = [...document.querySelectorAll('.welcome b')].flatMap((word) => {
    const text = word.textContent;
    word.textContent = '';
    return [...text].map((letter) => {
      const node = document.createElement('i');
      node.textContent = letter;
      word.append(node);
      return node;
    });
  });

  /* ---------- Timing helpers ---------- */
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mix = (a, b, k) => a + (b - a) * k;
  const part = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = (x) => x * x * (3 - 2 * x);
  const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const out = (x) => 1 - (1 - x) ** 3;
  const back = (x) => 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
  const span = (t, a, b, fade = 0.3) => smooth(part(t, a, a + fade)) * (1 - smooth(part(t, b - fade, b)));
  // Damped spring after an impact at time a
  const spring = (t, a, speed = 17, decay = 5) => (t < a ? 0 : Math.exp(-(t - a) * decay) * Math.sin((t - a) * speed));

  const T = { peek: 2.5, jump: 3.75, land: 4.4, tablet: 4.85, think: 5.4, tap: 6.35, solved: 6.6, ask: 7.7, wink: 9.9, hush: 11.3, welcome: 11.5, dive: 14.3, end: 15.7 };
  const FOX_SCALE = 0.8;
  const [seatX, seatY] = scene.seat;
  const tablet = [seatX, seatY - 62 * FOX_SCALE];

  let width = 0;
  let height = 0;
  let fit = 1;
  let portrait = false;
  let camera = { x: 800, y: 450, z: 1 };

  /* ---------- Camera ---------- */
  function shots() {
    const wide = [
      [0, 830, 400, 0.9], [2.4, 800, 440, 0.98], [4.3, 640, 560, 1.4], [7.1, 610, 570, 1.52], [8.2, 690, 560, 1.38], [11.2, 690, 555, 1.42], [12.6, 800, 262, 0.8], [T.dive, 800, 256, 0.79],
    ];
    const tall = [
      [0, 980, 420, 0.92], [2.4, seatX + 50, 470, 1], [4.3, seatX - 6, 590, 1.35], [7.1, seatX, 600, 1.45], [8.2, seatX, 520, 1.25], [11.2, seatX, 516, 1.27], [12.6, seatX + 60, 300, 0.82], [T.dive, seatX + 62, 296, 0.81],
    ];
    return portrait ? tall : wide;
  }
  function cameraAt(t) {
    const keys = shots();
    let i = keys.findIndex((key) => key[0] > t);
    if (i < 0) i = keys.length;
    const a = keys[Math.max(i - 1, 0)];
    const b = keys[Math.min(i, keys.length - 1)];
    const k = a === b ? 1 : smooth(part(t, a[0], b[0]));
    const shot = { x: mix(a[1], b[1], k), y: mix(a[2], b[2], k), z: mix(a[3], b[3], k) };
    const dive = part(t, T.dive, T.end - 0.25);
    if (dive > 0) {
      const target = Math.max(width / (128 * FOX_SCALE), height / (72 * FOX_SCALE)) / fit;
      const z = shot.z * (target / shot.z) ** inOut(dive);
      // Keep the tablet on a straight path to the middle of the screen while zooming.
      const k2 = smooth(clamp(dive * 1.35));
      shot.x = tablet[0] + ((shot.x - tablet[0]) * shot.z * (1 - k2)) / z;
      shot.y = tablet[1] + ((shot.y - tablet[1]) * shot.z * (1 - k2)) / z;
      shot.z = z;
    }
    return shot;
  }
  const toScreen = (x, y) => [width / 2 + (x - camera.x) * camera.z * fit, height / 2 + (y - camera.y) * camera.z * fit];

  /* ---------- Leaves and glyphs ---------- */
  const GLYPHS = [...'abdeghkmnrstwzñßäöüéá¿¡?!{}[]()<>=+;:/*#%&0123456789'];
  const noise = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  function leaf(x, y, size, turn, flip, colour) {
    context.save();
    context.translate(x, y);
    context.rotate(turn);
    context.scale(1, flip);
    context.fillStyle = colour;
    context.beginPath();
    context.moveTo(-size, 0);
    context.quadraticCurveTo(0, -size * 0.85, size, 0);
    context.quadraticCurveTo(0, size * 0.85, -size, 0);
    context.fill();
    context.restore();
  }
  function drawAir(t) {
    context.clearRect(0, 0, width, height);
    const unit = Math.max(width, height) / 1400;
    const visible = smooth(part(t, 2.1, 3.2)) * (1 - part(t, T.dive + 0.2, T.dive + 0.7));
    if (visible > 0) for (let i = 0; i < 38; i += 1) {
      const depth = 0.5 + noise(i, 1);
      const y = ((noise(i, 2) + t * 0.055 * depth) % 1.2) * height - height * 0.1;
      const x = ((noise(i, 3) - t * 0.022 * depth + 2) % 1.1) * width + Math.sin(t * 1.3 + i) * 26 * depth * unit;
      context.globalAlpha = visible;
      leaf(x, y, 9 * depth * unit, t * 0.8 + i, Math.cos(t * (1.2 + noise(i, 4)) + i), scene.leaves[i % scene.leaves.length]);
    }
    // Landing kicks up the leaves lying on the stone.
    const age = t - T.land;
    if (age > 0 && age < 1.3) for (let i = 0; i < 16; i += 1) {
      const angle = Math.PI * (1.08 + 0.84 * noise(i, 5));
      const speed = 170 + 190 * noise(i, 6);
      const [x, y] = toScreen(seatX + Math.cos(angle) * speed * age * (1 - age * 0.25), seatY + Math.sin(angle) * speed * age + 260 * age * age);
      context.globalAlpha = 1 - part(age, 0.8, 1.3);
      leaf(x, y, (6 + 5 * noise(i, 7)) * camera.z * fit, i + age * 7, Math.cos(age * 9 + i), scene.leaves[i % scene.leaves.length]);
    }
    // The dive: characters stream out of the tablet and fill the blue of the start page.
    const flow = part(t, T.dive + 0.5, T.end);
    if (flow > 0) {
      const [cx, cy] = toScreen(...tablet);
      const reach = Math.hypot(width, height) * 0.62;
      const count = Math.min(520, Math.round((width * height) / 2400));
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      for (let i = 0; i < count; i += 1) {
        const k = part(flow, noise(i, 8) * 0.45, 1);
        if (k <= 0) continue;
        const radius = reach * (0.06 + 0.94 * Math.sqrt(noise(i, 9))) * out(k);
        const angle = noise(i, 10) * Math.PI * 2 + (1 - k) * 1.5;
        context.globalAlpha = smooth(clamp(k * 3)) * 0.95;
        context.fillStyle = i % 7 < 4 ? '#ffffff' : i % 7 < 6 ? '#ffd452' : '#7fb2ff';
        context.font = `800 ${Math.max(1, (15 + 17 * noise(i, 11)) * k)}px Recursive, system-ui, sans-serif`;
        context.fillText(GLYPHS[i % GLYPHS.length], cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      }
    }
    context.globalAlpha = 1;
  }

  /* ---------- Fox ---------- */
  const turn = (id, degrees, x, y, extra = '') => el(id).setAttribute('transform', `${extra}rotate(${degrees.toFixed(2)} ${x} ${y})`);
  function word(t) {
    if (t < T.tablet + 0.15) return '';
    const from = 'el zorro';
    const to = 'der Fuchs';
    const k = part(t, T.tap, T.solved + 0.25) * (to.length + 3) - 3;
    if (k <= -3) return from.slice(0, Math.ceil(part(t, T.tablet + 0.15, T.tablet + 0.55) * from.length));
    return [...to].map((letter, i) => (i <= k ? letter : i <= k + 3 ? GLYPHS[Math.floor(noise(i, Math.floor(t * 22)) * GLYPHS.length)] : from[i] ?? '')).join('');
  }
  function drawFox(t) {
    const hidden = 210;
    let lift = hidden;
    if (t >= T.jump) {
      const k = part(t, T.jump, T.land);
      lift = mix(118, 0, k) - Math.sin(k * Math.PI) * 185;
    } else {
      lift = mix(hidden * 1.45, 118, back(part(t, T.peek, T.peek + 0.55))) + Math.sin(part(t, T.jump - 0.28, T.jump) * Math.PI * 0.5) * 34;
    }
    const slot = t < T.jump + 0.13 ? 'behind' : 'onstone';
    if (foxNode.parentNode.id !== slot) el(slot).append(foxNode);
    foxNode.style.display = t < T.peek ? 'none' : '';

    el('fox-tail').style.display = slot === 'behind' ? 'none' : '';
    el('fox-scarf').style.display = t < T.jump ? 'none' : '';

    const stretch = Math.sin(part(t, T.jump, T.land) * Math.PI) * 0.09;
    const squash = spring(t, T.land) * 0.2 + spring(t, T.solved, 15, 5) * 0.05;
    const breath = Math.sin(t * 2.4) * 0.007 * part(t, T.land, T.land + 0.8);
    const sy = 1 + stretch - squash + breath;
    foxNode.setAttribute('transform', `translate(${seatX} ${seatY + lift * 1}) scale(${FOX_SCALE * (2 - sy)} ${FOX_SCALE * sy})`);
    el('fox-shadow').style.opacity = 0.32 * part(t, T.jump + 0.3, T.land);

    const thinking = span(t, T.think, T.tap + 0.1, 0.35);
    const glance = span(t, T.peek + 0.45, T.peek + 0.85, 0.15) * -1 + span(t, T.peek + 0.85, T.jump - 0.15, 0.15);
    const reading = span(t, T.tablet + 0.1, T.think, 0.2) + span(t, T.tap - 0.1, T.solved + 0.1, 0.15);
    const nod = spring(t, T.solved, 13, 3.4) * 7;
    const winking = span(t, T.wink, T.wink + 0.85, 0.12);
    const proud = span(t, T.wink - 0.1, T.hush, 0.3);
    const upward = span(t, T.welcome + 0.1, T.dive + 0.3, 0.5);
    turn('fox-head', thinking * 11 - winking * 7 + glance * 6 + Math.sin(t * 1.5) * 0.8, 0, -120, `translate(${glance * 7} ${reading * 4 + nod - proud * 3 - 21}) `);
    const twitch = spring(t, 5.05, 30, 7) + spring(t, 8.9, 30, 7) + spring(t, T.solved, 24, 5);
    turn('ear-left', -twitch * 9 - thinking * 7 + spring(t, T.land, 18, 5) * 16, -44, -226);
    turn('ear-right', twitch * 7 + spring(t, T.land, 18, 5) * -16, 44, -226);
    turn('fox-tail', Math.sin(t * 2.1) * 3.5 + proud * Math.sin(t * 9) * 5 + spring(t, T.land, 11, 3) * -16, -36, -28);
    el('fox-scarf').setAttribute('transform', `translate(0 ${spring(t, T.land + 0.05, 15, 5) * 9})`);

    const blink = [3.05, 5.2, 7.25, 8.6, 11.7, 13.1].reduce((k, at) => Math.max(k, Math.sin(part(t, at, at + 0.17) * Math.PI)), 0);
    const open = (1 - blink * 0.92).toFixed(3);
    const look = `translate(${(glance * 5 + thinking * 4).toFixed(1)} ${(reading * 5 - thinking * 5 - upward * 4).toFixed(1)}) translate(0 -184) scale(1 ${open}) translate(0 184)`;
    el('eyes').setAttribute('transform', look);
    el('eye-right').style.opacity = winking > 0.5 ? 0 : 1;
    el('wink').style.opacity = winking > 0.5 ? 1 : 0;
    el('brows').setAttribute('transform', `translate(0 ${-thinking * 6 - proud * 5 - upward * 4 + reading * 2})`);
    const talking = t > T.ask + 0.2 && t < T.ask + 2 ? Math.max(0, Math.sin(t * 17)) * 0.95 : 0;
    el('mouth-open').style.opacity = Math.max(talking, proud, span(t, T.solved, T.solved + 0.8, 0.12)) > 0.35 ? 1 : 0;

    const show = back(part(t, T.tablet, T.tablet + 0.45));
    const tap = Math.sin(part(t, T.tap - 0.12, T.tap + 0.16) * Math.PI);
    el('fox-tablet').setAttribute('transform', `translate(0 ${mix(60, 0, show)}) translate(0 -60) rotate(${mix(-14, 0, show) + tap * 1.5}) scale(${t < T.tablet ? 0 : mix(0.4, 1, show)}) translate(0 60)`);
    el('paw-right').setAttribute('transform', `translate(${-tap * 36} ${tap * 10}) rotate(${-tap * 18} 78 -66)`);
    const blue = part(t, T.dive - 0.35, T.dive + 0.05);
    el('screen').setAttribute('fill', `rgb(${mix(255, 23, blue)} ${mix(250, 37, blue)} ${mix(240, 84, blue)})`);
    el('word').textContent = word(t);
    el('word').style.opacity = el('underline').style.opacity = 1 - blue;
    el('underline').setAttribute('transform', `scale(${t < T.tap ? part(t, T.tablet + 0.5, T.tablet + 0.8) : back(part(t, T.solved, T.solved + 0.4))} 1)`);
    el('underline').setAttribute('fill', t < T.solved ? '#ffd452' : '#16a37b');
    return lift;
  }

  /* ---------- Speech ---------- */
  const speech = el('speech');
  const LINE = 'Was glaubt ihr, warum Füchse so schlau sind? Wir üben!';
  let sound = 'speechSynthesis' in window;
  let spoken = false;
  let now = 0;
  function showSound() { speech.textContent = sound ? 'Ton aus' : 'Ton an'; }
  function speak() {
    const voice = new SpeechSynthesisUtterance(LINE);
    voice.lang = 'de-DE';
    voice.rate = 1.02;
    // Browsers may block speech until the first click; then offer to switch it on.
    voice.onerror = (event) => { if (event.error === 'not-allowed') { sound = false; showSound(); } };
    speechSynthesis.speak(voice);
  }
  if (!sound) speech.hidden = true;
  speech.addEventListener('click', () => {
    sound = !sound;
    showSound();
    speechSynthesis.cancel();
    if (sound && now > T.ask && now < T.wink) speak();
  });
  showSound();
  addEventListener('pagehide', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });

  /* ---------- One frame ---------- */
  function render(t) {
    now = t;
    camera = cameraAt(t);
    const move = `translate(${800 - camera.x * camera.z} ${450 - camera.y * camera.z}) scale(${camera.z})`;
    cameras.forEach((node) => node.setAttribute('transform', move));

    // Blueprint, then colour spreads from the spot where the fox will appear.
    const planning = t < 3;
    el('plan').style.display = planning ? '' : 'none';
    if (planning) strokes.forEach(({ node, delay }) => {
      node.style.strokeDasharray = 1;
      node.style.strokeDashoffset = 1 - inOut(part(t, 0.1 + delay * 0.7, 1.1 + delay * 0.7));
    });
    const wash = inOut(part(t, 1.35, 2.75));
    const [ox, oy] = toScreen(seatX, seatY - 60);
    const far = Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy));
    el('colour').style.clipPath = wash >= 1 ? 'none' : `circle(${(wash * far * 1.02).toFixed(1)}px at ${ox.toFixed(1)}px ${oy.toFixed(1)}px)`;

    if (t < T.dive + 0.7) {
      crowns.forEach((node, i) => node.setAttribute('transform', `rotate(${(Math.sin(t * 0.9 + i * 1.7) * 0.7).toFixed(2)} ${node.dataset.x} ${node.dataset.y})`));
      clouds.forEach((node) => node.setAttribute('transform', `translate(${(-t * 5 * node.dataset.speed).toFixed(1)} 0)`));
      if (t < 5.5) windows.forEach((node, i) => { node.style.opacity = 0.92 * smooth(part(t, 2.5 + noise(i, 12) * 2.2, 2.7 + noise(i, 12) * 2.2)); });
    }

    drawFox(t);
    drawAir(t);

    const asking = t < T.solved;
    const mark = el('mark');
    const markIn = asking ? back(part(t, T.think, T.think + 0.35)) * (1 - part(t, T.tap - 0.05, T.tap + 0.12)) : back(part(t, T.solved, T.solved + 0.35)) * (1 - part(t, T.ask - 0.25, T.ask - 0.05));
    const [mx, my] = toScreen(seatX + 126, seatY - 272);
    mark.textContent = asking ? '?' : '✓';
    mark.classList.toggle('right', !asking);
    mark.style.opacity = markIn > 0.02 ? 1 : 0;
    mark.style.transform = `translate(${Math.min(mx, width - 54)}px,${Math.max(my, 54)}px) scale(${Math.max(markIn, 0)}) rotate(${asking ? Math.sin(t * 4) * 8 : 0}deg)`;

    const bubble = el('bubble');
    const bubbleIn = back(part(t, T.ask, T.ask + 0.4)) * (1 - smooth(part(t, T.hush - 0.25, T.hush)));
    const box = { w: bubble.offsetWidth, h: bubble.offsetHeight };
    const [bx, by] = portrait ? [(width - box.w) / 2, toScreen(seatX, seatY - 275)[1] - box.h - 26] : [toScreen(seatX + 134, 0)[0], toScreen(0, seatY - 128)[1] - box.h];
    bubble.style.opacity = bubbleIn > 0.02 ? 1 : 0;
    bubble.style.transform = `translate(${bx}px,${Math.max(by, 16)}px) scale(${Math.max(bubbleIn, 0.01)})`;
    const punch = part(t, T.wink, T.wink + 0.4);
    const answer = el('answer');
    answer.style.opacity = punch;
    answer.style.height = `${out(punch) * 1.25}em`;
    answer.style.transform = `translateY(${(1 - back(punch)) * 24}px)`;

    const leave = smooth(part(t, T.dive - 0.15, T.dive + 0.3));
    letters.forEach((node, i) => {
      const k = part(t, T.welcome + i * 0.035, T.welcome + i * 0.035 + 0.6);
      node.style.opacity = smooth(clamp(k * 2)) * (1 - leave);
      node.style.transform = `translate(${(1 - out(k)) * (noise(i, 13) - 0.5) * 160}px,${-(1 - back(k)) * 130 - leave * 60}px) rotate(${(1 - back(k)) * (noise(i, 14) - 0.5) * 120}deg)`;
    });
    el('subline').style.opacity = smooth(part(t, T.welcome + 1, T.welcome + 1.5)) * (1 - leave);

    if (sound && !spoken && t >= T.ask + 0.1 && !frozen) { spoken = true; speak(); }
  }

  /* ---------- Playback ---------- */
  function resize() {
    width = innerWidth;
    height = el('film').clientHeight;
    fit = Math.max(width / 1600, height / 900);
    portrait = width <= height;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  const frozenAt = new URLSearchParams(location.search).get('t');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frozen = frozenAt !== null || still;
  resize();
  addEventListener('resize', () => { resize(); if (frozen) render(now); });

  if (frozen) {
    // Reduced motion: the finished picture, and the visitor decides when to go on.
    if (still) { portal.textContent = 'Weiter zu LinguaCode'; speech.hidden = true; }
    render(frozenAt !== null ? Number(frozenAt) : 13.4);
    document.fonts?.ready.then(() => render(now));
    return;
  }
  let t = 0;
  let last;
  let left = false;
  function play(time) {
    // Counting frames instead of wall-clock time pauses the film in a background tab.
    t += Math.min((time - (last ?? time)) / 1000, 0.05);
    last = time;
    render(Math.min(t, T.end));
    if (t < T.end) requestAnimationFrame(play);
    else if (!left) { left = true; location.replace(portal.href); }
  }
  portal.addEventListener('click', () => { left = true; });
  render(0);
  Promise.race([document.fonts?.load('800 20px Recursive') ?? Promise.resolve(), new Promise((done) => setTimeout(done, 1200))]).then(() => requestAnimationFrame(play), () => requestAnimationFrame(play));
})();
