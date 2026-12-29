import { ref } from 'vue';

const isSearchOpen = ref(false);

export function useSearch() {
  const openSearch = () => {
    isSearchOpen.value = true;
  };

  return { isSearchOpen, openSearch };
}
