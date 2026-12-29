<template>
  <div ref="screenEl" class="terminal" @click="focusInput">
    <div v-for="(entry, index) in history" :key="index" class="row" :class="{ command: entry.isCommand }">
      <a v-if="entry.href" :href="entry.href" target="_blank" rel="noopener">{{ entry.text }}</a>
      <template v-else>{{ entry.text }}</template>
    </div>

    <form class="prompt" @submit.prevent="submit">
      <span class="prompt-sign">visitor@firman-os:~$</span>
      <input
        ref="inputEl"
        v-model="input"
        class="prompt-input"
        aria-label="Terminal command"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        @keydown.up.prevent="recall(-1)"
        @keydown.down.prevent="recall(1)"
      />
    </form>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';
import { useWindows } from '@/composables/useWindows';
import { useProjectViewer } from '@/composables/useProjectViewer';
import { runCommand } from '@/utils/terminalCommands';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import { techStack } from '@/data/techStack';

const props = defineProps({
  windowData: {
    type: Object,
    required: true
  }
});

const { windows, openWindow } = useWindows();
const { openProject } = useProjectViewer();

const history = ref([{ text: 'Welcome to FIRMAN OS terminal. Type "help" to start.' }]);
const input = ref('');
const inputEl = ref(null);
const screenEl = ref(null);
const typed = [];
let cursor = 0;

const focusInput = () => {
  // Keep text selection (for copying output) from being cleared
  if (!window.getSelection()?.toString()) inputEl.value?.focus();
};

const scrollToBottom = () => nextTick(() => {
  // The window content wrapper is the element that actually scrolls
  inputEl.value?.scrollIntoView({ block: 'nearest' });
});

const submit = () => {
  const value = input.value;
  input.value = '';
  if (value.trim()) typed.push(value);
  cursor = typed.length;

  const { lines, action } = runCommand(value, { profile, projects, certificates, techStack, apps: windows });
  if (action?.type === 'clear') {
    history.value = [];
    return;
  }

  history.value.push({ text: `visitor@firman-os:~$ ${value}`, isCommand: true }, ...lines);
  scrollToBottom();

  if (action?.type === 'open') openWindow(action.id);
  if (action?.type === 'project') openProject(action.project);
};

const recall = (step) => {
  cursor = Math.min(Math.max(cursor + step, 0), typed.length);
  input.value = typed[cursor] ?? '';
};

watch(() => props.windowData.isFocused, (isFocused) => {
  if (isFocused) nextTick(() => inputEl.value?.focus({ preventScroll: true }));
});
</script>

<style scoped>
.terminal {
  min-height: 100%;
  padding: 16px;
  background-color: #0d1117;
  color: #d1d5db;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 0.9rem;
  cursor: text;
}

.row {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.row a {
  color: #60a5fa;
}

.command {
  color: #4ade80;
  margin-top: 8px;
}

.prompt {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.prompt-sign {
  color: #4ade80;
}

.prompt-input {
  flex: 1;
  min-width: 120px;
  background: transparent;
  border: none;
  outline: none;
  color: inherit;
  font: inherit;
}
</style>
