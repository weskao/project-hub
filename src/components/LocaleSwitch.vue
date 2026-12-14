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
      class="hud-plate locale__menu"
      popover="auto"
      role="group"
      :aria-label="$t('a11y.language')"
      @beforetoggle="open = $event.newState === 'open'"
    >
      <button
        v-for="code in site.locales"
        :key="code"
        type="button"
        class="locale__option"
        data-sfx="press"
        data-sfx-hover="hover"
        :lang="code"
        :aria-pressed="locale === code"
        :autofocus="locale === code"
        @click="selectLanguage(code)"
      >
        <span class="locale__option-content">
          {{ $t(`locale.${code}.name`) }}
          <span class="locale__option-mark" aria-hidden="true">✓</span>
        </span>
      </button>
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
  --cut: var(--cut-sm);
  --plate-fill: var(--menu-surface);
  --closed-transform: translateY(calc(-1 * var(--space-2))) scale(var(--press-scale));
  --menu-duration: var(--dur-press);
  position: fixed;
  inset: auto;
  inset-block-start: calc(var(--header-height) + var(--safe-top) + var(--space-2));
  inset-inline-end: max(var(--gutter), calc((100vw - var(--shell-max)) / 2));
  inline-size: 9rem;
  max-inline-size: calc(100vw - 2 * var(--gutter) - var(--safe-left) - var(--safe-right));
  max-block-size: 50dvh;
  overflow-y: auto;
  margin: 0;
  padding: var(--space-1);
  border: var(--edge-width) solid transparent;
  background: transparent;
  color: var(--text);
  box-shadow: var(--shadow-card);
  opacity: 0;
  transform: var(--closed-transform);
  transform-origin: right top;
  pointer-events: none;
  interactivity: inert;
  transition:
    opacity var(--menu-duration) var(--ease-out),
    transform var(--menu-duration) var(--ease-out),
    display var(--menu-duration) allow-discrete,
    overlay var(--menu-duration) allow-discrete;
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
.locale__menu:popover-open {
  --menu-duration: var(--dur-state);
  display: grid;
  gap: var(--space-1);
  opacity: 1;
  transform: none;
  pointer-events: auto;
  interactivity: auto;
}

.locale__option {
  display: grid;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text);
  text-align: start;
  font-size: var(--text-body);
  font-weight: 600;
}
.locale__option-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-block-size: var(--target);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--cut-xs);
}
.locale__option-mark {
  visibility: hidden;
  flex: none;
  color: var(--accent);
}
.locale__option[aria-pressed="true"] .locale__option-content {
  background: color-mix(in srgb, var(--accent) 16%, var(--menu-surface));
}
.locale__option[aria-pressed="true"] .locale__option-mark { visibility: visible; }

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
      transform-origin: right bottom;
    }
  }
}

.locale__option:focus-visible { outline: none; }
.locale__option:focus-visible .locale__option-content {
  outline: var(--focus-width) solid var(--focus);
  outline-offset: calc(-1 * var(--focus-width));
}
@media (hover: hover) and (pointer: fine) {
  .locale__option[aria-pressed="false"]:hover .locale__option-content {
    background: var(--c-navy-600);
  }
}
@media (forced-colors: active) {
  .locale__menu {
    --plate-fill: Canvas;
    --plate-edge: CanvasText;
    --edge-sheen: none;
  }
  .locale__menu::before, .locale__menu::after { forced-color-adjust: none; }
  .locale__option[aria-pressed="true"] .locale__option-content {
    forced-color-adjust: none;
    background: SelectedItem;
    color: SelectedItemText;
  }
  .locale__option[aria-pressed="true"] .locale__option-mark {
    forced-color-adjust: none;
    color: SelectedItemText;
  }
  .locale__option:focus-visible .locale__option-content {
    outline-color: Highlight;
  }
}

@starting-style {
  .locale__menu:popover-open { opacity: 0; transform: var(--closed-transform); }
}
</style>
