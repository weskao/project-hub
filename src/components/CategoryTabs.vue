<script setup lang="ts">
import type { TabId } from '../catalog.ts'
import HudIcon from './HudIcon.vue'

defineProps<{ tabs: readonly { id: TabId; icon?: string }[]; selected?: TabId }>()
defineEmits<{ select: [id: TabId] }>()
</script>

<template>
  <nav class="tabs" :aria-label="$t('a11y.tabs')">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      type="button"
      class="hud-plate hud-tab hud-press"
      :aria-pressed="tab.id === selected"
      data-sfx="tab"
      @click="$emit('select', tab.id)"
    >
      <HudIcon v-if="tab.icon" :src="tab.icon" />
      {{ $t(`tabs.${tab.id}`) }}
      <span class="hud-tab__cue" aria-hidden="true" />
    </button>
  </nav>
</template>

<style scoped>
/* Wraps, so longer labels and icons never push the page sideways. */
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  min-width: 0;
}
/* Narrow phones: two even columns, so a row never ends with one orphan tab. */
@media (max-width: 479px) {
  .tabs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; }
}
</style>
