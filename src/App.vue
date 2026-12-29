<template>
  <v-app class="desktop-environment">
    <LoadingScreen v-if="isLoading" @loaded="handleLoaded" />

    <div v-show="!isLoading" class="desktop-background">
      <img :src="currentBackground" class="desktop-bg-image" alt="background" />
      <MenuBar />
      
      <div class="desktop-icons-container">
        <DesktopIcon 
          v-for="win in desktopWindows" 
          :key="win.id" 
          :windowData="win" 
        />
      </div>

      <WeatherWidget />
      <StickyNote />
      <MusicPlayer v-if="!isPoweredOff" />

      <WindowFrame 
        v-for="win in windows" 
        :key="win.id" 
        :windowData="win"
      >
        <component :is="getComponentForWindow(win.id)" :windowData="win" />
      </WindowFrame>
    </div>

    <SearchPalette :disabled="isLoading || isLocked || isPoweredOff" />

    <!-- System Overlays -->
    <LockScreen v-if="isLocked" />
    <PowerScreen v-if="isPoweredOff" />

    <!-- Shutdown Confirmation Dialog -->
    <v-dialog v-model="isShuttingDown" max-width="400" persistent>
      <v-card :theme="isDarkMode ? 'dark' : 'light'" class="rounded-xl pa-2">
        <v-card-title class="text-h6 font-weight-bold d-flex align-center">
          <v-icon color="error" class="mr-3">mdi-alert</v-icon>
          Shut Down
        </v-card-title>
        <v-card-text class="pt-2 pb-4">
          Are you sure you want to shut down the system?
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="cancelShutdown">Cancel</v-btn>
          <v-btn color="error" variant="flat" class="px-6 rounded-lg" @click="confirmShutdown">Shut Down</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Instagram Browser Prompt Dialog -->
    <v-dialog v-model="showBrowserPrompt" max-width="400">
      <v-card :theme="isDarkMode ? 'dark' : 'light'" class="rounded-xl pa-2">
        <v-card-title class="text-h6 font-weight-bold d-flex align-center">
          <v-icon color="info" class="mr-3">mdi-information</v-icon>
          Notice
        </v-card-title>
        <v-card-text class="pt-2 pb-4">
          For a better experience, it is recommended to open this website in a browser app (Chrome, Safari, etc.).
        </v-card-text>
        <v-card-actions>
          <v-btn variant="text" @click="showBrowserPrompt = false">Close</v-btn>
          <v-spacer></v-spacer>
          <v-btn color="primary" variant="flat" class="px-4 rounded-lg" @click="openInBrowser">
            <v-icon class="mr-2">mdi-open-in-new</v-icon>
            Open in Browser
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useWindows } from '@/composables/useWindows';
import { useTheme as useAppTheme } from '@/composables/useTheme';
import { useTheme as useVuetifyTheme } from 'vuetify';

import LoadingScreen from './components/LoadingScreen.vue';
import DesktopIcon from './components/desktop/DesktopIcon.vue';
import WindowFrame from './components/desktop/WindowFrame.vue';
import MenuBar from './components/desktop/MenuBar.vue';
import WeatherWidget from './components/widgets/WeatherWidget.vue';
import StickyNote from './components/widgets/StickyNote.vue';
import MusicPlayer from './components/widgets/MusicPlayer.vue';
import LockScreen from './components/desktop/LockScreen.vue';
import PowerScreen from './components/desktop/PowerScreen.vue';

import { useSystemState } from './composables/useSystemState';

import AboutSection from './components/section/AboutSection.vue';
import PortofolioSection from './components/section/PortofolioSection.vue';
import CertificateSection from './components/section/CertificateSection.vue';
import TechStackSection from './components/section/TechStackSection.vue';
import LinkedInSection from './components/section/LinkedInSection.vue';
import ChatSection from './components/section/ChatSection.vue';
import ContactSection from './components/section/ContactSection.vue';
import RecruiterSection from './components/section/RecruiterSection.vue';
import TerminalSection from './components/section/TerminalSection.vue';
import TicTacToeSection from './components/section/TicTacToeSection.vue';
import SearchPalette from './components/desktop/SearchPalette.vue';

const { windows, openWindow } = useWindows();
const { isDarkMode } = useAppTheme();
const vuetifyTheme = useVuetifyTheme();
const { isLocked, isShuttingDown, isPoweredOff, confirmShutdown, cancelShutdown } = useSystemState();

watch(isDarkMode, (newVal) => {
  vuetifyTheme.global.name.value = newVal ? 'dark' : 'light';
}, { immediate: true });

// Show all icons except music which is already a widget, but wait, music is an icon in the screenshot.
const desktopWindows = computed(() => windows);

const isLoading = ref(true);

const backgrounds = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2064&auto=format&fit=crop', // abstract colorful wave
  'https://images.unsplash.com/photo-1604871000636-074fa5117945?q=80&w=2070&auto=format&fit=crop', // artistic gradient
  'https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop', // abstract purple gradient
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=2070&auto=format&fit=crop'  // abstract colorful gradient
];
const currentBackground = ref(backgrounds[Math.floor(Math.random() * backgrounds.length)]);

// Direct links such as /#recruiter or /#projects open that app
const openFromHash = () => {
  const id = window.location.hash.slice(1);
  const win = windows.find(w => w.id === id);
  // External links are skipped: browsers block new tabs that no click asked for
  if (win && !win.externalUrl) openWindow(id);
};

const handleLoaded = () => {
  isLoading.value = false;
  openFromHash();
};

onMounted(() => window.addEventListener('hashchange', openFromHash));
onBeforeUnmount(() => window.removeEventListener('hashchange', openFromHash));

const showBrowserPrompt = ref(false);

onMounted(() => {
  const ua = navigator.userAgent || navigator.vendor || window.opera;
  if (ua.includes('Instagram')) {
    showBrowserPrompt.value = true;
  }
});

const openInBrowser = () => {
  // Ambil URL saat ini dan bersihkan parameter pelacakan (tracking) agar URL rapi
  const urlObj = new URL(window.location.href);
  urlObj.searchParams.delete('utm_source');
  urlObj.searchParams.delete('utm_medium');
  urlObj.searchParams.delete('utm_content');
  urlObj.searchParams.delete('fbclid');
  urlObj.searchParams.delete('igshid');
  const cleanUrl = urlObj.toString();

  const ua = navigator.userAgent || navigator.vendor || window.opera;
  const isAndroid = /android/i.test(ua);
  
  if (isAndroid) {
    // Memaksa buka di Chrome Android menggunakan Intent scheme dengan URL yang sudah bersih
    const scheme = urlObj.protocol.replace(':', '');
    const urlWithoutProtocol = cleanUrl.replace(/^https?:\/\//, '');
    window.location.href = `intent://${urlWithoutProtocol}#Intent;scheme=${scheme};package=com.android.chrome;end;`;
  } else {
    // Untuk iOS atau platform lain
    window.open(cleanUrl, '_blank');
  }
};

const getComponentForWindow = (id) => {
  switch (id) {
    case 'about':
      return AboutSection;
    case 'projects':
      return PortofolioSection;
    case 'certificates':
      return CertificateSection;
    case 'techstack':
      return TechStackSection;
    case 'linkedin':
      return LinkedInSection;
    case 'chat':
      return ChatSection;
    case 'contact':
      return ContactSection;
    case 'recruiter':
      return RecruiterSection;
    case 'terminal':
      return TerminalSection;
    case 'tictactoe':
      return TicTacToeSection;
    default:
      return null;
  }
};
</script>

<style src="@/assets/styles/app.css"></style>
