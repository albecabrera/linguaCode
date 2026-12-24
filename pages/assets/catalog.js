// Catalog: covers, subject filter and the transition into an exercise.
(() => {
  const filterGroup = document.querySelector('.filter-buttons');
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const stageButtons = [...document.querySelectorAll('[data-pick]')];
  const exerciseCards = [...document.querySelectorAll('.grid article')];
  const library = document.querySelector('#angebote');
  const filterEmpty = document.querySelector('#filter-empty');
  const filterCount = document.querySelector('#filter-count');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.2,.8,.2,1)';

  // What each exercise is about, as a before/after pair shown on its cover.
  const COVERS = {
    'vertretungsstunden/': ['e2', 'e4'],
    'kreuzwortraetsel/': ['E ? G', 'E S G'],
    'advent-calendar/': ['1', '24'],
    'ki8/': ['Daten', 'Muster'],
    'minecraft-adventures/': ['wenn', 'dann'],
    'computerfuehrerschein/': ['Strg + C', 'Strg + V'],
    's/b/': ['asdf', 'jklö'],
    's/a/': ['¡Hola!', '¡Adiós!'],
    's/rc/': ['resumen', 'comentario'],
    'spanisch-tauziehen/': ['la tierra', 'das Land'],
    'adelante2-kahoot/': ['la palabra', 'das Wort'],
    's/z/': ['Z0', 'Z1'],
    's/kara/': ['Baum?', 'drehen'],
    's/v/': ['Eingabe', 'Ausgabe'],
    's/h/': ['Maus', 'App'],
    's/m/': ['¿Lima?', 'Perú'],
    's/c/': ['x = 1', 'x++'],
    's/e/': ['cerrado', 'abierto'],
    's/sp/': ['go', 'went'],
    's/i/': ['hablo', 'hablaba'],
    'brueche/': ['1/2', '3/6'],
    's/q/': ['ggT(12, 18)', '6'],
    's/r/': ['123 : 3', '41'],
    's/pz/': ['91', '7 · 13'],
    'mathe-werkzeugkoffer/': ['7 + 6', '13'],
    's/t/': ['7 · 8', '56'],
    's/y/': ['6 · 9', '54'],
    's/x/': ['KDOOR', 'HALLO'],
    's/j/': ['1 + "1"', '"11"'],
    's/java/': ['println', 'Hallo!'],
    's/p/': ['Panel', 'didáctico'],
  };
  const NOISE = '{}[]()<>=+;:/?¿¡ñß01';

  function decode(node, text) {
    cancelAnimationFrame(node.frame);
    if (reducedMotion.matches) { node.textContent = text; return; }
    const from = [...node.textContent];
    const to = [...text];
    const length = Math.max(from.length, to.length);
    const start = performance.now();
    const step = (now) => {
      const settled = ((now - start) / 420) * (length + 3) - 3;
      let output = '';
      for (let i = 0; i < length; i += 1) {
        if (i <= settled) output += to[i] ?? '';
        else if (i <= settled + 3) output += NOISE[Math.floor(Math.random() * NOISE.length)];
        else output += from[i] ?? '';
      }
      node.textContent = output;
      if (settled < length) node.frame = requestAnimationFrame(step);
      else node.textContent = text;
    };
    node.frame = requestAnimationFrame(step);
  }

  exerciseCards.forEach((card) => {
    card.dataset.tone = card.dataset.subject;
    const title = card.querySelector('h2');
    const marker = document.createElement('span');
    marker.className = 'marker';
    marker.append(...title.childNodes);
    title.append(marker);
    card.querySelector('.preview-svg')?.setAttribute('preserveAspectRatio', 'xMidYMid slice');

    const pair = COVERS[card.querySelector('.actions a')?.getAttribute('href')];
    if (!pair || card.querySelector('.preview-svg, .preview-img')) return;
    const cover = document.createElement('div');
    cover.className = 'cover';
    cover.setAttribute('aria-hidden', 'true');
    cover.style.setProperty('--len', Math.max(...pair.map((text) => text.length)));
    const label = document.createElement('span');
    label.className = 'cover-text';
    label.textContent = pair[0];
    cover.append(label);
    card.prepend(cover);

    const sync = () => {
      const live = card.matches(':hover, :focus-within');
      if (live === card.classList.contains('is-live')) return;
      card.classList.toggle('is-live', live);
      decode(label, pair[live ? 1 : 0]);
    };
    if (matchMedia('(hover: hover)').matches) {
      card.addEventListener('pointerenter', sync);
      card.addEventListener('pointerleave', sync);
      card.addEventListener('focusin', sync);
      card.addEventListener('focusout', () => requestAnimationFrame(sync));
    } else if ('IntersectionObserver' in window) {
      // Touch screens have no hover: show the solution while the card is mid-screen.
      new IntersectionObserver(([entry]) => {
        card.classList.toggle('is-live', entry.isIntersecting);
        decode(label, pair[entry.isIntersecting ? 1 : 0]);
      }, { rootMargin: '-35% 0px -35% 0px' }).observe(cover);
    }
  });

  // Filter
  const pill = document.createElement('span');
  pill.className = 'filter-pill';
  filterGroup.prepend(pill);
  filterGroup.classList.add('has-pill');

  function placePill() {
    const active = filterButtons.find((button) => button.classList.contains('active'));
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.height = `${active.offsetHeight}px`;
    pill.style.transform = `translate(${active.offsetLeft}px,${active.offsetTop}px)`;
  }

  function updateFilterCount(visible, filter) {
    if (filterCount) filterCount.textContent = filter === 'all' ? `${visible} Übungen insgesamt` : `${visible} Übungen in ${filter}`;
  }

  const onScreen = (rect) => rect.bottom > -200 && rect.top < innerHeight + 200;

  function applyFilter(filter) {
    const before = new Map(exerciseCards.filter((card) => !card.hidden).map((card) => [card, card.getBoundingClientRect()]));
    exerciseCards.forEach((card) => card.motion?.cancel());

    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
      if (active) filterGroup.scrollTo({ left: button.offsetLeft - (filterGroup.clientWidth - button.offsetWidth) / 2, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });
    stageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.pick === filter)));
    filterGroup.dataset.tone = filter;
    placePill();

    const visible = exerciseCards.filter((card) => {
      card.hidden = filter !== 'all' && card.dataset.subject !== filter;
      return !card.hidden;
    });
    filterEmpty.hidden = visible.length > 0;
    updateFilterCount(visible.length, filter);
    document.dispatchEvent(new CustomEvent('subjectchange', { detail: filter }));

    if (library.getBoundingClientRect().top < 0) library.scrollIntoView({ behavior: 'instant' });
    if (reducedMotion.matches) return;

    let entering = 0;
    visible.forEach((card) => {
      const last = card.getBoundingClientRect();
      const first = before.get(card);
      if (!onScreen(last)) return;
      if (first && onScreen(first)) {
        const x = first.left - last.left;
        const y = first.top - last.top;
        if (x || y) card.motion = card.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 520, easing: EASE });
      } else {
        card.motion = card.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: Math.min(entering, 8) * 35, easing: EASE, fill: 'backwards' });
        entering += 1;
      }
    });
  }

  filterButtons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
  let pendingScroll;
  stageButtons.forEach((button) => button.addEventListener('click', () => {
    applyFilter(button.dataset.pick);
    clearTimeout(pendingScroll);
    // Leave the glyphs a moment to form the symbol before moving on to the exercises.
    pendingScroll = setTimeout(() => {
      library.focus({ preventScroll: true });
      library.scrollIntoView();
    }, reducedMotion.matches ? 0 : 750);
  }));
  filterGroup.dataset.tone = 'all';
  placePill();
  if ('ResizeObserver' in window) new ResizeObserver(placePill).observe(filterGroup);
  document.fonts?.ready.then(placePill);
  updateFilterCount(exerciseCards.length, 'all');

  // Opening an exercise
  document.querySelectorAll('.grid .actions a').forEach((link) => link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
    event.preventDefault();
    if (document.querySelector('.launch')) return;
    const card = link.closest('article');
    const rect = card.getBoundingClientRect();
    const curtain = document.createElement('div');
    curtain.className = 'launch';
    curtain.dataset.tone = card.dataset.subject;
    curtain.textContent = card.querySelector('h2').textContent;
    document.body.append(curtain);
    curtain.animate([
      { clipPath: `inset(${Math.max(rect.top, 0)}px ${Math.max(innerWidth - rect.right, 0)}px ${Math.max(innerHeight - rect.bottom, 0)}px ${Math.max(rect.left, 0)}px round 20px)` },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
    ], { duration: 460, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' });
    // exercise.js lifts the curtain again on the other side.
    try { sessionStorage.setItem('linguacode-launch', String(Date.now())); } catch { /* Arrival then has no curtain. */ }
    setTimeout(() => { location.href = link.href; }, 440);
    // If navigation is stopped or fails, give the catalog back.
    setTimeout(() => curtain.remove(), 6000);
  }));
  addEventListener('pageshow', (event) => {
    if (event.persisted) document.querySelectorAll('.launch').forEach((curtain) => curtain.remove());
  });
})();
