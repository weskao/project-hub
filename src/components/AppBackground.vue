<script setup lang="ts">
import { projects } from '../config/projects.ts'
import { site } from '../config/site.ts'
import ProjectArtwork from './ProjectArtwork.vue'

// Fixed, decorative layers behind the whole page. Only the ambient light and the traces move,
// with transform alone; CSS animations are suspended by the browser while the page is hidden.
defineProps<{ motion: boolean }>()
const watermark = projects.find(project => project.enabled && project.id === site.background.watermarkProjectId)
</script>

<template>
  <div class="app-bg" :class="{ 'app-bg--motion': motion }" aria-hidden="true">
    <div class="app-bg__ambient" />
    <!-- Same sources as the project card, so the watermark costs no extra download. -->
    <ProjectArtwork v-if="watermark" class="app-bg__skyline" :images="watermark.images" layout="immersive" decorative />
    <div class="app-bg__traces" />
    <span class="app-bg__watermark-text">{{ site.background.watermarkText }}</span>
  </div>
</template>

<style scoped>
.app-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  background: var(--bg-base);
  pointer-events: none;
}

.app-bg__ambient {
  position: absolute;
  inset: -12%;
  background: var(--bg-ambient);
}
.app-bg--motion .app-bg__ambient {
  animation: ambient-drift var(--dur-ambient) var(--ease-ambient) infinite alternate;
}

.app-bg .app-bg__skyline {
  position: absolute;
  top: 0;
  right: 0;
  width: var(--bg-watermark-width);
  aspect-ratio: var(--bg-watermark-ratio);
  background: none;
  opacity: var(--bg-watermark-opacity);
  mask-image: var(--bg-watermark-mask);
  mask-composite: intersect;
}

/* Two curved light traces: the rims of one large tilted ring and its echo. */
.app-bg__traces {
  position: absolute;
  top: var(--bg-trace-top);
  right: calc(var(--bg-trace-size) * -0.28);
  width: var(--bg-trace-size);
  aspect-ratio: 1;
  border-top: var(--edge-width) solid var(--bg-trace);
  border-radius: 50%;
  box-shadow: var(--bg-trace-glow);
  transform: rotate(-8deg);
}
.app-bg__traces::after {
  content: "";
  position: absolute;
  inset: 9%;
  border-top: var(--edge-width) solid var(--bg-trace-faint);
  border-radius: 50%;
  transform: rotate(14deg);
}
.app-bg--motion .app-bg__traces {
  animation: trace-drift var(--dur-traces) var(--ease-ambient) infinite alternate;
}

.app-bg__watermark-text {
  position: absolute;
  right: calc(var(--space-4) + var(--safe-right));
  bottom: calc(var(--space-4) + var(--safe-bottom));
  color: var(--bg-watermark-text-color);
  font-family: var(--font-display);
  font-size: var(--bg-watermark-text-size);
  font-weight: 700;
  line-height: 1;
  letter-spacing: var(--track-tight);
}
</style>
