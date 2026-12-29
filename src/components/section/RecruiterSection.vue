<template>
  <div class="recruiter">
    <header class="intro">
      <img src="/foto_firman.png" alt="Firman Ardiansyah" class="photo" />
      <div>
        <h1 class="name">{{ profile.name }}</h1>
        <p class="headline">{{ profile.headline }}</p>
        <p class="school">{{ profile.school }}</p>
      </div>
    </header>

    <div class="actions">
      <v-btn class="resume-btn" variant="flat" :href="profile.resumeUrl" target="_blank">
        <v-icon class="mr-2">mdi-file-document</v-icon>Resume
      </v-btn>
      <v-btn variant="outlined" color="#a759cf" :href="profile.github" target="_blank">
        <v-icon class="mr-2">mdi-github</v-icon>GitHub
      </v-btn>
      <v-btn variant="outlined" color="#a759cf" :href="`mailto:${profile.email}`">
        <v-icon class="mr-2">mdi-email</v-icon>Email
      </v-btn>
      <v-btn variant="outlined" color="#a759cf" :href="profile.linkedin" target="_blank">
        <v-icon class="mr-2">mdi-linkedin</v-icon>LinkedIn
      </v-btn>
    </div>

    <h2 class="heading">Experience</h2>
    <ol class="timeline">
      <li v-for="job in experiences" :key="job.company" class="job">
        <article class="job-card">
          <header class="job-header">
            <h3 class="job-role">{{ job.role }}</h3>
            <span class="job-period">{{ job.period }}</span>
          </header>
          <p class="job-company">{{ job.company }}</p>
          <p class="job-unit">{{ job.unit }}</p>
          <ul class="job-points">
            <li v-for="point in job.points" :key="point">{{ point }}</li>
          </ul>
          <div class="job-stack">
            <span v-for="tech in job.stack" :key="tech" class="job-tech">{{ tech }}</span>
          </div>
        </article>
      </li>
    </ol>

    <h2 class="heading">Core Skills</h2>
    <div v-for="group in highlights.skillGroups" :key="group.label" class="skill-group">
      <h3 class="skill-label">{{ group.label }}</h3>
      <div class="skills">
        <v-chip v-for="skill in group.items" :key="skill" color="#a759cf" variant="tonal" size="small">
          {{ skill }}
        </v-chip>
      </div>
    </div>

    <h2 class="heading">Featured Projects</h2>
    <button
      v-for="project in featured"
      :key="project.title"
      type="button"
      class="project"
      @click="openProject(project)"
    >
      <img :src="project.image" alt="" class="thumb" loading="lazy" />
      <span class="project-text">
        <span class="project-title">{{ project.title }}</span>
        <span class="project-meta">{{ project.role }} · {{ project.technologies.join(', ') }}</span>
      </span>
      <v-icon size="small">mdi-chevron-right</v-icon>
    </button>

    <template v-if="highlighted.length">
      <h2 class="heading">Highlights</h2>
      <a
        v-for="certificate in highlighted"
        :key="certificate.title"
        class="project"
        :href="certificate.verifyUrl"
        target="_blank"
        rel="noopener"
      >
        <v-icon size="32" color="#a759cf">mdi-certificate</v-icon>
        <span class="project-text">
          <span class="project-title">{{ certificate.title }}</span>
          <span class="project-meta">{{ certificate.issuer }} · {{ certificate.date }}</span>
        </span>
        <v-icon size="small">mdi-open-in-new</v-icon>
      </a>
    </template>
  </div>
</template>

<script setup>
import { profile, highlights, experiences } from '@/data/profile';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import { useProjectViewer } from '@/composables/useProjectViewer';

const { openProject } = useProjectViewer();

const featured = highlights.projectTitles
  .map(title => projects.find(p => p.title === title))
  .filter(Boolean);
const highlighted = highlights.certificateTitles
  .map(title => certificates.find(c => c.title === title))
  .filter(Boolean);
</script>

<style scoped>
.recruiter {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 32px 20px;
}

.intro {
  display: flex;
  align-items: center;
  gap: 20px;
}

.photo {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
}

.name {
  font-size: 1.8rem;
  font-weight: 700;
  line-height: 1.2;
}

.headline {
  font-weight: 600;
  color: #a759cf;
}

.school {
  font-size: 0.9rem;
  opacity: 0.7;
}

.actions,
.skills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.actions {
  margin-top: 20px;
}

.skill-group {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  margin-bottom: 10px;
}

.skill-label {
  width: 130px;
  font-size: 0.85rem;
  font-weight: 600;
  opacity: 0.7;
}

.skill-group .skills {
  flex: 1;
  min-width: 220px;
}

.heading {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 28px 0 12px;
  width: fit-content;
  background: linear-gradient(90deg, #a759cf, #da62a0);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.resume-btn {
  background: linear-gradient(90deg, #a759cf, #da62a0);
  color: #fff;
}

.timeline {
  list-style: none;
  padding: 0;
}

.job {
  position: relative;
  padding: 0 0 16px 22px;
}

/* The line joining the entries, with a dot for each one */
.job::after {
  content: '';
  position: absolute;
  top: 30px;
  bottom: -20px;
  left: 4px;
  width: 2px;
  background: rgba(167, 89, 207, 0.3);
}

.job:last-child::after {
  display: none;
}

.job::before {
  content: '';
  position: absolute;
  top: 20px;
  left: 0;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: linear-gradient(90deg, #a759cf, #da62a0);
}

.job-card {
  padding: 16px 18px;
  border: 1px solid rgba(167, 89, 207, 0.25);
  border-radius: 14px;
  background: rgba(167, 89, 207, 0.05);
}

.job-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
}

.job-role {
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.3;
}

.job-period {
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(167, 89, 207, 0.14);
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.job-company {
  margin-top: 4px;
  font-weight: 600;
  color: #a759cf;
}

.job-unit {
  font-size: 0.8rem;
  opacity: 0.65;
}

.job-points {
  list-style: none;
  margin-top: 12px;
  padding: 0;
}

.job-points li {
  position: relative;
  padding-left: 16px;
  margin-bottom: 8px;
  font-size: 0.9rem;
  line-height: 1.6;
}

.job-points li::before {
  content: '';
  position: absolute;
  top: 0.65em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #da62a0;
}

.job-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.job-tech {
  padding: 2px 8px;
  border: 1px solid rgba(167, 89, 207, 0.35);
  border-radius: 6px;
  font-size: 0.75rem;
}

.project {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 12px;
  margin-bottom: 8px;
  border: 1px solid rgba(128, 128, 128, 0.3);
  border-radius: 12px;
  color: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.project:hover,
.project:focus-visible {
  border-color: #a759cf;
}

.thumb {
  width: 72px;
  height: 48px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 8px;
}

.project-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.project-title {
  font-weight: 600;
}

.project-meta {
  font-size: 0.8rem;
  opacity: 0.7;
}
</style>
