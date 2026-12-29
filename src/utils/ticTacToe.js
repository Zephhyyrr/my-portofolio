const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6]             // diagonals
];

export function findWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line };
    }
  }
  return null;
}

export function randomMove(board, random = Math.random) {
  const empty = board.map((cell, i) => (cell ? null : i)).filter(i => i !== null);
  if (empty.length === 0) return null;
  return empty[Math.floor(random() * empty.length)];
}

// How often the computer plays a random square instead of thinking defensively
export const SLIP_CHANCE = 0.2;

const winningSquare = (board, mark) => {
  for (let i = 0; i < 9; i++) {
    if (!board[i] && findWinner(board.map((cell, j) => (j === i ? mark : cell)))) return i;
  }
  return null;
};

// Takes a win when it has one; otherwise blocks, then prefers the centre and corners,
// but sometimes slips so that it can still be beaten
export function computerMove(board, random = Math.random) {
  const win = winningSquare(board, 'O');
  if (win !== null) return win;
  if (random() < SLIP_CHANCE) return randomMove(board, random);

  const block = winningSquare(board, 'X');
  if (block !== null) return block;
  if (!board[4]) return 4;

  const corners = [0, 2, 6, 8].filter(i => !board[i]);
  if (corners.length) return corners[Math.floor(random() * corners.length)];
  return randomMove(board, random);
}
