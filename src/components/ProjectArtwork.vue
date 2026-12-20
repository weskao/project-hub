<script setup lang="ts">
import { computed, ref } from 'vue'
import { asset } from '../asset.ts'
import { pictureSources } from '../catalog.ts'
import type { CardLayout } from '../config/categories.ts'
import type { ProjectImages } from '../config/projects.ts'

// decorative: background use — no alt text, and nothing at all when the file fails.
const props = defineProps<{ images: ProjectImages; layout: CardLayout; alt?: string; eager?: boolean; decorative?: boolean }>()
const picture = computed(() => pictureSources(props.images, props.layout))
const failed = ref(false)
const backdrop = ref<string>()

function updateBackdrop(event: Event) {
  if (props.layout !== 'compact' || props.decorative) return
  const image = event.currentTarget as HTMLImageElement
  backdrop.value = `url(${JSON.stringify(image.currentSrc)})`
}
</script>

<template>
  <div v-if="!(failed && decorative)" class="artwork">
    <div
      v-if="backdrop && !failed"
      class="artwork__backdrop"
      :style="{ backgroundImage: backdrop }"
      aria-hidden="true"
    />
    <picture v-if="!failed">
      <source
        v-for="source in picture.sources"
        :key="source.variant"
        :media="source.media"
        :srcset="asset(source.srcset)"
        :sizes="picture.sizes"
        :width="source.width"
        :height="source.height"
      >
      <!-- loading comes before src so the lazy hint is known when the request is decided -->
      <img
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : undefined"
        decoding="async"
        :src="asset(picture.fallback.src)"
        :alt="decorative ? '' : alt"
        :width="picture.fallback.width"
        :height="picture.fallback.height"
        @load="updateBackdrop"
        @error="failed = true"
      >
    </picture>
    <span v-else class="artwork__fallback" role="img" :aria-label="alt" />
  </div>
</template>

<style scoped>
/* The frame owns the size, so a slow or failed image never moves the layout. */
.artwork {
  position: relative;
  overflow: hidden;
  aspect-ratio: var(--art-ratio);
  background: var(--art-bg);
}
.artwork::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--art-sheen);
  pointer-events: none;
}
.artwork__backdrop {
  position: absolute;
  /* Extend past the frame so the blur stays opaque at the visible edges. */
  inset: -36px;
  background-position: center;
  background-size: cover;
  filter: blur(18px);
  opacity: 0.72;
}
img, .artwork__fallback {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
img {
  object-fit: var(--art-fit, cover);
  transition: transform var(--dur-art) var(--ease-out);
}
.artwork__fallback { background: var(--art-hatch); }
</style>
