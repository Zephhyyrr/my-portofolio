<template>
  <div class="sweeper">
    <p class="hint">Open every square without a bug. A number shows how many bugs touch that square.</p>

    <div class="info">
      <span><v-icon size="18">mdi-bug</v-icon> {{ bugsLeft }}</span>
      <span role="status">{{ status }}</span>
    </div>

    <div class="board" :style="{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }">
      <button
        v-for="(cell, index) in board"
        :key="index"
        type="button"
        class="cell"
        :class="{
          open: cell.open,
          bug: cell.open && cell.bug,
          [`n${cell.count}`]: cell.open && !cell.bug
        }"
        :disabled="isOver"
        :aria-label="describe(cell, index)"
        @click="press(index)"
        @contextmenu.prevent="toggleFlag(index)"
      >
        <v-icon v-if="cell.open && cell.bug" size="18">mdi-bug</v-icon>
        <v-icon v-else-if="cell.flag" size="16" color="#da62a0">mdi-flag</v-icon>
        <template v-else-if="cell.open && cell.count">{{ cell.count }}</template>
      </button>
    </div>

    <div class="actions">
      <v-btn
        :variant="flagMode ? 'flat' : 'outlined'"
        color="#a759cf"
        :aria-pressed="flagMode"
        @click="flagMode = !flagMode"
      >
        <v-icon class="mr-2">mdi-flag</v-icon>
        Flag mode
      </v-btn>
      <v-btn color="#a759cf" variant="flat" @click="reset">
        <v-icon class="mr-2">mdi-restart</v-icon>
        New Game
      </v-btn>
    </div>
    <p class="hint">On a computer you can also right-click to place a flag.</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { SIZE, BUGS, emptyBoard, placeBugs, openCell, isWon } from '@/utils/bugSweeper';

const board = ref(emptyBoard());
const started = ref(false);
const lost = ref(false);
const flagMode = ref(false);

const won = computed(() => started.value && !lost.value && isWon(board.value));
const isOver = computed(() => lost.value || won.value);
const bugsLeft = computed(() => BUGS - board.value.filter(cell => cell.flag).length);
const status = computed(() => {
  if (lost.value) return 'You hit a bug!';
  if (won.value) return 'All clear, you win!';
  return started.value ? 'Keep going' : 'Tap any square to start';
});

const toggleFlag = (index) => {
  const cell = board.value[index];
  if (!isOver.value && !cell.open) cell.flag = !cell.flag;
};

const press = (index) => {
  if (isOver.value) return;
  if (flagMode.value) return toggleFlag(index);

  const cell = board.value[index];
  if (cell.open || cell.flag) return;

  if (!started.value) {
    placeBugs(board.value, index);
    started.value = true;
  }
  openCell(board.value, index);

  if (cell.bug) {
    lost.value = true;
    board.value.forEach(other => { if (other.bug) other.open = true; });
  }
};

const reset = () => {
  board.value = emptyBoard();
  started.value = false;
  lost.value = false;
  flagMode.value = false;
};

const describe = (cell, index) => {
  const place = `Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}`;
  if (cell.open) return `${place}: ${cell.bug ? 'bug' : `${cell.count} bugs nearby`}`;
  return `${place}: ${cell.flag ? 'flagged' : 'closed'}`;
};
</script>

<style scoped>
.sweeper {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.hint {
  font-size: 0.85rem;
  opacity: 0.7;
  text-align: center;
  margin: 8px 0;
}

.info {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  font-weight: 600;
  margin-bottom: 12px;
}

.board {
  display: grid;
  gap: 3px;
  width: min(360px, 100%);
}

.cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: rgba(167, 89, 207, 0.3);
  font-weight: 700;
  cursor: pointer;
  user-select: none;
}

.cell:hover:not(:disabled):not(.open) {
  background: rgba(167, 89, 207, 0.45);
}

.cell:disabled {
  cursor: default;
}

.cell.open {
  background: rgba(128, 128, 128, 0.12);
  cursor: default;
}

.cell.bug {
  background: rgba(231, 76, 60, 0.35);
}

.n1 { color: #3b82f6; }
.n2 { color: #22a35a; }
.n3 { color: #e74c3c; }
.n4, .n5, .n6, .n7, .n8 { color: #a759cf; }

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}
</style>
