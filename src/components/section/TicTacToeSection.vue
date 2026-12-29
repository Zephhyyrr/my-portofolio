<template>
  <div class="game">
    <h1 class="game-title">Tic-Tac-Toe</h1>
    <p class="game-subtitle">You are X. The computer is O: it attacks, blocks, and only sometimes slips up.</p>

    <div class="scoreboard">
      <span>You <strong>{{ score.X }}</strong></span>
      <span>Draw <strong>{{ score.draw }}</strong></span>
      <span>Computer <strong>{{ score.O }}</strong></span>
    </div>

    <p class="status" role="status">{{ status }}</p>

    <div class="board">
      <button
        v-for="(cell, index) in board"
        :key="index"
        type="button"
        class="cell"
        :class="{ 'cell-x': cell === 'X', 'cell-o': cell === 'O', 'cell-win': winner?.line.includes(index) }"
        :disabled="Boolean(cell) || isOver || isComputerTurn"
        :aria-label="`Square ${index + 1}: ${cell || 'empty'}`"
        @click="play(index)"
      >
        {{ cell }}
      </button>
    </div>

    <v-btn color="primary" variant="flat" class="mt-6" @click="reset">
      <v-icon class="mr-2">mdi-restart</v-icon>
      New Game
    </v-btn>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onBeforeUnmount } from 'vue';
import { findWinner, computerMove } from '@/utils/ticTacToe';

const board = ref(Array(9).fill(''));
const isComputerTurn = ref(false);
const score = reactive({ X: 0, O: 0, draw: 0 });
let timer = null;

const winner = computed(() => findWinner(board.value));
const isOver = computed(() => Boolean(winner.value) || board.value.every(Boolean));

const status = computed(() => {
  if (winner.value) return winner.value.player === 'X' ? 'You win!' : 'Computer wins!';
  if (isOver.value) return "It's a draw.";
  return isComputerTurn.value ? 'Computer is thinking...' : 'Your turn';
});

const place = (index, mark) => {
  board.value[index] = mark;
  if (winner.value) score[mark] += 1;
  else if (isOver.value) score.draw += 1;
};

const play = (index) => {
  if (board.value[index] || isOver.value || isComputerTurn.value) return;
  place(index, 'X');
  if (isOver.value) return;

  isComputerTurn.value = true;
  timer = setTimeout(() => {
    place(computerMove(board.value), 'O');
    isComputerTurn.value = false;
  }, 400);
};

const reset = () => {
  clearTimeout(timer);
  board.value = Array(9).fill('');
  isComputerTurn.value = false;
};

onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.game {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 16px;
  text-align: center;
}

.game-title {
  font-size: 2rem;
  font-weight: 700;
}

.game-subtitle {
  opacity: 0.7;
  margin-bottom: 20px;
}

.scoreboard {
  display: flex;
  gap: 24px;
}

.status {
  font-weight: 600;
  margin: 12px 0;
}

.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  width: min(300px, 100%);
}

.cell {
  aspect-ratio: 1;
  font-size: 3rem;
  font-weight: 700;
  border-radius: 12px;
  border: 2px solid rgba(128, 128, 128, 0.35);
  cursor: pointer;
  transition: background-color 0.2s;
}

.cell:hover:not(:disabled),
.cell:focus-visible {
  background-color: rgba(59, 130, 246, 0.12);
}

.cell:disabled {
  cursor: default;
}

.cell-x {
  color: #3b82f6;
}

.cell-o {
  color: #e74c3c;
}

.cell-win {
  background-color: rgba(46, 204, 113, 0.25);
  border-color: #2ecc71;
}
</style>
