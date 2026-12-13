<script setup lang="ts">
import type { CardLayout, CategoryId } from '../config/categories.ts'
import type { Project } from '../config/projects.ts'
import HudButton from './HudButton.vue'
import ProjectArtwork from './ProjectArtwork.vue'

// layout comes from the category: immersive for games, compact for the rest.
defineProps<{ project: Project; category: CategoryId; layout: CardLayout; eager?: boolean }>()
</script>

<template>
  <article class="hud-plate card" :class="`card--${layout}`" data-sfx-hover="hover">
    <span class="card__aura" aria-hidden="true" />
    <ProjectArtwork
      class="card__art"
      :images="project.images"
      :layout="layout"
      :alt="$t(`projects.${project.id}.imageAlt`)"
      :eager="eager"
    />
    <div class="card__copy">
      <p class="card__subtitle">{{ $t(`projects.${project.id}.subtitle`) }}</p>
      <h3>{{ $t(`projects.${project.id}.title`) }}</h3>
      <p class="card__description">{{ $t(`projects.${project.id}.description`) }}</p>
      <ul class="card__tags" :aria-label="$t('a11y.tags')">
        <li v-for="tag in project.tags" :key="tag">{{ $t(`tags.${tag}`) }}</li>
      </ul>
      <div class="card__actions">
        <HudButton class="project-cta" :variant="layout === 'immersive' ? 'ice' : 'plate'" :href="project.url">
          {{ $t(`categories.${category}.cta`) }}
        </HudButton>
        <HudButton v-if="project.secondary?.enabled" variant="link" :href="project.secondary.url">
          {{ $t(`projects.${project.id}.secondary`) }}
        </HudButton>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  --cut: var(--cut-lg);
  --plate-fill: transparent;
  --plate-image: var(--card-image);
  display: flex;
  flex-direction: column;
  min-width: 0;
  box-shadow: var(--shadow-card);
}
.card:focus-within { --plate-edge: var(--edge-strong); }

/* Hover glow lives on its own layer, so only its opacity animates. */
.card__aura {
  position: absolute;
  inset: 0;
  z-index: -3;
  box-shadow: var(--shadow-aura);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-state) var(--ease-out);
}

/* The artwork sits in the card's cut corner and follows it. */
.card__art {
  flex: none;
  clip-path: polygon(var(--cut) 0, 100% 0, 100% 100%, 0 100%, 0 var(--cut));
}

.card__copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: var(--card-pad);
}
.card__subtitle {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: var(--track-mono);
  text-transform: uppercase;
}
h3 {
  margin-top: var(--space-1);
  font-family: var(--font-display);
  font-size: var(--text-title);
  font-weight: 500;
  line-height: var(--lh-tight);
  letter-spacing: var(--track-tight);
}
.card__description {
  max-width: var(--measure);
  margin-top: var(--space-2);
  color: var(--text-muted);
  font-size: var(--text-body);
}
.card__tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: var(--space-2);
  color: var(--text-dim);
  font-size: var(--text-xs);
}
.card__tags li + li::before {
  content: "·";
  margin-inline: var(--space-2);
}
.card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  margin-top: auto;
  padding-top: var(--space-4);
}

.card--compact { --art-ratio: var(--art-ratio-compact); --art-fit: contain; }
.card--compact h3 { font-size: var(--text-title-compact); }

/* The card is laid out by the width of its list (the container set in App.vue), not the viewport. */
@container cards (min-width: 30rem) {
  .card--compact {
    flex-direction: row;
    min-height: var(--card-min-compact);
  }
  .card--compact .card__art {
    width: var(--art-width-compact);
    aspect-ratio: auto;
  }
}

@media (hover: hover) and (pointer: fine) {
  .card:hover { --plate-edge: var(--edge-strong); }
  .card:hover .card__aura { opacity: 1; }
  .card:hover .card__art :deep(img) { transform: scale(var(--hover-scale)); }
}
@media (prefers-reduced-motion: reduce) {
  .card:hover .card__art :deep(img) { transform: none; }
}
</style>
