<template>
  <div class="portfolio-container">
    <div class="header" data-aos="fade-up" data-aos-delay="100" data-aos-duration="800">
      <h1 class="gradient-text">My Projects</h1>
      <p class="subtitle">
        Explore my journey through various technical projects
      </p>
    </div>

    <div class="filter-container mb-6 d-flex flex-wrap justify-center gap-2">
      <v-chip
        v-for="category in categories"
        :key="category"
        class="filter-chip ma-1"
        :class="{ 'active-filter': selectedCategory === category }"
        @click="selectedCategory = category"
        variant="outlined"
      >
        {{ category }}
      </v-chip>
    </div>
    <v-row justify="center">
      <v-col v-for="(project, index) in filteredProjects" :key="index" cols="12" sm="6" md="4" :data-aos="'fade-up'"
        :data-aos-delay="100 * (index + 1)" data-aos-duration="800">
        <v-card variant="outlined" class="project-card">
          <v-img :src="project.image" height="200px" cover></v-img>

          <v-card-title>
            {{ project.title }}
          </v-card-title>

          <v-card-subtitle>
            Role: {{ project.role }}
          </v-card-subtitle>

          <v-card-text class="description-text">
            {{ truncateText(project.description) }}
          </v-card-text>

          <v-card-actions>
            <v-btn class="custom-btn" variant="flat" @click="showProjectDetails(project)">
              Details
              <v-icon class="ml-1">mdi-arrow-right</v-icon>
            </v-btn>
            <v-btn v-if="project.githubUrl" class="demo-btn" variant="text" @click="openLinkInBrowser(project.githubUrl, project.title)">
              Publication Link
              <v-icon class="ml-1">mdi-open-in-new</v-icon>
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- Dialog for Project Details -->
    <v-dialog v-model="dialogVisible" max-width="800px">
      <v-card v-if="selectedProject" class="dialog-card">
        <v-img :src="selectedProject.image" height="250px" cover></v-img>
        <v-card-title class="dialog-title">{{ selectedProject.title }}</v-card-title>
        <v-card-subtitle>Role: {{ selectedProject.role }}</v-card-subtitle>
        <v-card-text>
          <p class="full-description">{{ selectedProject.description }}</p>
          <div v-if="selectedProject.technologies && selectedProject.technologies.length > 0"
            class="technologies-section">
            <h3 class="mb-2 text-subtitle-1 font-weight-bold">Technologies Used:</h3>
            <div class="technology-tags">
              <v-chip v-for="(tech, techIndex) in selectedProject.technologies" :key="techIndex" class="tech-chip">
                {{ tech }}
              </v-chip>
            </div>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn v-if="selectedProject.githubUrl" class="demo-btn" variant="text" @click="openLinkInBrowser(selectedProject.githubUrl, selectedProject.title)">
            Publication Link
            <v-icon class="ml-1">mdi-open-in-new</v-icon>
          </v-btn>
          <v-btn class="demo-btn" variant="text" @click="dialogVisible = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { projects } from '@/data/projects';
import { ref, computed, watch } from 'vue';
import { useWindows } from '@/composables/useWindows';
import { useProjectViewer } from '@/composables/useProjectViewer';

const { addTabToWindow } = useWindows();

const dialogVisible = ref(false);
const selectedProject = ref(null);

const selectedCategory = ref('All');
const categories = ['All', 'Mobile App', 'Backend', 'Fullstack', 'Frontend', 'AI / ML'];

const filteredProjects = computed(() => {
  if (selectedCategory.value === 'All') return projects;
  return projects.filter(project => project.category === selectedCategory.value);
});

const truncateText = (text) => {
  const maxLength = 100;
  if (text.length <= maxLength) {
    return text;
  }
  let lastSpace = text.lastIndexOf(' ', maxLength);
  if (lastSpace === -1) lastSpace = maxLength;
  return text.substring(0, lastSpace) + '...';
};

const showProjectDetails = (project) => {
  selectedProject.value = project;
  dialogVisible.value = true;
};

// Show the project asked for by search, the terminal or Recruiter Mode
const { requestedProject } = useProjectViewer();
watch(requestedProject, (project) => {
  if (!project) return;
  selectedCategory.value = 'All';
  showProjectDetails(project);
  requestedProject.value = null;
});

const openLinkInBrowser = (url, title) => {
  // Many sites like GitHub block iframes for security (X-Frame-Options).
  // We will open them in a real new tab.
  if (url.includes('github.com') || url.includes('google.com')) {
    window.open(url, '_blank');
  } else {
    dialogVisible.value = false;
    addTabToWindow('projects', {
      id: 'tab-' + Date.now(),
      title: title || 'Web Page',
      type: 'iframe',
      url: url
    });
  }
};
</script>

<style scoped src="@/assets/styles/portofolio.css"></style>
