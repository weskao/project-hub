<script setup lang="ts">
import { ref } from 'vue'
import { asset } from '../asset.ts'

// Icons are optional files: one that is missing or broken leaves no glyph and no gap.
// While loading the slot stays reserved (hidden, not removed), so the row does not reflow.
defineProps<{ src: string }>()
const state = ref<'loading' | 'ready' | 'failed'>('loading')
</script>

<template>
  <img
    v-if="state !== 'failed'"
    class="hud-icon"
    :class="{ 'hud-icon--pending': state === 'loading' }"
    :src="asset(src)"
    alt=""
    decoding="async"
    @load="state = 'ready'"
    @error="state = 'failed'"
  >
</template>
