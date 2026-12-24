// js/pictures.js – one small drawing per story, 64 × 64, shown behind the door and next to the text.
const DOOR_PAPERS = ['#fff0cf', '#cfe5f5', '#f8d5cc', '#d3ead9'];

const INK = '#10264a';
const RED = '#c0392b';
const GOLD = '#f2b632';
const PINE = '#2f6b55';
const WOOD = '#8a5a3c';
const line = (d, colour = INK, width = 3) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, colour) => `<path d="${d}" fill="${colour}"/>`;
const dot = (x, y, r, colour) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`;
const box = (x, y, w, h, colour, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${colour}"/>`;
const flame = (x, y, s = 1) => fill(`M${x} ${y}q${-6 * s} ${-5 * s} 0 ${-14 * s}q${6 * s} ${9 * s} 0 ${14 * s}z`, GOLD);
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${box(-3, -7, 6, 8, WOOD, 0)}${fill('M-19-6h38L0-24zM-15-19h30L0-36zM-10-32h20L0-48z', PINE)}</g>`;
const star = (x, y, s, colour = GOLD) => `<path transform="translate(${x} ${y}) scale(${s})" d="m0-10 3 6.500 7 .8-5.200 4.800 1.500 7L0 5.600-6.300 9.100l1.500-7L-10-2.700l7-.8z" fill="${colour}"/>`;
const ball = (x, y, r, colour) => `${dot(x, y, r, colour)}${dot(x - r * 0.3, y - r * 0.3, r * 0.25, '#ffffffaa')}`;

const PICTURES = [
  /* 1 snowflake */ [0, 60, 120].map((a) => `<g transform="rotate(${a} 32 32)">${line('M32 8v48M25 14l7 7 7-7M25 50l7-7 7 7', INK, 3.4)}</g>`).join('') + dot(32, 32, 4, RED),
  /* 2 candle */ dot(32, 20, 15, '#ffe08a88') + flame(32, 26, 1.3) + box(25, 28, 14, 26, RED) + fill('M25 28h14v6q-3 5-5 0-3 7-5 1-2 3-4 0z', '#e8695c') + box(17, 53, 30, 5, GOLD, 2.5),
  /* 3 cinnamon star */ `${star(32, 33, 2.5, '#b87333')}${star(32, 33, 1.75, '#fff')}${dot(32, 33, 2.6, RED)}`,
  /* 4 old fir tree */ tree(32, 58, 1.08) + ball(27, 46, 2.6, RED) + ball(38, 49, 2.6, GOLD) + ball(33, 33, 2.4, RED) + ball(29, 22, 2, GOLD) + star(32, 8, 0.6),
  /* 5 letter to St Nicholas */ box(9, 18, 46, 32, '#fff', 3) + line('M10 20l22 17 22-17M10 49l16-15M54 49L38 34') + dot(32, 38, 6, RED) + star(32, 38, 0.38, '#fff'),
  /* 6 cardigan */ fill('M22 14 9 22v24h9V34l2 22h24l2-22v12h9V22L42 14q-10 8-20 0z', RED) + line('M32 20v36', '#fff', 2.4) + line('M20 32h9M35 32h9M20 40h9M35 40h9', '#ffd9d2', 2.6) + dot(35.500, 27, 1.7, GOLD) + dot(35.500, 47, 1.7, GOLD),
  /* 7 stargazer */ `<g transform="rotate(-32 32 34)">${box(12, 28, 26, 12, INK, 2)}${box(38, 25, 13, 18, RED, 2)}${box(6, 30, 7, 8, GOLD, 1)}</g>` + line('M31 38 20 57M33 38l11 19M32 38v18', WOOD) + star(52, 11, 0.7) + star(13, 14, 0.5),
  /* 8 hot chocolate */ line('M24 20q-5-5 0-9M34 20q-5-5 0-9M44 20q-5-5 0-9', '#7b8aa8', 2.6) + fill('M13 27h36v15q0 14-14 14h-8q-14 0-14-14z', RED) + line('M49 31q9 0 7 8t-9 6', RED, 4) + `<ellipse cx="31" cy="28" rx="17" ry="5" fill="${WOOD}"/>` + box(23, 24, 8, 6, '#fff', 2) + box(33, 25, 7, 5, '#fff', 2),
  /* 9 concert */ line('M24 46V17l24-6v29', INK, 4) + line('M24 25l24-6', INK, 4) + `<ellipse cx="18" cy="47" rx="8" ry="6" fill="${RED}"/><ellipse cx="42" cy="41" rx="8" ry="6" fill="${RED}"/>` + star(12, 18, 0.6),
  /* 10 snowball */ dot(26, 36, 17, '#fff') + fill('M9.500 40a17 17 0 0 0 33 0q-16 9-33 0z', '#c5d6ec') + line('M46 20l10-6M48 29l11-1M44 12l5-8', INK) + dot(52, 40, 3.500, '#fff') + dot(47, 50, 2.500, '#fff'),
  /* 11 advent wreath */ `<ellipse cx="32" cy="46" rx="24" ry="9" fill="${PINE}"/><ellipse cx="32" cy="44" rx="13" ry="4" fill="#1f4c3c"/>` + [14, 26, 38, 50].map((x) => box(x - 3.500, 24, 7, 20, RED, 1.500) + flame(x, 23, 0.8)).join('') + dot(20, 51, 2.300, GOLD) + dot(32, 53, 2.300, GOLD) + dot(44, 51, 2.300, GOLD),
  /* 12 postman */ box(10, 22, 40, 24, GOLD, 3) + fill('M50 28h7l4 9v9H50z', INK) + box(52, 31, 5, 5, '#cfe5f5', 1) + dot(20, 48, 5.500, INK) + dot(48, 48, 5.500, INK) + dot(20, 48, 2, '#fff') + dot(48, 48, 2, '#fff') + box(20, 27, 20, 13, '#fff', 1.500) + line('m21 28 9 7 9-7', RED, 2),
  /* 13 silent night */ fill('M42 9a24 24 0 1 0 13 33A20 20 0 0 1 42 9z', GOLD) + star(47, 22, 0.7) + star(56, 32, 0.4) + fill('M8 58q24-10 48 0z', '#fff'),
  /* 14 forgotten present */ box(12, 28, 40, 28, PINE) + box(9, 21, 46, 10, '#3f8068') + box(28, 21, 8, 35, GOLD, 0) + fill('M32 21Q16 20 18 11t14 10q12-19 14-10T32 21z', GOLD) + line('M52 40l7 4', INK, 2) + box(54, 42, 8, 10, '#fff', 1),
  /* 15 window lights */ box(10, 8, 44, 46, WOOD, 3) + [[14, 12], [34, 12], [14, 32], [34, 32]].map(([x, y]) => box(x, y, 16, 18, '#ffd97d', 1)).join('') + box(27, 40, 4, 10, '#fff', 1) + flame(29, 40, 0.6) + box(6, 53, 52, 5, '#fff', 2.500),
  /* 16 mulled punch */ line('M25 14q-4-4 0-9M37 14q-4-4 0-9', '#7b8aa8', 2.600) + fill('M15 20h32l-3 32q-1 5-6 5H24q-5 0-6-5z', '#8f2438') + line('M47 27q11 0 9 9t-11 7', '#8f2438', 4) + star(31, 38, 1.050) + `<circle cx="42" cy="19" r="8" fill="#ef8a3c" stroke="#fff" stroke-width="2"/>`,
  /* 17 wish list */ box(14, 7, 34, 50, '#fff', 3) + line('M26 19h16M26 30h16M26 41h12', '#7b8aa8') + line('m18 19 2 2 4-5M18 30l2 2 4-5', PINE, 2.600) + `<g transform="rotate(38 48 46)">${box(45, 26, 7, 26, RED, 1)}${fill('M45 52h7l-3.500 8z', GOLD)}</g>`,
  /* 18 baking */ dot(32, 15, 9, '#b87333') + fill('M27 22h10v5l15-3q5 4 0 8l-13 4 7 17q-1 6-8 4l-6-13-6 13q-7 2-8-4l7-17-13-4q-5-4 0-8l15 3z', '#b87333') + dot(29, 14, 1.400, '#fff') + dot(35, 14, 1.400, '#fff') + line('M28 18q4 3 8 0', '#fff', 1.800) + dot(32, 31, 2, RED) + dot(32, 39, 2, RED) + line('M16 28l4 2M48 28l-4 2M22 52l5 2M42 52l-5 2', '#fff', 2),
  /* 19 snowman */ dot(32, 43, 15, '#fff') + dot(32, 21, 10, '#fff') + fill('M18 48a15 15 0 0 0 28 0q-14 7-28 0z', '#c5d6ec') + box(24, 3, 16, 10, INK, 1) + line('M20 13h24') + dot(28.500, 20, 1.500, INK) + dot(35.500, 20, 1.500, INK) + fill('m32 22 9 2-9 2z', '#ef8a3c') + line('M23 30q9 5 18 0', RED, 4) + line('M46 38l10-9M18 38 8 30', WOOD, 2.600),
  /* 20 Christmas Eve bells */ [[23, -14], [41, 14]].map(([x, a]) => `<g transform="rotate(${a} ${x} 20)">${dot(x, 47, 3.500, INK)}${fill(`M${x - 14} 44q5-4 5-14 0-12 9-12t9 12q0 10 5 14z`, GOLD)}</g>`).join('') + fill('M32 20Q14 18 17 8t15 12Q44-2 47 8T32 20z', RED),
  /* 21 present without a bow */ box(12, 24, 40, 32, RED) + box(9, 17, 46, 10, '#d9574a') + fill('M32 48q-14-9-9-15 5-5 9 1 4-6 9-1 5 6-9 15z', '#fff'),
  /* 22 last day: calendar sheet */ box(11, 12, 42, 44, '#fff', 4) + box(11, 12, 42, 13, RED, 4) + line('M22 7v10M42 7v10') + `<text x="32" y="48" text-anchor="middle" font-family="Recursive,system-ui,sans-serif" font-size="21" font-weight="850" fill="${INK}">22</text>`,
  /* 23 family under the tree */ tree(32, 50, 0.95) + star(32, 6, 0.6) + ball(26, 40, 2.400, RED) + ball(38, 42, 2.400, GOLD) + ball(32, 28, 2.200, RED) + box(8, 44, 14, 13, GOLD) + box(13.500, 44, 3, 13, RED, 0) + box(43, 47, 13, 10, RED) + box(48, 47, 3, 10, '#fff', 0),
  /* 24 see you next year */ line('M32 58V34', WOOD, 3) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<g transform="rotate(${a} 32 24)">${line('M32 17V9', a % 90 ? RED : GOLD, 3.400)}${dot(32, 5, 2, a % 90 ? GOLD : RED)}</g>`).join('') + star(12, 46, 0.6) + star(53, 48, 0.5),
];

function doorPicture(number) {
  return `<svg viewBox="0 0 64 64" focusable="false" aria-hidden="true">${PICTURES[number - 1]}</svg>`;
}
