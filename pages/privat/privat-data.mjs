// Datenmodell für die Vertretungs-Karte „privat“:
// Kombination aus Informatik-Kreuzworträtsel (Sekundarstufe I) und 4×4-Sudoku.

export const PUBLIC_URL = 'https://albecabrera.github.io/linguaCode/s/pv/';
export const DIRECT_URL = 'https://albecabrera.github.io/linguaCode/privat/';
export const FINAL_MESSAGE = 'Ich wunsche dir Frohe Weihnachten. Ich liebe Dich! Albe.';
export const KEYWORD = 'LIEB';

export const FEEDBACK = {
  crosswordWrong: 'Noch nicht ganz – schau dir die markierten Felder und die Hinweise noch einmal an.',
  crosswordSolved: 'Kreuzworträtsel geknackt! Die vier markierten Felder sind jetzt wichtig.',
  sudokuRule: 'Fast! In jeder Zeile, Spalte und jedem 2×2-Block darf jede Zahl nur einmal vorkommen.',
  sudokuSolved: 'Sudoku geknackt! Jetzt fügen sich beide Rätsel zusammen.',
  combination: 'Beide Rätsel gelöst – die Weihnachtsbotschaft erscheint!',
};

export const CROSSWORD = {
  cols: 15,
  rows: 14,
  entries: [
    {
      id: 'turing',
      number: 1,
      word: 'TURING',
      direction: 'across',
      row: 4,
      col: 2,
      area: 'Geschichte',
      clue: 'Er beschrieb 1936 das theoretische Modell eines Universalrechners (Nachname).',
    },
    {
      id: 'enigma',
      number: 2,
      word: 'ENIGMA',
      direction: 'down',
      row: 2,
      col: 5,
      area: 'Verschlüsselung',
      clue: 'Chiffriermaschine aus dem Zweiten Weltkrieg, deren Funkspruch geknackt wurde.',
    },
    {
      id: 'zuse',
      number: 3,
      word: 'ZUSE',
      direction: 'down',
      row: 0,
      col: 1,
      area: 'Geschichte',
      clue: 'Er baute 1941 mit der Z3 den ersten funktionsfähigen Rechner (Nachname).',
    },
    {
      id: 'caesar',
      number: 4,
      word: 'CAESAR',
      direction: 'across',
      row: 7,
      col: 4,
      area: 'Verschlüsselung',
      clue: 'Antikes Verschiebeverfahren, bei dem jeder Buchstabe um drei Stellen weiterrückt.',
    },
    {
      id: 'bits',
      number: 5,
      word: 'BITS',
      direction: 'across',
      row: 10,
      col: 2,
      area: 'Grundlagen',
      clue: 'Kleinste Informationseinheit der Digitaltechnik; acht davon ergeben ein Byte.',
    },
    {
      id: 'chatbot',
      number: 6,
      word: 'CHATBOT',
      direction: 'down',
      row: 7,
      col: 4,
      area: 'KI',
      clue: 'Programm, das per Text oder Sprache mit Menschen kommuniziert.',
    },
    {
      id: 'roboter',
      number: 7,
      word: 'ROBOTER',
      direction: 'down',
      row: 7,
      col: 9,
      area: 'KI',
      clue: 'Maschine, die Aufgaben selbstständig ausführt.',
    },
    {
      id: 'schleife',
      number: 8,
      word: 'SCHLEIFE',
      direction: 'across',
      row: 2,
      col: 1,
      area: 'Programmierung',
      clue: 'Wiederholung im Programm, zum Beispiel mit while oder for.',
    },
    {
      id: 'variable',
      number: 9,
      word: 'VARIABLE',
      direction: 'across',
      row: 13,
      col: 7,
      area: 'Programmierung',
      clue: 'Benannter Speicherplatz für Werte in einem Programm.',
    },
  ],
};

// Vier markierte Felder im Kreuzworträtsel. Die Zahlen 1–4 entsprechen den
// markierten Feldern im Sudoku: deren Lösung gibt an, in welcher Reihenfolge
// die Buchstaben gelesen werden.
export const KEY_CELLS = [
  { id: 1, row: 2, col: 8, letter: 'E' },
  { id: 2, row: 13, col: 13, letter: 'L' },
  { id: 3, row: 9, col: 9, letter: 'B' },
  { id: 4, row: 10, col: 3, letter: 'I' },
];

const SUDOKU_SOLUTION = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1],
];

export const SUDOKU = {
  solution: SUDOKU_SOLUTION,
  givens: [
    [1, 0, 3, 0],
    [0, 4, 0, 2],
    [2, 1, 0, 3],
    [4, 0, 2, 1],
  ],
  marks: [
    { id: 1, row: 0, col: 1 },
    { id: 2, row: 2, col: 2 },
    { id: 3, row: 1, col: 2 },
    { id: 4, row: 3, col: 1 },
  ],
};

export function crosswordCells(entry) {
  const cells = [];
  for (let index = 0; index < entry.word.length; index += 1) {
    cells.push({
      row: entry.row + (entry.direction === 'down' ? index : 0),
      col: entry.col + (entry.direction === 'across' ? index : 0),
      letter: entry.word[index],
    });
  }
  return cells;
}

export function crosswordLetterAt(crossword, row, col) {
  for (const entry of crossword.entries) {
    for (const cell of crosswordCells(entry)) {
      if (cell.row === row && cell.col === col) return cell.letter;
    }
  }
  return null;
}

export function crosswordLayoutIsValid(crossword) {
  const grid = new Map();
  const runs = [];
  for (const entry of crossword.entries) {
    for (const cell of crosswordCells(entry)) {
      if (cell.row < 0 || cell.col < 0 || cell.row >= crossword.rows || cell.col >= crossword.cols) {
        return false;
      }
      const key = `${cell.row},${cell.col}`;
      if (grid.has(key) && grid.get(key) !== cell.letter) return false;
      grid.set(key, cell.letter);
    }
    runs.push(
      crosswordCells(entry)
        .map((cell) => `${cell.row},${cell.col}`)
        .sort()
        .join('|'),
    );
  }

  // Jede zusammenhängende waagerechte oder senkrechte Buchstabenfolge (≥ 2)
  // muss genau einer eingetragenen Antwort entsprechen.
  const covered = new Set();
  for (const key of grid.keys()) {
    const [row, col] = key.split(",").map(Number);
    const horizontalStart = !grid.has(`${row},${col - 1}`);
    if (horizontalStart) {
      const cells = [];
      let x = col;
      while (grid.has(`${row},${x}`)) {
        cells.push(`${row},${x}`);
        x += 1;
      }
      if (cells.length >= 2) {
        const key = cells.slice().sort().join('|');
        if (!runs.includes(key)) return false;
        cells.forEach((cellKey) => covered.add(cellKey));
      }
    }
    const verticalStart = !grid.has(`${row - 1},${col}`);
    if (verticalStart) {
      const cells = [];
      let y = row;
      while (grid.has(`${y},${col}`)) {
        cells.push(`${y},${col}`);
        y += 1;
      }
      if (cells.length >= 2) {
        const key = cells.slice().sort().join('|');
        if (!runs.includes(key)) return false;
        cells.forEach((cellKey) => covered.add(cellKey));
      }
    }
  }
  return covered.size === grid.size;
}

export function crosswordFilled(crossword, letters) {
  return crossword.entries.every((entry) =>
    crosswordCells(entry).every((cell) => {
      const value = letters.get ? letters.get(`${cell.row},${cell.col}`) : letters[`${cell.row},${cell.col}`];
      return typeof value === 'string' && value.length === 1;
    }),
  );
}

export function crosswordIsSolved(crossword, letters) {
  return crossword.entries.every((entry) =>
    crosswordCells(entry).every((cell) => {
      const value = letters.get ? letters.get(`${cell.row},${cell.col}`) : letters[`${cell.row},${cell.col}`];
      return value === cell.letter;
    }),
  );
}

export function sudokuEmptyCells(givens) {
  const cells = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (!givens[row][col]) cells.push({ row, col });
    }
  }
  return cells;
}

export function sudokuConflicts(grid) {
  const conflicts = new Set();
  const mark = (cells) => {
    const seen = new Map();
    cells.forEach(({ row, col }) => {
      const value = grid[row][col];
      if (!value) return;
      const key = `${row},${col}`;
      if (seen.has(value)) {
        conflicts.add(key);
        conflicts.add(seen.get(value));
      } else {
        seen.set(value, key);
      }
    });
  };
  for (let index = 0; index < 4; index += 1) {
    mark([0, 1, 2, 3].map((col) => ({ row: index, col })));
    mark([0, 1, 2, 3].map((row) => ({ row, col: index })));
  }
  for (let blockRow = 0; blockRow < 4; blockRow += 2) {
    for (let blockCol = 0; blockCol < 4; blockCol += 2) {
      const cells = [];
      for (let r = 0; r < 2; r += 1) {
        for (let c = 0; c < 2; c += 1) cells.push({ row: blockRow + r, col: blockCol + c });
      }
      mark(cells);
    }
  }
  return conflicts;
}

export function sudokuIsComplete(grid) {
  return grid.every((row) => row.every((value) => Number.isInteger(value) && value >= 1 && value <= 4));
}

export function sudokuIsSolved(grid) {
  return sudokuIsComplete(grid) && sudokuConflicts(grid).size === 0;
}

export function sudokuSolutionCount(givens, limit = 2) {
  const grid = givens.map((row) => [...row]);
  let count = 0;
  const solve = () => {
    if (count >= limit) return;
    let empty = null;
    for (let row = 0; row < 4 && !empty; row += 1) {
      for (let col = 0; col < 4 && !empty; col += 1) {
        if (!grid[row][col]) empty = { row, col };
      }
    }
    if (!empty) {
      if (sudokuIsSolved(grid)) count += 1;
      return;
    }
    for (let value = 1; value <= 4; value += 1) {
      grid[empty.row][empty.col] = value;
      if (sudokuConflicts(grid).size === 0) solve();
      grid[empty.row][empty.col] = 0;
      if (count >= limit) return;
    }
  };
  solve();
  return count;
}

export function keyDigitsFromSudoku(sudoku, grid) {
  return [...sudoku.marks]
    .sort((a, b) => a.id - b.id)
    .map((mark) => grid[mark.row][mark.col]);
}

export function keywordFrom(digits, keyLetters) {
  if (!Array.isArray(digits) || digits.some((digit) => !Number.isInteger(digit) || digit < 1 || digit > 4)) {
    return '';
  }
  return digits.map((digit) => keyLetters[digit] ?? '?').join('');
}

export function combinePuzzle(crossword, letters, sudoku, grid) {
  if (!crosswordIsSolved(crossword, letters)) return null;
  if (!sudokuIsSolved(grid)) return null;
  const keyLetters = {};
  for (const key of KEY_CELLS) {
    const letter = crosswordLetterAt(crossword, key.row, key.col);
    if (letter !== key.letter) return null;
    keyLetters[key.id] = letter;
  }
  const word = keywordFrom(keyDigitsFromSudoku(sudoku, grid), keyLetters);
  return word === KEYWORD ? word : null;
}
