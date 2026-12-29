<template>
  <div class="contact-container">
    <h1 class="contact-title">Contact Me</h1>
    <p class="contact-subtitle">Open to opportunities and collaborations</p>

    <div class="contact-list">
      <a
        v-for="contact in contacts"
        :key="contact.label"
        :href="contact.href"
        target="_blank"
        rel="noopener"
        class="contact-item"
      >
        <v-icon size="28" class="contact-icon">{{ contact.icon }}</v-icon>
        <span class="contact-text">
          <span class="contact-label">{{ contact.label }}</span>
          <span class="contact-value">{{ contact.value }}</span>
        </span>
        <v-icon size="small">mdi-open-in-new</v-icon>
      </a>
    </div>
  </div>
</template>

<script setup>
import { profile } from '@/data/profile';

const contacts = [
  {
    label: 'Email',
    value: profile.email,
    href: `mailto:${profile.email}`,
    icon: 'mdi-email'
  },
  {
    label: 'GitHub',
    value: 'github.com/Zephhyyrr',
    href: profile.github,
    icon: 'mdi-github'
  },
  {
    label: 'LinkedIn',
    value: 'Firman Ardiansyah',
    href: profile.linkedin,
    icon: 'mdi-linkedin'
  },
  {
    label: 'Instagram',
    value: '@firman.ard04',
    href: profile.instagram,
    icon: 'mdi-instagram'
  }
];
</script>

<style scoped>
.contact-container {
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 40px 20px;
  text-align: center;
}

.contact-title {
  font-size: 2rem;
  font-weight: 700;
}

.contact-subtitle {
  margin-bottom: 32px;
  opacity: 0.7;
}

.contact-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border: 1px solid rgba(128, 128, 128, 0.3);
  border-radius: 12px;
  color: inherit;
  text-decoration: none;
  text-align: left;
  transition: border-color 0.2s, transform 0.2s;
}

.contact-item:hover,
.contact-item:focus-visible {
  border-color: #3b82f6;
  transform: translateY(-2px);
}

.contact-icon {
  color: #3b82f6;
}

.contact-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.contact-label {
  font-weight: 600;
}

.contact-value {
  font-size: 0.85rem;
  opacity: 0.7;
  overflow-wrap: anywhere;
}
</style>
