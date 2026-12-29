export const SIZE = 9;
export const BUGS = 10;

export function neighbors(index, size = SIZE) {
  const row = Math.floor(index / size);
  const col = index % size;
  const result = [];
  for (let r = row - 1; r <= row + 1; r++) {
    for (let c = col - 1; c <= col + 1; c++) {
      if (r >= 0 && r < size && c >= 0 && c < size && (r !== row || c !== col)) {
        result.push(r * size + c);
      }
    }
  }
  return result;
}

export function emptyBoard(size = SIZE) {
  return Array.from({ length: size * size }, () => ({ bug: false, open: false, flag: false, count: 0 }));
}

// Bugs are placed after the first click, away from it, so that click always opens an area
export function placeBugs(board, firstIndex, bugs = BUGS, random = Math.random) {
  const size = Math.sqrt(board.length);
  const safe = new Set([firstIndex, ...neighbors(firstIndex, size)]);
  const free = board.map((_, i) => i).filter(i => !safe.has(i));
  for (let placed = 0; placed < bugs && free.length; placed++) {
    const [index] = free.splice(Math.floor(random() * free.length), 1);
    board[index].bug = true;
  }
  board.forEach((cell, i) => {
    cell.count = neighbors(i, size).filter(n => board[n].bug).length;
  });
}

// Opens a cell, spreading across cells that have no bug next to them
export function openCell(board, index) {
  const size = Math.sqrt(board.length);
  const queue = [index];
  while (queue.length) {
    const i = queue.pop();
    const cell = board[i];
    if (cell.open || cell.flag) continue;
    cell.open = true;
    if (!cell.bug && cell.count === 0) queue.push(...neighbors(i, size));
  }
}

export const isWon = board => board.every(cell => cell.bug || cell.open);
