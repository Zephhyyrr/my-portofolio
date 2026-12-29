<template>
  <div
    class="loading-screen"
    :class="{ 'fade-out': isFadingOut }"
    title="Click to skip"
    @click="finish"
  >
    <div class="glow glow-one"></div>
    <div class="glow glow-two"></div>

    <div class="loading-content">
      <div class="emblem" aria-hidden="true">
        <div class="ring ring-outer"></div>
        <div class="ring ring-inner"></div>
        <span class="monogram">F</span>
      </div>

      <h1 class="os-name" aria-label="FIRMAN OS">
        <span
          v-for="(letter, index) in letters"
          :key="index"
          class="letter"
          :style="{ animationDelay: `${index * 60}ms` }"
          aria-hidden="true"
        >{{ letter === ' ' ? '\u00a0' : letter }}</span>
      </h1>

      <div
        class="progress"
        role="progressbar"
        aria-label="Loading"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="progress"
      >
        <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
      </div>

      <div class="boot-line">
        <span>{{ message }}</span>
        <span>{{ progress }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';

const DURATION = 900;
const FADE = 300;

const emit = defineEmits(['loaded']);
const letters = 'FIRMAN OS'.split('');
const messages = ['Booting kernel...', 'Loading projects...', 'Preparing experience...', 'Starting desktop...'];

const progress = ref(0);
const isFadingOut = ref(false);
const message = computed(() => messages[Math.min(Math.floor(progress.value / 25), messages.length - 1)]);

let ticker = null;
let doneTimer = null;
let fadeTimer = null;

const finish = () => {
  if (isFadingOut.value) return;
  clearInterval(ticker);
  clearTimeout(doneTimer);
  progress.value = 100;
  isFadingOut.value = true;
  fadeTimer = setTimeout(() => emit('loaded'), FADE);
};

onMounted(() => {
  const start = Date.now();
  ticker = setInterval(() => {
    progress.value = Math.min(99, Math.round(((Date.now() - start) / DURATION) * 100));
  }, 40);
  // Timers, not animation frames, so loading still ends in a background tab
  doneTimer = setTimeout(finish, DURATION);
});

onBeforeUnmount(() => {
  clearInterval(ticker);
  clearTimeout(doneTimer);
  clearTimeout(fadeTimer);
});
</script>

<style scoped>
.loading-screen {
  position: fixed;
  inset: 0;
  z-index: 20000; /* above the taskbar */
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background: #140b22;
  color: #fff;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.loading-screen.fade-out {
  opacity: 0;
  transform: scale(1.08);
  pointer-events: none;
}

.glow {
  position: absolute;
  width: 55vmax;
  height: 55vmax;
  border-radius: 50%;
  opacity: 0.35;
  animation: drift 5s ease-in-out infinite alternate;
}

.glow-one {
  top: -25vmax;
  left: -20vmax;
  background: radial-gradient(circle, #a759cf, transparent 65%);
}

.glow-two {
  right: -20vmax;
  bottom: -25vmax;
  background: radial-gradient(circle, #da62a0, transparent 65%);
  animation-delay: -2.5s;
}

.loading-content {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(280px, 80vw);
}

.emblem {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 120px;
  height: 120px;
}

.ring {
  position: absolute;
  border-radius: 50%;
  border: 3px solid transparent;
}

.ring-outer {
  inset: 0;
  border-top-color: #a759cf;
  border-right-color: #da62a0;
  animation: spin 1.2s linear infinite;
}

.ring-inner {
  inset: 14px;
  border-bottom-color: #da62a0;
  border-left-color: #a759cf;
  animation: spin 0.9s linear infinite reverse;
}

.monogram {
  font-size: 2.6rem;
  font-weight: 800;
  animation: pulse 1.4s ease-in-out infinite;
}

.os-name {
  margin: 28px 0 20px;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 6px;
  white-space: nowrap;
}

.letter {
  display: inline-block;
  opacity: 0;
  animation: rise 0.4s ease forwards;
}

.progress {
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #a759cf, #da62a0);
  box-shadow: 0 0 12px #da62a0;
}

.boot-line {
  display: flex;
  justify-content: space-between;
  width: 100%;
  margin-top: 10px;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 0.8rem;
  opacity: 0.7;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  50% { transform: scale(1.12); text-shadow: 0 0 24px #da62a0; }
}

@keyframes rise {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes drift {
  to { transform: translate(6vmax, 4vmax) scale(1.15); }
}

@media (prefers-reduced-motion: reduce) {
  .glow,
  .ring,
  .monogram {
    animation: none;
  }

  .letter {
    opacity: 1;
    animation: none;
  }

  .loading-screen.fade-out {
    transform: none;
  }
}
</style>
