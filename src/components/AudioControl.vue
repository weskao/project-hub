<script setup lang="ts">
import { reactive } from 'vue'
import { audioConfig } from '../config/audio'
import { useAudio } from '../audio/index'
import HudButton from './HudButton.vue'

defineProps<{ musicLabel: string; sfxLabel: string }>()

const { musicOn, sfxOn, musicAvailable, sfxAvailable, toggleMusic, toggleSfx } = useAudio()
const base = import.meta.env.BASE_URL
const iconFailed = reactive({ music: false, sfx: false })
</script>

<template>
  <HudButton v-if="musicAvailable" variant="toggle" :aria-pressed="musicOn" :aria-label="musicLabel" :title="musicLabel" :data-sfx="undefined" @click="toggleMusic">
    <img v-if="!iconFailed.music" :src="base + audioConfig.music.icon" alt="" width="20" height="20" @error="iconFailed.music = true">
    <span v-else>{{ musicLabel }}</span>
  </HudButton>
  <HudButton v-if="sfxAvailable" variant="toggle" :aria-pressed="sfxOn" :aria-label="sfxLabel" :title="sfxLabel" :data-sfx="undefined" @click="toggleSfx">
    <img v-if="!iconFailed.sfx" :src="base + audioConfig.sfx.icon" alt="" width="20" height="20" @error="iconFailed.sfx = true">
    <span v-else>{{ sfxLabel }}</span>
  </HudButton>
</template>
