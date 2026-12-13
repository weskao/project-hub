<script setup lang="ts">
import { categoryOf, type Project } from '../catalog'
defineProps<{ project: Project; eager: boolean }>()
const asset = (name: string) => import.meta.env.BASE_URL + 'images/' + name
</script>

<template>
  <article class="project-card">
    <a class="project-image" :href="project.url" :aria-label="'開啟 ' + project.title">
      <img :src="asset(project.image)" :alt="project.imageAlt" width="960" height="540" :loading="eager ? 'eager' : 'lazy'" decoding="async">
    </a>
    <div class="card-content">
      <p class="project-subtitle">{{ project.subtitle }}</p>
      <h3>{{ project.title }}</h3>
      <p class="project-description">{{ project.description }}</p>
      <ul class="tags" aria-label="專案技術與類型">
        <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
      </ul>
      <div class="card-actions">
        <a class="project-primary" :href="project.url">
          {{ categoryOf(project.category) === 'games' ? '開始遊玩' : '開啟網站' }} <span aria-hidden="true">↗</span>
        </a>
        <a class="secondary" :href="project.secondary.url">{{ project.secondary.label }} <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </article>
</template>
