<template>
  <div class="memory">
    <p class="hint">Find all the matching pairs from my tech stack.</p>

    <div class="info">
      <span>Moves <strong>{{ moves }}</strong></span>
      <span role="status">{{ status }}</span>
    </div>

    <div class="cards">
      <button
        v-for="card in deck"
        :key="card.id"
        type="button"
        class="card"
        :class="{ flipped: isFaceUp(card), matched: matched.has(card.icon) }"
        :disabled="isFaceUp(card) || open.length === 2"
        :aria-label="isFaceUp(card) ? card.name : 'Hidden card'"
        @click="flip(card)"
      >
        <template v-if="isFaceUp(card)">
          <v-icon size="30" color="#a759cf">{{ card.icon }}</v-icon>
          <span class="card-name">{{ card.name }}</span>
        </template>
        <v-icon v-else size="26" color="#fff">mdi-help</v-icon>
      </button>
    </div>

    <v-btn color="#a759cf" variant="flat" class="mt-4" @click="reset">
      <v-icon class="mr-2">mdi-restart</v-icon>
      New Game
    </v-btn>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue';
import { createDeck } from '@/utils/memory';
import { techStack } from '@/data/techStack';

const PAIRS = 8;

const deck = ref(createDeck(techStack.items, PAIRS));
const open = ref([]);
const matched = ref(new Set());
const moves = ref(0);
let timer = null;

const isFaceUp = card => matched.value.has(card.icon) || open.value.some(c => c.id === card.id);
const status = computed(() => (matched.value.size === PAIRS ? `Done in ${moves.value} moves!` : `${matched.value.size}/${PAIRS} pairs`));

const flip = (card) => {
  if (isFaceUp(card) || open.value.length === 2) return;
  open.value.push(card);
  if (open.value.length < 2) return;

  moves.value += 1;
  const [first, second] = open.value;
  if (first.icon === second.icon) {
    matched.value.add(first.icon);
    open.value = [];
  } else {
    timer = setTimeout(() => { open.value = []; }, 800);
  }
};

const reset = () => {
  clearTimeout(timer);
  deck.value = createDeck(techStack.items, PAIRS);
  open.value = [];
  matched.value = new Set();
  moves.value = 0;
};

onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.memory {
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
  gap: 24px;
  margin-bottom: 12px;
  font-weight: 600;
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  width: min(360px, 100%);
}

.card {
  aspect-ratio: 3 / 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 4px;
  border-radius: 10px;
  border: 2px solid transparent;
  background: linear-gradient(135deg, #a759cf, #da62a0);
  cursor: pointer;
}

.card.flipped {
  background: rgba(167, 89, 207, 0.08);
  border-color: rgba(167, 89, 207, 0.4);
  cursor: default;
}

.card.matched {
  background: rgba(46, 204, 113, 0.18);
  border-color: #2ecc71;
}

.card-name {
  font-size: 0.65rem;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  overflow-wrap: anywhere;
}
</style>
