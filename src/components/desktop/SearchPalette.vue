<template>
  <v-dialog v-model="isSearchOpen" max-width="560" scrollable>
    <v-card :theme="isDarkMode ? 'dark' : 'light'" class="rounded-xl">
      <div class="search-bar">
        <v-icon>mdi-magnify</v-icon>
        <input
          v-model="query"
          class="search-input"
          placeholder="Search apps, projects, certificates, tech..."
          aria-label="Search"
          autocomplete="off"
          autofocus
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="choose(results[selected])"
        />
      </div>

      <v-card-text class="pa-2 results">
        <button
          v-for="(item, index) in results"
          :key="`${item.group}-${item.title}`"
          type="button"
          class="result"
          :class="{ selected: index === selected }"
          @mouseenter="selected = index"
          @click="choose(item)"
        >
          <v-icon size="20">{{ item.icon }}</v-icon>
          <span class="result-title">{{ item.title }}</span>
          <span class="result-group">{{ item.group }}</span>
        </button>
        <p v-if="results.length === 0" class="empty">Nothing found for "{{ query }}".</p>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useSearch } from '@/composables/useSearch';
import { useWindows } from '@/composables/useWindows';
import { useProjectViewer } from '@/composables/useProjectViewer';
import { useTheme } from '@/composables/useTheme';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import { techStack } from '@/data/techStack';

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  }
});

const { isSearchOpen } = useSearch();
const { windows, openWindow } = useWindows();
const { openProject } = useProjectViewer();
const { isDarkMode } = useTheme();

const query = ref('');
const selected = ref(0);

const items = [
  ...windows.map(w => ({ group: 'App', title: w.title, icon: w.icon, keywords: w.id, run: () => openWindow(w.id) })),
  ...projects.map(p => ({
    group: 'Project',
    title: p.title,
    icon: 'mdi-folder-outline',
    keywords: [p.category, p.role, ...p.technologies].join(' '),
    run: () => openProject(p)
  })),
  ...certificates.map(c => ({ group: 'Certificate', title: c.title, icon: 'mdi-certificate', keywords: c.issuer, run: () => openWindow('certificates') })),
  ...techStack.items.map(t => ({ group: 'Tech', title: t.name, icon: t.icon, keywords: '', run: () => openWindow('techstack') }))
];

// With nothing typed, show just the apps; every typed word must match something
const results = computed(() => {
  const words = query.value.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return items.filter(item => item.group === 'App');
  return items.filter(item => {
    const text = `${item.title} ${item.group} ${item.keywords}`.toLowerCase();
    return words.every(word => text.includes(word));
  });
});

watch(query, () => { selected.value = 0; });
watch(isSearchOpen, (isOpen) => {
  if (!isOpen) query.value = '';
});

const move = (step) => {
  const count = results.value.length;
  if (count === 0) return;
  selected.value = (selected.value + step + count) % count;
  nextTick(() => document.querySelector('.result.selected')?.scrollIntoView({ block: 'nearest' }));
};

const choose = (item) => {
  if (!item) return;
  isSearchOpen.value = false;
  item.run();
};

const onKeydown = (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!props.disabled) isSearchOpen.value = !isSearchOpen.value;
  }
};

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(128, 128, 128, 0.25);
}

.search-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: inherit;
  font-size: 1rem;
}

.results {
  max-height: 50vh;
}

.result {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  text-align: left;
}

.result.selected {
  background-color: rgba(59, 130, 246, 0.15);
}

.result-title {
  flex: 1;
}

.result-group {
  font-size: 0.75rem;
  opacity: 0.6;
}

.empty {
  padding: 12px;
  text-align: center;
  opacity: 0.7;
}
</style>
