<script setup lang="ts">
import { ref } from 'vue'
import { asset } from '../asset.ts'

// Icons are optional files: one that is missing or broken leaves no glyph and no gap.
defineProps<{ src: string }>()
const state = ref<'loading' | 'ready' | 'failed'>('loading')
</script>

<template>
  <img
    v-if="state !== 'failed'"
    v-show="state === 'ready'"
    class="hud-icon"
    :src="asset(src)"
    alt=""
    decoding="async"
    @load="state = 'ready'"
    @error="state = 'failed'"
  >
</template>
