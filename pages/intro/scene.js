// The ESG school yard as a layered vector illustration.
// Everything is placed in metres and projected through one camera, so building, stones and trees share the same perspective.
(() => {
  const FOCAL = 1000;
  const HORIZON = 540;
  const EYE = 2.4;
  const project = (x, y, z) => [800 + (FOCAL * x) / z, HORIZON - (FOCAL * (y - EYE)) / z];
  const n = (value) => Math.round(value * 10) / 10;
  const poly = (points) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
  const fill = (d, colour, extra = '') => `<path d="${d}" fill="${colour}" ${extra}/>`;

  // Seeded, so the drawing is identical on every visit.
  const random = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const LEAVES = ['#f2a02e', '#e2701f', '#ffc94a', '#c64f22', '#f7b84b'];
  const lines = [];
  const sketch = (points, close = true) => lines.push({ d: `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}${close ? 'Z' : ''}`, x: points[0][0] });

  /* ---------- Building ---------- */
  function wall([ax, az], [bx, bz]) {
    const length = Math.hypot(bx - ax, bz - az);
    const at = (s, h) => project(ax + ((bx - ax) * s) / length, h, az + ((bz - az) * s) / length);
    return { length, at, quad: (s0, s1, h0, h1) => [at(s0, h0), at(s1, h0), at(s1, h1), at(s0, h1)] };
  }

  function facade(side, { paint, height, start, bays, bay, panes, seed, glass, lit }) {
    const rnd = random(seed);
    const { quad, at, length } = side;
    let out = fill(poly(quad(0, length, 0, height)), paint);
    sketch(quad(0, length, 0, height));
    out += fill(poly(quad(0, length, 0, 0.4)), '#8d92a8');
    out += fill(poly(quad(0, length, height - 0.5, height - 0.32)), '#17255422');
    out += fill(poly(quad(-0.12, length, height - 0.32, height)), '#33406a');
    out += fill(poly(quad(-0.12, length, height - 0.06, height)), '#8f9cc4');
    const windows = [];
    for (let floor = 0; floor < 3; floor += 1) {
      const low = 0.95 + floor * 3.75;
      const high = low + 2.15;
      const end = Math.min(start + bays * bay, length);
      out += fill(poly(quad(start - 0.12, end, low - 0.42, low - 0.12)), '#17255418');
      out += fill(poly(quad(start - 0.18, end, low - 0.14, low)), '#ffffff');
      out += fill(poly(quad(start, end, low, high)), '#1b2748');
      sketch(quad(start, end, low, high));
      let main = '';
      let bright = '';
      let sheen = '';
      let lamps = '';
      let transoms = '';
      for (let b = 0; b < bays; b += 1) {
        const from = start + b * bay + 0.34;
        const step = (bay - 0.5) / panes;
        sketch([at(from - 0.2, low), at(from - 0.2, high)], false);
        for (let p = 0; p < panes; p += 1) {
          const s0 = from + p * step;
          const s1 = s0 + step - 0.1;
          if (s1 > length) continue;
          const shape = poly(quad(s0, s1, low + 0.1, high - 0.1));
          if (rnd() < 0.3) bright += shape; else main += shape;
          if (rnd() < lit) windows.push(`<path class="window" d="${shape}" fill="${rnd() < 0.5 ? '#ffd98a' : '#ffc766'}" opacity="0"/>`);
          if (rnd() < 0.55) {
            const k = s0 + (s1 - s0) * rnd() * 0.4;
            sheen += poly([at(k, low + 0.1), at(k + 0.3, low + 0.1), at(Math.min(k + 0.75, s1), high - 0.1), at(Math.min(k + 0.45, s1), high - 0.1)]);
          }
          if (rnd() < 0.35) lamps += poly([at(s0 + 0.15, high - 0.62), at(s1 - 0.15, high - 0.78), at(s1 - 0.15, high - 0.7), at(s0 + 0.15, high - 0.54)]);
          transoms += poly(quad(s0, s1, high - 0.58, high - 0.5));
        }
      }
      out += fill(main, glass) + fill(bright, '#a9cdf0') + fill(lamps, '#fff3cf') + `<g class="windows">${windows.splice(0).join('')}</g>`;
      out += fill(sheen, '#ffffff', 'opacity=".2"') + fill(transoms, '#1b2748');
      out += fill(poly(quad(start, end, high - 0.24, high)), '#0c1536', 'opacity=".55"');
    }
    return out;
  }

  function tower() {
    const side = wall([-17.6, 30.6], [-12, 30.2]);
    const { quad, at, length } = side;
    let out = fill(poly(quad(0, length, 0, 11.7)), '#d99a2b');
    let dark = '';
    let light = '';
    for (let s = 0; s < length; s += 0.36) {
      dark += poly(quad(s, s + 0.12, 0, 11.7));
      light += poly(quad(s + 0.12, s + 0.2, 0, 11.7));
    }
    out += fill(dark, '#b0741a') + fill(light, '#f0b84c');
    out += fill(poly(quad(-0.05, length, 11.5, 11.75)), '#33406a');
    out += fill(poly(quad(2.9, 5, 0, 10.4)), '#1b2748') + fill(poly(quad(3.02, 4.88, 0.1, 10.28)), 'url(#stairGlass)');
    let stairs = '';
    let rails = '';
    for (let f = 0; f < 3; f += 1) {
      const h = 0.3 + f * 3.4;
      stairs += poly([at(3.05, h), at(4.86, h + 2.5), at(4.86, h + 2.9), at(3.05, h + 0.4)]);
      rails += `M${at(3.05, h + 1.35).map(n).join(' ')}L${at(4.86, h + 3.85).map(n).join(' ')}`;
      out += '';
    }
    out += fill(stairs, '#eef1fa', 'opacity=".85"') + `<path d="${rails}" stroke="#1b2748" stroke-width="2" fill="none"/>`;
    for (const h of [3.4, 6.8]) out += fill(poly(quad(2.9, 5, h, h + 0.16)), '#1b2748');
    out += fill(poly(quad(3.92, 4, 0, 10.4)), '#1b2748');
    sketch(quad(0, length, 0, 11.7));
    sketch(quad(2.9, 5, 0, 10.4));
    for (let s = 0.7; s < 2.9; s += 0.72) sketch([at(s, 0), at(s, 11.7)], false);
    // Shadow of the main building's edge
    return out + fill(poly(quad(length - 0.55, length, 0, 11.7)), '#5b3208', 'opacity=".35"');
  }

  /* ---------- Trees ---------- */
  function grow(seed, height, depth) {
    const rnd = random(seed);
    const levels = Array.from({ length: depth + 1 }, () => []);
    const leaves = [];
    const branch = (x, y, angle, length, level) => {
      const x2 = x + Math.sin(angle) * length;
      const y2 = y + Math.cos(angle) * length;
      levels[level].push([x, y, x2, y2]);
      if (level >= depth - 2) for (let i = 0; i < (level === depth ? 5 : 2); i += 1) {
        const k = rnd();
        leaves.push([x + (x2 - x) * k + (rnd() - 0.5) * height * 0.08, y + (y2 - y) * k + (rnd() - 0.5) * height * 0.08]);
      }
      if (level === depth) return;
      const count = level === 0 ? 4 : rnd() < 0.45 ? 3 : 2;
      for (let i = 0; i < count; i += 1) {
        const spread = (i / (count - 1) - 0.5) * (level === 0 ? 1.7 : 1.15);
        const from = level === 0 ? 0.72 + 0.28 * rnd() : 1;
        branch(x + (x2 - x) * from, y + (y2 - y) * from, angle * 0.75 + spread + (rnd() - 0.5) * 0.35, length * (level === 0 ? 0.42 : 0.74 + rnd() * 0.12), level + 1);
      }
    };
    branch(0, 0, 0.02, height * 0.42, 0);
    return { levels, leaves, rnd };
  }

  function tree(x, z, height, seed, { depth = 5, leaf = 0.17, stakes = false, name = '' } = {}) {
    const { levels, leaves, rnd } = grow(seed, height, depth);
    const [bx, by] = project(x, 0, z);
    const scale = FOCAL / z;
    const at = (tx, ty) => [bx + tx * scale, by - ty * scale];
    const segment = ([x1, y1, x2, y2]) => `M${at(x1, y1).map(n).join(' ')}L${at(x2, y2).map(n).join(' ')}`;
    const trunk = height * 0.036 * scale;
    let crown = '';
    let wood = '';
    levels.forEach((list, level) => {
      if (level) wood += `<path d="${list.map(segment).join('')}" stroke="#4b2f3a" stroke-width="${n(Math.max(trunk * 0.62 ** level, 1.1))}" stroke-linecap="round" fill="none"/>`;
    });
    const byColour = LEAVES.map(() => '');
    leaves.forEach(([lx, ly]) => {
      const [px, py] = at(lx, ly);
      const size = leaf * scale * (0.7 + rnd() * 0.7);
      const angle = rnd() * Math.PI;
      const dx = Math.cos(angle) * size;
      const dy = Math.sin(angle) * size;
      const w = 0.42;
      byColour[Math.floor(rnd() * LEAVES.length)] += `M${n(px - dx)} ${n(py - dy)}Q${n(px - dy * w * 2)} ${n(py + dx * w * 2)} ${n(px + dx)} ${n(py + dy)}Q${n(px + dy * w * 2)} ${n(py - dx * w * 2)} ${n(px - dx)} ${n(py - dy)}Z`;
    });
    crown = byColour.map((d, i) => (i === 3 ? '' : fill(d, LEAVES[i]))).join('');
    const back = fill(byColour[3], LEAVES[3]);
    const [tx, ty] = at(levels[0][0][2], levels[0][0][3]);
    const stem = `<path d="M${n(bx - trunk * 0.62)} ${n(by)}Q${n(bx - trunk * 0.4)} ${n(by - trunk * 2)} ${n(tx - trunk * 0.32)} ${n(ty)}L${n(tx + trunk * 0.32)} ${n(ty)}Q${n(bx + trunk * 0.4)} ${n(by - trunk * 2)} ${n(bx + trunk * 0.62)} ${n(by)}Z" fill="#5d3b42"/><path d="M${n(bx + trunk * 0.12)} ${n(by)}L${n(tx + trunk * 0.08)} ${n(ty)}L${n(tx + trunk * 0.32)} ${n(ty)}Q${n(bx + trunk * 0.4)} ${n(by - trunk * 2)} ${n(bx + trunk * 0.62)} ${n(by)}Z" fill="#8a5a4c"/>`;
    sketch([[bx, by], [tx, ty]], false);
    for (const s of levels[1]) sketch([at(s[0], s[1]), at(s[2], s[3])], false);
    let support = '';
    if (stakes) {
      const post = (px) => fill(poly([at(px, 0), at(px + 0.09, 0), at(px + 0.09, 1.5), at(px, 1.5)]), '#c98f4a') + fill(poly([at(px + 0.06, 0), at(px + 0.09, 0), at(px + 0.09, 1.5), at(px + 0.06, 1.5)]), '#e9b873');
      support = post(-0.5) + post(0.42) + fill(poly([at(-0.6, 1.24), at(0.6, 1.24), at(0.6, 1.4), at(-0.6, 1.4)]), '#dda55c');
    }
    // Long shadow, cast away from the low sun on the right
    let shadow = '';
    const cast = ([x1, y1, x2, y2]) => `M${project(x + x1 - y1 * 1.25, 0, z + y1 * 0.16).map(n).join(' ')}L${project(x + x2 - y2 * 1.25, 0, z + y2 * 0.16).map(n).join(' ')}`;
    levels.slice(0, 4).forEach((list, level) => { shadow += `<path d="${list.map(cast).join('')}" stroke-width="${n(Math.max(trunk * 0.8 * 0.7 ** level, 2))}"/>`; });
    return {
      shadow: `<g stroke="#6d4a72" stroke-linecap="round" fill="none" opacity=".26">${shadow}</g>`,
      body: `<g>${stem}<g class="crown" data-x="${n(tx)}" data-y="${n(ty)}" data-tree="${name}">${back}${wood}${crown}</g>${support}</g>`,
    };
  }

  function wallShadow(side, s0, seed, height) {
    const { levels } = grow(seed, height, 5);
    return `<g stroke="#a99bc4" stroke-linecap="round" fill="none" opacity=".2">${levels.map((list, level) => `<path stroke-width="${n(Math.max(11 * 0.62 ** level, 1.6))}" d="${list.map(([x1, y1, x2, y2]) => `M${side.at(s0 + x1 + y1 * 0.25, y1).map(n).join(' ')}L${side.at(s0 + x2 + y2 * 0.25, y2).map(n).join(' ')}`).join('')}"/>`).join('')}</g>`;
  }

  /* ---------- Yard ---------- */
  const RING = { z: 13.4, open: 38 };

  function paving() {
    const rnd = random(11);
    const tones = ['#8b93b4', '#9aa1bf', '#a9adc6', '#b7b2c4', '#7f88ab'];
    const paths = tones.map(() => '');
    const inside = (x, z) => Math.hypot(x, z - RING.z) < 4.2 || (z < RING.z - 2 && Math.abs(x) < 3.05 + (9 - z) * 0.06);
    for (let z = 4.6, row = 0; z < 17.6; row += 1) {
      const dz = 0.3 + z * 0.012;
      for (let x = -4.4 + (row % 2) * 0.26 + rnd() * 0.1; x < 4.4;) {
        const w = 0.42 + rnd() * 0.24;
        if (inside(x + w / 2, z + dz / 2)) {
          const g = 0.028;
          const c = 0.07;
          paths[Math.floor(rnd() * tones.length)] += poly([[x + g + c, z + g], [x + w - g - c, z + g], [x + w - g, z + g + c], [x + w - g, z + dz - g - c], [x + w - g - c, z + dz - g], [x + g + c, z + dz - g], [x + g, z + dz - g - c], [x + g, z + g + c]].map(([px, pz]) => project(px, 0, pz)));
        }
        x += w;
      }
      z += dz;
    }
    const circle = Array.from({ length: 48 }, (_, i) => project(4.3 * Math.sin((i / 48) * 2 * Math.PI), 0, RING.z + 4.3 * Math.cos((i / 48) * 2 * Math.PI)));
    const path = [project(-3.4, 0, 4.4), project(3.4, 0, 4.4), project(3.1, 0, 10.6), project(-3.1, 0, 10.6)];
    return fill(poly(circle), '#6a7196') + fill(poly(path), '#6a7196') + paths.map((d, i) => fill(d, tones[i])).join('');
  }

  function ring() {
    const rnd = random(5);
    const blocks = [];
    const tier = (r0, r1, h, base, step) => {
      const from = RING.open;
      const to = 360 - RING.open;
      const count = Math.round((to - from) / step);
      for (let i = 0; i < count; i += 1) {
        const gap = 0.35;
        const a0 = ((from + ((to - from) * i) / count + gap) * Math.PI) / 180;
        const a1 = ((from + ((to - from) * (i + 1)) / count - gap) * Math.PI) / 180;
        const p = (r, a, y) => project(r * Math.sin(a), y, RING.z - r * Math.cos(a));
        const mid = (a0 + a1) / 2;
        const top = h + (rnd() - 0.5) * 0.05;
        const tint = rnd();
        const stone = (light) => {
          const l = light + (tint - 0.5) * 7;
          return `hsl(${228 + tint * 14} ${17 - light * 0.08}% ${n(l)}%)`;
        };
        const nx = Math.sin(mid);
        const nz = -Math.cos(mid);
        const px = r1 * nx;
        const pz = RING.z + r1 * nz;
        let art = '';
        const face = (points, light) => { art += `<path d="${poly(points)}" fill="${stone(light)}" stroke="${stone(light)}" stroke-width="3" stroke-linejoin="round"/>`; };
        const speckle = (r, dark) => {
          let d = '';
          for (let k = 0; k < 7; k += 1) {
            const a = a0 + (a1 - a0) * (0.12 + rnd() * 0.76);
            const y = base + (top - base) * (0.1 + rnd() * 0.8);
            const [sx, sy] = p(r, a, y);
            const size = 1.5 + rnd() * 4;
            d += `M${n(sx - size)} ${n(sy)}l${n(size)} ${n(-size * 0.6)}l${n(size)} ${n(size * 0.5)}l${n(-size * 0.8)} ${n(size * 0.6)}Z`;
          }
          art += fill(d, dark ? '#2c3558' : '#e6b45e', `opacity="${dark ? 0.22 : 0.5}"`);
        };
        const inward = -(nx * -r0 * nx) + nz * (RING.z + r0 * nz); // > 0 when the inner side faces the viewer
        const lightOf = (x, z) => 47 + x * 12 - z * 7;
        if (inward > 0) { face([p(r0, a0, base), p(r0, a1, base), p(r0, a1, top), p(r0, a0, top)], lightOf(-nx, -nz)); speckle(r0, true); speckle(r0, false); }
        if (px * nx + pz * nz < 0) { face([p(r1, a0, base), p(r1, a1, base), p(r1, a1, top), p(r1, a0, top)], lightOf(nx, nz)); speckle(r1, true); speckle(r1, false); }
        if (i === 0) { face([p(r0, a0, base), p(r1, a0, base), p(r1, a0, top), p(r0, a0, top)], 42); }
        if (i === count - 1) { face([p(r0, a1, base), p(r1, a1, base), p(r1, a1, top), p(r0, a1, top)], 56); }
        const lid = [p(r0, a0, top), p(r0, a1, top), p(r1, a1, top), p(r1, a0, top)];
        face(lid, 80);
        sketch(lid);
        blocks.push({ z: RING.z + ((r0 + r1) / 2) * nz, art, front: i >= count - 2 });
      }
    };
    tier(5, 5.95, 0.98, 0, 9.6);
    tier(4.15, 5, 0.5, 0, 11);
    blocks.sort((a, b) => b.z - a.z);
    const shadow = [];
    for (let a = RING.open; a <= 360 - RING.open; a += 6) shadow.push(project(6 * Math.sin((a * Math.PI) / 180) - 1.1, 0, RING.z - 6 * Math.cos((a * Math.PI) / 180) + 0.15));
    for (let a = 360 - RING.open; a >= RING.open; a -= 6) shadow.push(project(4.2 * Math.sin((a * Math.PI) / 180) - 0.75, 0, RING.z - 4.2 * Math.cos((a * Math.PI) / 180) + 0.1));
    return {
      shadow: fill(poly(shadow), '#5a3d6b', 'opacity=".28"'),
      back: blocks.filter((b) => !b.front).map((b) => b.art).join(''),
      front: blocks.filter((b) => b.front).map((b) => b.art).join(''),
    };
  }

  function bush(x, z, width, seed) {
    const rnd = random(seed);
    const scale = FOCAL / z;
    const [bx, by] = project(x, 0, z);
    return ['#7d2f36', '#a8452f', '#cc6a35'].map((colour, layer) => {
      let d = '';
      for (let i = 0; i < 26; i += 1) {
        const k = rnd() * 2 - 1;
        const px = bx + k * width * scale * 0.5;
        const h = (1 - k * k * 0.7) * (0.95 - layer * 0.2) * scale * (0.6 + rnd() * 0.5);
        const lean = k * 14 + (rnd() - 0.5) * 12;
        d += `M${n(px - 5)} ${n(by)}Q${n(px + lean * 0.3)} ${n(by - h * 0.6)} ${n(px + lean)} ${n(by - h)}Q${n(px + lean * 0.3 + 8)} ${n(by - h * 0.5)} ${n(px + 6)} ${n(by)}Z`;
      }
      return fill(d, colour);
    }).join('');
  }

  const cloud = (x, y, s, name) => `<g class="cloud" data-speed="${name}"><path transform="translate(${x} ${y}) scale(${s})" fill="#fff" d="M-150 30C-190 30-190-14-146-14C-140-52-84-60-62-32C-46-84 40-84 52-30C80-52 128-36 122-4C168-8 172 30 136 30Z"/><path transform="translate(${x} ${y}) scale(${s})" fill="#d6e4fb" d="M-150 30C-172 30-182 16-176 4C-150 20-90 14-40 18C20 22 90 16 152 12C154 22 148 30 136 30Z"/></g>`;

  /* ---------- Fox ---------- */
  const FOX = `
  <g id="fox-tail"><path fill="#d9581f" d="M-34-6C-112 18-196-10-196-86C-196-134-166-160-138-168C-148-132-128-114-106-100C-76-82-60-62-34-52Z"/><path fill="#ee7a35" d="M-34-26C-104-20-168-40-180-100C-178-136-160-156-138-168C-148-132-128-114-106-100C-76-82-60-62-34-52Z"/><path fill="#fff3e0" d="M-190-112C-184-146-162-162-138-168C-146-142-138-126-126-114C-138-122-146-118-150-106C-160-118-172-120-190-112Z"/></g>
  <g id="fox-body">
    <path fill="#d9581f" d="M-40-140C-66-104-78-46-70-2L70-2C78-46 66-104 40-140Z"/>
    <path fill="#ee7a35" d="M-6-140C-10-90-10-40-6-2L70-2C78-46 66-104 40-140Z"/>
    <path fill="#fff3e0" d="M-26-136C-34-104-36-60-24-20L24-20C36-60 34-104 26-136Z"/>
    <ellipse cx="-54" cy="-22" rx="30" ry="24" fill="#c84c19"/><ellipse cx="54" cy="-22" rx="30" ry="24" fill="#f28a45"/>
    <path fill="#452436" d="M-84 4C-86-16-62-20-46-14C-32-10-28 4-34 8L-76 8C-82 8-84 8-84 4Z"/><path fill="#5a3044" d="M84 4C86-16 62-20 46-14C32-10 28 4 34 8L76 8C82 8 84 8 84 4Z"/>
  </g>
  <g id="fox-arms"><path id="arm-left" fill="none" stroke="#c84c19" stroke-width="27" stroke-linecap="round" d="M-46-116C-74-100-84-80-76-58"/><path id="arm-right" fill="none" stroke="#f28a45" stroke-width="27" stroke-linecap="round" d="M46-116C74-100 84-80 76-58"/></g>
  <g id="fox-tablet"><rect x="-80" y="-112" width="160" height="104" rx="13" fill="#0c1536"/><rect x="-80" y="-112" width="160" height="100" rx="13" fill="#2a3a72"/><rect x="-71" y="-103" width="142" height="82" rx="6" fill="#fffaf0" id="screen"/><text id="word" x="0" y="-55" text-anchor="middle" font-size="22.5" font-weight="800" fill="#172554"></text><rect id="underline" x="-50" y="-41" width="100" height="5" rx="2.5" fill="#ffd452"/></g>
  <path id="paw-left" fill="#452436" d="M-100-58C-102-74-86-80-75-73C-66-67-67-47-77-43C-89-38-98-44-100-58Z"/><path id="paw-right" fill="#5a3044" d="M100-58C102-74 86-80 75-73C66-67 67-47 77-43C89-38 98-44 100-58Z"/>
  <g id="fox-scarf"><path fill="#1463b5" d="M-50-146C-30-128 30-128 50-146C62-134 58-118 46-112C20-100-20-100-46-112C-58-118-62-134-50-146Z"/><path fill="#0f4f94" d="M-50-146C-30-128-10-130 0-130L0-103C-20-102-36-106-46-112C-58-118-62-134-50-146Z"/><path fill="#ffd452" d="M22-131l13-5l5 26l-12 5zM-36-136l12 5l-4 26l-12-5z"/></g>
  <g id="fox-head">
    <g id="ear-left"><path fill="#d9581f" d="M-74-196C-90-246-84-290-66-306C-40-292-18-264-8-232Z"/><path fill="#452436" d="M-74-262C-76-284-72-298-66-306C-54-299-43-289-34-277C-48-278-62-272-74-262Z"/><path fill="#8f3a24" d="M-62-214C-70-240-68-256-60-270C-44-260-32-246-26-230Z"/></g>
    <g id="ear-right"><path fill="#ee7a35" d="M74-196C90-246 84-290 66-306C40-292 18-264 8-232Z"/><path fill="#5a3044" d="M74-262C76-284 72-298 66-306C54-299 43-289 34-277C48-278 62-272 74-262Z"/><path fill="#b04a28" d="M62-214C70-240 68-256 60-270C44-260 32-246 26-230Z"/></g>
    <path fill="#ee7a35" d="M0-250C44-250 76-230 82-194C90-178 102-168 112-162C96-154 80-150 68-138C50-118 24-104 0-100C-24-104-50-118-68-138C-80-150-96-154-112-162C-102-168-90-178-82-194C-76-230-44-250 0-250Z"/>
    <path fill="#d9581f" d="M0-250C-14-222-16-196-12-172C-40-190-80-186-100-168L-112-162C-102-168-90-178-82-194C-76-230-44-250 0-250Z"/>
    <path fill="#fff3e0" d="M112-162C84-180 54-176 38-162C28-152 16-150 12-168C10-184 6-196 0-204C-6-196-10-184-12-168C-16-150-28-152-38-162C-54-176-84-180-112-162C-96-154-80-150-68-138C-50-118-24-104 0-100C24-104 50-118 68-138C80-150 96-154 112-162Z"/>
    <path fill="#f3d6bd" d="M-112-162C-96-154-80-150-68-138C-50-118-24-104 0-100C24-104 50-118 68-138C46-126 22-118 0-116C-30-118-70-136-112-162Z"/>
    <g id="eyes"><g id="eye-left"><ellipse cx="-37" cy="-184" rx="9.5" ry="12.5" fill="#2a1630"/><circle cx="-33.5" cy="-189" r="3.6" fill="#fff"/></g><g id="eye-right"><ellipse cx="37" cy="-184" rx="9.5" ry="12.5" fill="#2a1630"/><circle cx="40.5" cy="-189" r="3.6" fill="#fff"/></g></g>
    <path id="wink" d="M25-183Q37-195 49-183" fill="none" stroke="#2a1630" stroke-width="5" stroke-linecap="round" opacity="0"/>
    <g id="brows" fill="none" stroke="#8f3a24" stroke-width="5.5" stroke-linecap="round"><path d="M-50-209Q-38-216-27-210"/><path d="M50-209Q38-216 27-210"/></g>
    <path id="mouth-open" d="M-17-130Q0-126 17-130Q14-111 0-110Q-14-111-17-130Z" fill="#7a2136" opacity="0"/>
    <path fill="#2a1630" d="M-14-154C-14-162 14-162 14-154C14-145 5-139 0-139C-5-139-14-145-14-154Z"/><ellipse cx="4" cy="-155" rx="4" ry="2" fill="#8a7391"/>
    <path d="M0-140L0-132M0-132Q-9-123-18-130M0-132Q9-123 18-130" fill="none" stroke="#2a1630" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

  /* ---------- Assembly ---------- */
  function build() {
    const main = wall([-12, 30.2], [27, 20.4]);
    const wing = wall([-19, 9], [-17.6, 30.6]);
    const building = facade(wing, { paint: 'url(#wingWall)', height: 12.2, start: 0.8, bays: 4, bay: 5, panes: 4, seed: 21, glass: '#5d83b4', lit: 0.12 })
      + tower()
      + facade(main, { paint: 'url(#mainWall)', height: 12, start: 1.3, bays: 7, bay: 5.6, panes: 5, seed: 8, glass: 'url(#glass)', lit: 0.16 })
      + wallShadow(main, 12, 31, 9.5) + wallShadow(main, 24.5, 44, 10);
    const stones = ring();
    const mid = [tree(-13.6, 25, 5.4, 3, { depth: 5, leaf: 0.2, stakes: true, name: 'a' }), tree(4.6, 22.5, 5.6, 17, { depth: 5, leaf: 0.19, stakes: true, name: 'b' }), tree(12.6, 21, 6.4, 29, { depth: 5, leaf: 0.19, stakes: true, name: 'c' })];
    const near = [tree(-6.3, 8.2, 6.6, 12, { depth: 6, leaf: 0.1, name: 'd' }), tree(7, 8.8, 6.9, 40, { depth: 6, leaf: 0.1, name: 'e' })];
    const bushes = [[-15.5, 27, 3, 1], [-7, 26, 2.4, 2], [0.5, 25, 2.6, 3], [8.5, 22.5, 3, 4], [16, 20.5, 3.4, 5]].map((b) => bush(...b)).join('');
    const rnd = random(77);
    let fallen = LEAVES.map(() => '');
    for (let i = 0; i < 230; i += 1) {
      const z = 5 + rnd() * 15;
      const side = rnd() < 0.5 ? -1 : 1;
      const [x, y] = project(side * (2.2 + rnd() * 8), 0, z);
      const w = (95 / z) * (0.7 + rnd() * 0.7);
      fallen[i % LEAVES.length] += `M${n(x - w)} ${n(y)}Q${n(x)} ${n(y - w * 0.6)} ${n(x + w)} ${n(y - w * 0.1)}Q${n(x)} ${n(y + w * 0.5)} ${n(x - w)} ${n(y)}Z`;
    }
    fallen = fallen.map((d, i) => fill(d, LEAVES[i])).join('');

    const defs = `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9be8"/><stop offset=".55" stop-color="#a9d4f7"/><stop offset="1" stop-color="#ffe9c2"/></linearGradient>
      <linearGradient id="mainWall" gradientUnits="userSpaceOnUse" x1="400" y1="0" x2="1700" y2="0"><stop offset="0" stop-color="#f3e6dc"/><stop offset="1" stop-color="#fffaf0"/></linearGradient>
      <linearGradient id="wingWall" gradientUnits="userSpaceOnUse" x1="-500" y1="0" x2="230" y2="0"><stop offset="0" stop-color="#c9c3dc"/><stop offset="1" stop-color="#dcd2e0"/></linearGradient>
      <linearGradient id="glass" gradientUnits="userSpaceOnUse" x1="400" y1="150" x2="1700" y2="600"><stop offset="0" stop-color="#5f8fc9"/><stop offset=".5" stop-color="#7fb0e2"/><stop offset="1" stop-color="#4f7fbd"/></linearGradient>
      <linearGradient id="stairGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fb0e2"/><stop offset="1" stop-color="#4a6fa8"/></linearGradient>
      <linearGradient id="sand" gradientUnits="userSpaceOnUse" x1="0" y1="600" x2="0" y2="1100"><stop offset="0" stop-color="#f3d3a2"/><stop offset="1" stop-color="#dba468"/></linearGradient>
    </defs>`;
    const [seatX, seatY] = project(-3.42, 0.98, 9.35);
    const colour = `${defs}<g class="camera">
      <rect x="-700" y="-700" width="3000" height="1340" fill="url(#sky)"/>
      ${cloud(560, 118, 0.85, 1)}${cloud(1240, 20, 1.25, 0.6)}${cloud(930, 40, 0.6, 1.5)}
      <rect x="-700" y="610" width="3000" height="900" fill="url(#sand)"/>
      ${building}${mid.map((t) => t.shadow).join('')}${bushes}${mid.map((t) => t.body).join('')}
      ${near.map((t) => t.shadow).join('')}${fallen}${stones.shadow}${paving()}${stones.back}
      <g id="behind" clip-path="url(#behindClip)"></g>${stones.front}
      ${near.map((t) => t.body).join('')}
      <g id="onstone"><ellipse id="fox-shadow" cx="${n(seatX - 14)}" cy="${n(seatY + 4)}" rx="78" ry="13" fill="#2c1f45" opacity=".3"/></g>
    </g><clipPath id="behindClip"><rect x="-200" y="-600" width="2000" height="${n(seatY + 14 + 600)}"/></clipPath>`;
    const plan = `<g class="camera" fill="none" stroke="#cfe3ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${lines.map((l) => `<path pathLength="1" data-x="${n(l.x)}" d="${l.d}"/>`).join('')}</g>`;
    return { colour, plan, fox: FOX, seat: [seatX, seatY], leaves: LEAVES };
  }

  window.introScene = build();
})();
