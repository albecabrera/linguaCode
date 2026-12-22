// Data and rules for "Mathe-Weihnachtsgrüße – Die Formel der Dankbarkeit".
// No DOM access here: the verification script imports this module directly in Node.

export const PUBLIC_URL = 'https://albecabrera.github.io/linguaCode/s/wg/';
export const DIRECT_URL = 'https://albecabrera.github.io/linguaCode/mathe-weihnachtsgruesse/';

export const STATIONS = Object.freeze([
  { id: 1, label: 'Zahlenfolge', title: 'Die geheimnisvolle Zahlenfolge' },
  { id: 2, label: 'Sudoku', title: 'Das Weihnachts-Sudoku' },
  { id: 3, label: 'Geheimcode', title: 'Der mathematische Geheimcode' },
]);

export const SEQUENCE = Object.freeze({
  terms: Object.freeze([2, 4, 8, 16]),
  answer: 32,
  tip: 'Jede Zahl ist doppelt so groß wie die vorherige.',
});

export const SUDOKU = Object.freeze({
  givens: Object.freeze([
    Object.freeze([1, 0, 3, 4]),
    Object.freeze([3, 4, 0, 2]),
    Object.freeze([0, 1, 4, 3]),
    Object.freeze([4, 3, 2, 0]),
  ]),
  solution: Object.freeze([
    Object.freeze([1, 2, 3, 4]),
    Object.freeze([3, 4, 1, 2]),
    Object.freeze([2, 1, 4, 3]),
    Object.freeze([4, 3, 2, 1]),
  ]),
});

export const SUDOKU_RULES =
  'Jede Zeile, jede Spalte und jeder 2×2-Block enthält jede Zahl von 1 bis 4 genau einmal.';

export function sudokuEmptyCells(givens) {
  const cells = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (!givens[r][c]) cells.push({ row: r, col: c });
    }
  }
  return cells;
}

export function sudokuConflicts(grid) {
  const conflicts = new Set();
  const key = (r, c) => `${r},${c}`;
  const clash = (a, b) => {
    conflicts.add(key(a[0], a[1]));
    conflicts.add(key(b[0], b[1]));
  };

  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const value = grid[r][c];
      if (!value) continue;
      for (let c2 = c + 1; c2 < 4; c2 += 1) {
        if (grid[r][c2] === value) clash([r, c], [r, c2]);
      }
      for (let r2 = r + 1; r2 < 4; r2 += 1) {
        if (grid[r2][c] === value) clash([r, c], [r2, c]);
      }
    }
  }

  for (let blockRow = 0; blockRow < 4; blockRow += 2) {
    for (let blockCol = 0; blockCol < 4; blockCol += 2) {
      const cells = [];
      for (let r = blockRow; r < blockRow + 2; r += 1) {
        for (let c = blockCol; c < blockCol + 2; c += 1) {
          if (grid[r][c]) cells.push([r, c]);
        }
      }
      for (let i = 0; i < cells.length; i += 1) {
        for (let j = i + 1; j < cells.length; j += 1) {
          if (grid[cells[i][0]][cells[i][1]] === grid[cells[j][0]][cells[j][1]]) {
            clash(cells[i], cells[j]);
          }
        }
      }
    }
  }

  return conflicts;
}

export function sudokuIsComplete(grid) {
  return grid.every((row) => row.every((value) => value >= 1 && value <= 4));
}

export function sudokuIsSolved(grid) {
  return sudokuIsComplete(grid) && sudokuConflicts(grid).size === 0;
}

export function sudokuSolutionCount(givens, limit = 2) {
  const grid = givens.map((row) => row.slice());
  let count = 0;

  const solve = () => {
    if (count >= limit) return;
    let emptyRow = -1;
    let emptyCol = -1;
    for (let r = 0; r < 4 && emptyRow < 0; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if (!grid[r][c]) {
          emptyRow = r;
          emptyCol = c;
          break;
        }
      }
    }
    if (emptyRow < 0) {
      count += 1;
      return;
    }
    for (let value = 1; value <= 4; value += 1) {
      grid[emptyRow][emptyCol] = value;
      if (sudokuConflicts(grid).size === 0) solve();
      if (count >= limit) break;
    }
    grid[emptyRow][emptyCol] = 0;
  };

  solve();
  return count;
}

export const CODE_TASKS = Object.freeze([
  Object.freeze({ expression: '2 + 2', answer: 4, letter: 'D' }),
  Object.freeze({ expression: '3 − 2', answer: 1, letter: 'A' }),
  Object.freeze({ expression: '7 × 2', answer: 14, letter: 'N' }),
  Object.freeze({ expression: '15 − 4', answer: 11, letter: 'K' }),
  Object.freeze({ expression: '10 ÷ 2', answer: 5, letter: 'E' }),
]);

export const CODE_WORD = 'DANKE';
export const CODE_TIP =
  'Zähle im Alphabet: 1 = A, 2 = B, 3 = C, 4 = D … So wird aus jeder Zahl ein Buchstabe.';

export function letterForNumber(value) {
  if (!Number.isInteger(value) || value < 1 || value > 26) return '';
  return String.fromCharCode(64 + value);
}

export function codeWordForValues(values) {
  return values.map((value) => letterForNumber(Number(value))).join('');
}

export const FINAL_MESSAGE = Object.freeze([
  'Die schönste Formel für eine gute Zusammenarbeit:',
  'Vertrauen + Humor + gegenseitige Unterstützung',
  'Danke, dass die Rechnung mit dir so wunderbar aufgeht!',
  'Ich danke dir für die schöne Zusammenarbeit und wünsche dir frohe Weihnachten, erholsame Ferien und einen wunderbaren Start ins neue Jahr!',
  'Alberto',
]);

export const FEEDBACK = Object.freeze({
  wrong: Object.freeze([
    'Noch nicht ganz – probier es gleich noch einmal.',
    'Kein Stress, du hast alle Zeit der Welt. Der Tipp hilft dir weiter.',
    'Fast! Schau dir die Aufgabe in Ruhe noch einmal an.',
    'Das ist es noch nicht. Ein neuer Blick löst es meistens.',
  ]),
  sudokuRule: Object.freeze([
    'Diese Zahl passt hier noch nicht – schau auf Zeile, Spalte und Block.',
    'Fast! In dieser Zeile, Spalte oder diesem Block steht die Zahl schon.',
  ]),
  hint: 'Kleiner Tipp: ',
  done: 'Geschafft! ✨',
});

export function feedbackFor(list, attempt) {
  return list[attempt % list.length];
}
