<template>
  <div class="games">
    <!-- Console-style game picker -->
    <div
      v-show="!playing"
      ref="pickerEl"
      class="console"
      tabindex="0"
      role="group"
      aria-label="Choose a game with the left and right arrows"
      @keydown.left.prevent="move(-1)"
      @keydown.right.prevent="move(1)"
      @keydown.enter.self="play"
      @pointerdown="swipeStart"
      @pointerup="swipeEnd"
    >
      <h1 class="console-title">Select Game</h1>

      <div class="shelf">
        <button
          v-for="(game, index) in games"
          :key="game.id"
          type="button"
          class="disc"
          :class="{ selected: index === selected }"
          :style="discStyle(index)"
          :aria-current="index === selected"
          @click="pick(index)"
        >
          <v-icon size="56">{{ game.icon }}</v-icon>
          <span class="disc-title">{{ game.title }}</span>
        </button>
      </div>

      <p class="description">{{ games[selected].description }}</p>

      <div class="controls">
        <button type="button" class="arrow" aria-label="Previous game" :disabled="selected === 0" @click="move(-1)">
          <v-icon>mdi-chevron-left</v-icon>
        </button>
        <button type="button" class="play" @click="play">
          <v-icon class="mr-1">mdi-play</v-icon>
          Play
        </button>
        <button type="button" class="arrow" aria-label="Next game" :disabled="selected === games.length - 1" @click="move(1)">
          <v-icon>mdi-chevron-right</v-icon>
        </button>
      </div>

      <div class="dots" aria-hidden="true">
        <span v-for="(game, index) in games" :key="game.id" class="dot" :class="{ active: index === selected }"></span>
      </div>
    </div>

    <div v-show="playing" class="stage">
      <div class="stage-header">
        <button type="button" class="back" @click="playing = null">
          <v-icon size="20">mdi-chevron-left</v-icon>
          Games
        </button>
        <h2 class="stage-title">{{ games[selected].title }}</h2>
      </div>

      <!-- v-show keeps each game's progress when going back to the picker -->
      <component
        :is="game.component"
        v-for="game in games"
        v-show="playing === game.id"
        :key="game.id"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';
import TicTacToeGame from '@/components/games/TicTacToeGame.vue';
import BugSweeperGame from '@/components/games/BugSweeperGame.vue';
import MemoryGame from '@/components/games/MemoryGame.vue';

const props = defineProps({
  windowData: {
    type: Object,
    required: true
  }
});

const games = [
  { id: 'sweeper', title: 'Bug Sweeper', icon: 'mdi-bug', description: 'Clear the board without stepping on a bug.', component: BugSweeperGame },
  { id: 'tictactoe', title: 'Tic-Tac-Toe', icon: 'mdi-grid', description: 'Three in a row against the computer.', component: TicTacToeGame },
  { id: 'memory', title: 'Memory Card', icon: 'mdi-cards', description: 'Match the pairs from my tech stack.', component: MemoryGame }
];

const SWIPE_DISTANCE = 40;

const selected = ref(1);
const playing = ref(null);
const pickerEl = ref(null);
let startX = null;
let swiped = false;

const move = (step) => {
  selected.value = Math.min(Math.max(selected.value + step, 0), games.length - 1);
};

const play = () => {
  playing.value = games[selected.value].id;
};

// A click on a side card brings it to the middle; on the middle card it starts the game
const pick = (index) => {
  if (swiped) return;
  if (index === selected.value) play();
  else selected.value = index;
};

const swipeStart = (event) => {
  startX = event.clientX;
  swiped = false;
};

const swipeEnd = (event) => {
  if (startX === null) return;
  const distance = event.clientX - startX;
  startX = null;
  if (Math.abs(distance) < SWIPE_DISTANCE) return;
  swiped = true;
  move(distance < 0 ? 1 : -1);
};

const discStyle = (index) => {
  const offset = index - selected.value;
  return {
    transform: `translateX(calc(${offset} * var(--step))) scale(${offset === 0 ? 1 : 0.72})`,
    opacity: Math.abs(offset) > 1 ? 0 : offset === 0 ? 1 : 0.5,
    zIndex: games.length - Math.abs(offset)
  };
};

// Ready for the arrow keys as soon as the window is in front
watch(() => [props.windowData.isFocused, playing.value], ([isFocused]) => {
  if (isFocused && !playing.value) nextTick(() => pickerEl.value?.focus({ preventScroll: true }));
});
</script>

<style scoped>
.games {
  width: 100%;
  /* Also cover the window's 20px bottom padding, so no light strip shows under the picker */
  min-height: calc(100% + 20px);
  margin-bottom: -20px;
  display: flex;
  flex-direction: column;
}

.console {
  --step: 180px;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 0;
  overflow: hidden;
  color: #fff;
  background: radial-gradient(circle at 50% 0%, #4a2466, #140b22 70%);
  outline: none;
  user-select: none;
  touch-action: pan-y; /* leave vertical scrolling to the page, keep sideways swipes */
}

.console-title {
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 4px;
  text-transform: uppercase;
  opacity: 0.8;
}

.shelf {
  position: relative;
  width: 100%;
  height: 230px;
  margin-top: 16px;
}

.disc {
  position: absolute;
  top: 20px;
  left: calc(50% - 90px);
  width: 180px;
  height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border-radius: 24px;
  border: 2px solid rgba(255, 255, 255, 0.15);
  background: linear-gradient(135deg, #a759cf, #da62a0);
  cursor: pointer;
  transition: transform 0.35s ease, opacity 0.35s ease, box-shadow 0.35s ease;
}

.disc.selected {
  border-color: #fff;
  box-shadow: 0 0 40px rgba(218, 98, 160, 0.65);
}

.disc-title {
  font-weight: 700;
}

.description {
  min-height: 3em;
  padding: 0 24px;
  text-align: center;
  opacity: 0.85;
}

.controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.arrow {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.35);
  cursor: pointer;
}

.arrow:disabled {
  opacity: 0.25;
  cursor: default;
}

.play {
  display: flex;
  align-items: center;
  padding: 10px 28px;
  border-radius: 999px;
  background: #fff;
  color: #6b2d8c;
  font-weight: 700;
  cursor: pointer;
}

.dots {
  display: flex;
  gap: 8px;
  margin-top: 20px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transition: width 0.3s ease, background 0.3s ease;
}

.dot.active {
  width: 22px;
  border-radius: 999px;
  background: #fff;
}

.stage {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 16px;
}

.stage-header {
  display: grid;
  grid-template-columns: 90px 1fr 90px;
  align-items: center;
  margin-bottom: 4px;
}

.back {
  display: flex;
  align-items: center;
  color: #a759cf;
  font-weight: 600;
  cursor: pointer;
}

.stage-title {
  font-size: 1.3rem;
  font-weight: 700;
  text-align: center;
}

@media (max-width: 768px) {
  .console {
    --step: 140px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .disc,
  .dot {
    transition: none;
  }
}
</style>
