<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { site } from '../config/site.ts'
import { setLocale } from '../i18n/index.ts'

const { locale } = useI18n()
</script>

<template>
  <div v-if="site.locales.length > 1" class="locale" role="group" :aria-label="$t('a11y.language')">
    <button
      v-for="code in site.locales"
      :key="code"
      type="button"
      class="hud-toggle"
      :lang="code"
      :aria-label="$t(`locale.${code}.name`)"
      :aria-pressed="locale === code"
      data-sfx="press"
      @click="setLocale(code)"
    >
      {{ $t(`locale.${code}.short`) }}
    </button>
  </div>
</template>

<style scoped>
.locale { display: flex; gap: var(--space-1); }
</style>
