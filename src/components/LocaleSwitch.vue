<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { site, type Locale } from '../config/site.ts'
import { setLocale } from '../i18n/index.ts'
import HudButton from './HudButton.vue'

const { locale } = useI18n()
const open = ref(false)
const menu = ref<HTMLElement>()

function selectLanguage(code: Locale) {
  setLocale(code)
  menu.value?.hidePopover()
}
</script>

<template>
  <div v-if="site.locales.length > 1" class="locale">
    <HudButton
      variant="toggle"
      popovertarget="locale-menu"
      :aria-expanded="open"
      :aria-label="$t('a11y.language')"
      :title="$t('a11y.language')"
    >
      <span class="locale__globe" aria-hidden="true" />
      <span aria-hidden="true">{{ $t(`locale.${locale}.short`) }}</span>
    </HudButton>
    <div
      id="locale-menu"
      ref="menu"
      class="locale__menu"
      popover="auto"
      role="group"
      :aria-label="$t('a11y.language')"
      @beforetoggle="open = $event.newState === 'open'"
    >
      <HudButton
        v-for="code in site.locales"
        :key="code"
        class="locale__option"
        :lang="code"
        :aria-pressed="locale === code"
        :autofocus="locale === code"
        @click="selectLanguage(code)"
      >
        {{ $t(`locale.${code}.name`) }}
        <span class="locale__code" aria-hidden="true">{{ $t(`locale.${code}.short`) }}</span>
      </HudButton>
    </div>
  </div>
</template>

<style scoped>
.locale { display: flex; }
.locale__globe {
  position: relative;
  flex: none;
  width: var(--icon);
  aspect-ratio: 1;
  border: var(--edge-width) solid currentColor;
  border-radius: 50%;
  color: var(--accent);
}
.locale__globe::before, .locale__globe::after {
  content: "";
  position: absolute;
  inset: 0 25%;
  border-inline: var(--edge-width) solid currentColor;
  border-radius: 50%;
}
.locale__globe::after {
  inset: 30% 0;
  border: 0;
  border-block: var(--edge-width) solid currentColor;
}

.locale__menu {
  position: fixed;
  inset: auto;
  inset-block-start: calc(var(--header-height) + var(--safe-top) + var(--space-2));
  inset-inline-end: max(var(--gutter), calc((100vw - var(--shell-max)) / 2));
  width: max-content;
  margin: 0;
  padding: var(--space-2);
  border: var(--edge-width) solid var(--edge-strong);
  background: var(--menu-surface);
  color: var(--text);
  box-shadow: var(--shadow-card);
  transform-origin: top right;
  transition: opacity var(--dur-state) var(--ease-out), transform var(--dur-state) var(--ease-out);
}
@supports (position-area: block-end) {
  .locale__menu {
    inset: auto;
    position-area: block-end span-inline-start;
    justify-self: end;
    margin-block-start: var(--space-2);
  }
}
.locale__menu:popover-open { display: grid; gap: var(--space-1); }
.locale__option { justify-content: space-between; gap: var(--space-5); }
.locale__code { color: var(--accent); font-family: var(--font-mono); }

@starting-style {
  .locale__menu:popover-open { opacity: 0; transform: scale(var(--press-scale)); }
}
@media (prefers-reduced-motion: reduce) {
  .locale__menu { transform: none; }
}
</style>
