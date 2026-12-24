// Drawn houses of the Christmas village. Pure strings, no DOM: also used to build the picture of the advent calendar.
const SNOW = '#f3f8ff';
const SHADE = '#c5d6ec';
const BEAM = '#4a2f27';

const PAINT = [
  { wall: '#f1e3c8', side: '#d9c6a3', roof: '#8c3b34', door: '#2f6b55' },
  { wall: '#c4524a', side: '#a03f3a', roof: '#3c4660', door: '#f1e3c8' },
  { wall: '#e0a24c', side: '#c28638', roof: '#6b352f', door: '#28495f' },
  { wall: '#4d8a8c', side: '#3b7073', roof: '#3b3f58', door: '#f0c04e' },
  { wall: '#e9d2cf', side: '#cfb2b0', roof: '#56405f', door: '#a03f3a' },
];

const pane = (x, y, w, h) => `<g class="house-window"><rect class="glass" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${BEAM}" stroke-width="2.4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="${BEAM}" stroke-width="3.4"/><path d="M${x - 3} ${y + h + 2}h${w + 6}" stroke="${SNOW}" stroke-width="5" stroke-linecap="round"/></g>`;

const door = (x, y, w, h, colour) => `<g class="house-entry"><path class="glow" d="M${x} ${y + h}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z"/><g class="house-door"><path d="M${x} ${y + h}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${colour}" stroke="${BEAM}" stroke-width="3.4"/><circle cx="${x + w / 2}" cy="${y + w / 2 + 3}" r="6.4" fill="none" stroke="#2f6b45" stroke-width="4.6"/><circle cx="${x + w / 2}" cy="${y + w / 2 + 10}" r="2.6" fill="#d8392f"/><circle cx="${x + w - 5}" cy="${y + h * 0.66}" r="1.9" fill="#f6c95f"/></g><path d="M${x - 7} ${y + h + 1}h${w + 14}" stroke="${SHADE}" stroke-width="6" stroke-linecap="round"/></g>`;

const chimney = (x, y) => `<g><path d="M${x} ${y}h16v34h-16z" fill="#8c4a3c"/><path d="M${x} ${y + 11}h16M${x} ${y + 22}h16" stroke="#6b352f" stroke-width="2"/><path d="M${x - 3} ${y + 1}q11-9 22 0z" fill="${SNOW}"/><g class="smoke"><circle cx="${x + 8}" cy="${y - 10}" r="6"/><circle cx="${x + 13}" cy="${y - 22}" r="8"/><circle cx="${x + 8}" cy="${y - 37}" r="10"/></g></g>`;

const lights = (points) => points.map(([x, y], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="2.9" fill="${['#ffd35c', '#ff7a59', '#7fd6c2'][i % 3]}"/>`).join('');
const along = (x1, y1, x2, y2, n) => Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n; return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + (i % 2 ? 2.5 : 0)]; });

// Gable towards the viewer, timber framing.
const gable = (p) => `${chimney(134, 40)}
  <path d="M38 112 100 46l62 66v108H38z" fill="${p.wall}"/><path d="M128 76l34 36v108h-34z" fill="${p.side}" opacity=".55"/>
  <g stroke="${BEAM}" stroke-width="5" fill="none"><path d="M40 114h120M40 164h120M41 112v108M159 112v108M100 52v62M70 82h60M70 82l-26 32M130 82l26 32M41 164l22-50M159 164l-22-50"/></g>
  ${pane(54, 124, 26, 28)}${pane(120, 124, 26, 28)}${pane(88, 84, 24, 22)}${door(84, 172, 32, 48, p.door)}
  <path d="M16 126 100 34l84 92-9 8-75-79-75 79z" fill="${p.roof}"/><path d="M14 121 94 31q6-6 12 0l80 90q3 8-6 9-6 0-9-6-7 5-12-3L100 57l-59 64q-5 8-12 3-3 6-9 6-9-1-6-9z" fill="${SNOW}"/><path d="M29 124 100 48l71 76" fill="none" stroke="${SHADE}" stroke-width="3"/>
  ${lights([...along(34, 132, 100, 63, 6), ...along(100, 63, 166, 132, 6)])}`;

// Long side with a dormer.
const wide = (p) => `${chimney(44, 40)}
  <path d="M26 122h148v98H26z" fill="${p.wall}"/><path d="M140 122h34v98h-34z" fill="${p.side}" opacity=".5"/>
  <g stroke="${BEAM}" stroke-width="5" fill="none"><path d="M26 126h148M26 172h148M28 122v98M172 122v98M76 126v94M124 126v94"/><path d="M30 218l42-44M170 218l-42-44" stroke-width="4"/></g>
  ${pane(38, 134, 26, 27)}${pane(87, 134, 26, 27)}${pane(136, 134, 26, 27)}${door(84, 174, 32, 46, p.door)}
  <path d="M46 58h108l34 68H12z" fill="${p.roof}"/><path d="M20 112h160M30 94h140" stroke="#0002" stroke-width="3"/>
  <path d="M42 57q58-10 116 0l20 42q-9 9-18 0-8 12-19 2-9 10-20 0-10 12-22 0-10 10-20-1-9 11-20 0-8 10-19 0-8 8-17-1z" fill="${SNOW}"/>
  <path d="M78 122V92l22-20 22 20v30z" fill="${p.wall}" stroke="${BEAM}" stroke-width="4"/>${pane(89, 94, 22, 21)}<path d="M68 96 96 67q4-3 8 0l28 29q0 7-7 5l-25-24-25 24q-7 2-7-5z" fill="${SNOW}"/>
  <path d="M10 126q8-8 18-3 12-6 22 0 13-6 25 0 13-6 25 0 13-6 25 0 13-6 25 0 10-6 22 0 10-5 18 3-3 8-11 4H21q-8 4-11-4z" fill="${SNOW}"/>
  ${lights(along(22, 134, 178, 134, 11))}`;

// Tall town house with a stepped gable.
const stepped = (p) => `${chimney(140, 62)}
  <path d="M48 220V104h14V84h14V66h14V50h20v16h14v18h14v20h14v116z" fill="${p.wall}"/><path d="M124 66h0v18h14v20h14v116h-26z" fill="${p.side}" opacity=".5"/>
  <path d="M48 128h104M48 170h104" stroke="${p.roof}" stroke-width="5"/>
  ${pane(88, 72, 24, 24)}${pane(60, 102, 22, 21)}${pane(89, 102, 22, 21)}${pane(118, 102, 22, 21)}${pane(60, 137, 24, 26)}${pane(116, 137, 24, 26)}${door(84, 174, 32, 46, p.door)}
  <g fill="${SNOW}"><path d="M86 52q14-14 28 0 3 7-4 7H90q-7 0-4-7z"/><path d="M72 68q9-8 18-1v5H74q-5 0-2-4zM110 67q9-7 18 1 3 4-2 4h-16zM58 86q9-8 18-1v5H60q-5 0-2-4zM124 85q9-7 18 1 3 4-2 4h-16zM44 106q9-8 18-1v5H46q-5 0-2-4zM138 105q9-7 18 1 3 4-2 4h-16z"/></g>
  ${lights(along(50, 134, 150, 134, 8))}`;

// The town hall for the finale.
const hall = (p) => `
  <path d="M14 134h172v86H14z" fill="${p.wall}"/><path d="M150 134h36v86h-36z" fill="${p.side}" opacity=".5"/>
  <path d="M26 86h148l22 50H4z" fill="${p.roof}"/><path d="M22 85q78-10 156 0l12 26q-10 9-20 0-10 11-21 0-11 10-22 0-12 11-24 0-12 11-24 0-11 10-22 0-11 11-21 0-10 9-20 0-10 9-20 0z" fill="${SNOW}"/>
  <path d="M74 134V46h52v88z" fill="${p.wall}" stroke="${BEAM}" stroke-width="4"/><path d="M66 48 100 2l34 46z" fill="${p.roof}"/><path d="M64 46 96 3q4-5 8 0l32 43q2 8-6 7-5-1-7-6-6 6-11-1-6 7-12 0-6 7-12 0-5 7-11 1-2 5-7 6-8 1-6-7z" fill="${SNOW}"/>
  <circle cx="100" cy="74" r="15" fill="#fff6dc" stroke="${BEAM}" stroke-width="4"/><path d="M100 74V63M100 74l7 5" stroke="${BEAM}" stroke-width="3" stroke-linecap="round"/>
  ${pane(88, 98, 24, 26)}${pane(26, 146, 24, 32)}${pane(150, 146, 24, 32)}${pane(58, 146, 16, 32)}${pane(126, 146, 16, 32)}${door(80, 160, 40, 60, p.door)}
  <path d="M2 136q9-8 19-3 13-6 26 0 13-6 26 0 14-6 27 0 13-6 27 0 13-6 26 0 13-6 26 0 10-5 19 3-3 8-11 4H13q-8 4-11-4z" fill="${SNOW}"/>
  ${lights(along(12, 144, 188, 144, 13))}`;

const TYPES = [gable, wide, stepped];

/** Drawing for house number 1–16, viewBox 200 × 240, ground line at y = 220. */
export function houseArt(number) {
  const paint = PAINT[(number * 3) % PAINT.length];
  const drawing = number === 16 ? hall({ wall: '#efe0c0', side: '#d3bf97', roof: '#a03f3a', door: '#2f6b55' }) : TYPES[(number - 1) % TYPES.length](paint);
  return `<ellipse cx="100" cy="222" rx="98" ry="9" fill="#8fabd0" opacity=".55"/>${drawing}`;
}
