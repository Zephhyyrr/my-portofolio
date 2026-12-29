<template>
  <div class="portfolio-container">
    <div class="header" data-aos="fade-up" data-aos-delay="100" data-aos-duration="800">
      <h1 class="gradient-text">Tech Stack</h1>
      <p class="subtitle">
        Technologies and tools I work with
      </p>
    </div>

    <div class="tech-categories" data-aos="fade-up" data-aos-delay="300" data-aos-duration="800">
      <div class="tech-items">
        <div v-for="(tech, techIndex) in techStack.items" :key="techIndex" class="tech-item" :data-aos="'zoom-in'"
          :data-aos-delay="100 + techIndex * 100">
          <div class="tech-icon" :style="{ backgroundColor: tech.color || '#f3f4f6' }">
            <v-icon size="x-large" :color="tech.iconColor || '#3b82f6'">{{ tech.icon }}</v-icon>
          </div>
          <span class="tech-name">{{ tech.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { techStack } from '@/data/techStack';
</script>

<style scoped src="@/assets/styles/portofolio.css"></style>
