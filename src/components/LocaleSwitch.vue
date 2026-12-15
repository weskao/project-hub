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
      <span class="locale__chevron" aria-hidden="true" />
    </HudButton>
    <div
      id="locale-menu"
      ref="menu"
      class="hud-dropdown-menu locale__menu"
      popover="auto"
      role="group"
      :aria-label="$t('a11y.language')"
      @beforetoggle="open = $event.newState === 'open'"
    >
      <div class="hud-dropdown-menu__items">
        <HudButton
          v-for="code in site.locales"
          :key="code"
          variant="dropdown"
          class="locale__option"
          :lang="code"
          :aria-pressed="locale === code"
          :autofocus="locale === code"
          @click="selectLanguage(code)"
        >
          <span class="hud-dropdown-item__content locale__option-content">
            {{ $t(`locale.${code}.name`) }}
            <span class="hud-dropdown-item__mark locale__option-mark" aria-hidden="true">✓</span>
          </span>
        </HudButton>
      </div>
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
.locale__chevron {
  flex: none;
  inline-size: var(--cut-xs);
  aspect-ratio: 1;
  border: solid currentColor;
  border-width: 0 var(--focus-width) var(--focus-width) 0;
  color: var(--text-muted);
  transform: translateY(-25%) rotate(45deg);
  transition: transform var(--dur-state) var(--ease-out);
}
[aria-expanded="true"] .locale__chevron { transform: translateY(25%) rotate(225deg); }

@media (max-width: 359px) {
  .locale__globe { display: none; }
}

.locale__menu {
  position: fixed;
  inset: auto;
  inset-block-start: calc(var(--header-height) + var(--safe-top) + var(--space-2));
  inset-inline-end: max(var(--gutter), calc((100vw - var(--shell-max)) / 2));
  inline-size: calc(var(--dropdown-item-width) + 2 * var(--dropdown-glow-gutter));
  max-inline-size: calc(100vw - 2 * var(--gutter) - var(--safe-left) - var(--safe-right));
  max-block-size: 50dvh;
}
@supports (position-area: block-end) {
  .locale { anchor-name: --locale-trigger; }
  .locale__menu {
    inset: auto;
    position-anchor: --locale-trigger;
    position-area: block-end span-inline-start;
    justify-self: end;
    margin-block-start: var(--space-2);
  }
}
@media (max-width: 599px), (orientation: landscape) and (max-height: 600px) {
  .locale__menu {
    --menu-inset: calc(var(--gutter) + var(--safe-right));
  }
  @supports (position-area: block-end) {
    .locale__menu {
      position-area: block-end span-all;
      margin-inline-end: var(--menu-inset);
    }
  }
  @supports not (position-area: block-end) {
    /* A wrapped header can be taller than the fallback header-height token. */
    .locale__menu {
      inset-block: auto calc(var(--gutter) + var(--safe-bottom));
      inset-inline-end: var(--menu-inset);
    }
  }
}

</style>
