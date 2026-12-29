<template>
  <div class="portfolio-container">
    <div class="header" data-aos="fade-up" data-aos-delay="100" data-aos-duration="800">
      <h1 class="gradient-text">My Certificates</h1>
      <p class="subtitle">
        Professional certifications and achievements
      </p>
    </div>

    <v-row>
      <v-col v-for="(certificate, index) in certificates" :key="index" cols="12" sm="6" md="4" :data-aos="'fade-up'"
        :data-aos-delay="100 * (index + 1)" data-aos-duration="800">
        <v-card variant="outlined" class="certificate-card">
          <v-img :src="certificate.image" contain class="certificate-img" height="220px"></v-img>

          <v-card-title class="text-subtitle-1 font-weight-bold">{{ certificate.title }}</v-card-title>
          <v-card-subtitle>Issued by: {{ certificate.issuer }}</v-card-subtitle>

          <v-card-text>
            <p class="text-body-2 text-grey-darken-1 mb-1">{{ certificate.date }}</p>
            <p class="text-caption text-grey" v-if="certificate.credentialId">
              Credential ID: {{ certificate.credentialId }}
            </p>
          </v-card-text>

          <v-card-actions>
            <v-btn v-if="certificate.verifyUrl" class="verify-btn ml-2 mb-2" variant="flat" :href="certificate.verifyUrl"
              target="_blank">
              Verify
              <v-icon class="ml-1" size="small">mdi-check-circle</v-icon>
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { certificates } from '@/data/certificates';
</script>

<style scoped src="@/assets/styles/portofolio.css"></style>
<style scoped>
.certificate-img {
    background-color: #f9f9f9;
}
</style>
