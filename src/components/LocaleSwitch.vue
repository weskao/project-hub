<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { site, type Locale } from '../config/site.ts'
import { setLocale } from '../i18n/index.ts'
import HudButton from './HudButton.vue'

const { locale } = useI18n()
const open = ref(false)
const menu = ref<HTMLElement>()

let trigger: HTMLButtonElement | null = null
let triggerSize: ResizeObserver | undefined

function positionMenu() {
  if (!trigger || !menu.value) return
  const { bottom, left } = trigger.getBoundingClientRect()
  menu.value.style.setProperty('--locale-trigger-bottom', `${bottom}px`)
  menu.value.style.setProperty('--locale-trigger-left', `${left}px`)
}

function stopTracking() {
  window.removeEventListener('scroll', positionMenu, true)
  window.removeEventListener('resize', positionMenu)
  triggerSize?.disconnect()
  trigger = null
}

function onBeforeToggle(event: ToggleEvent) {
  open.value = event.newState === 'open'
  stopTracking()
  if (!open.value) return
  trigger = menu.value?.parentElement?.querySelector<HTMLButtonElement>('button[popovertarget="locale-menu"]') ?? null
  if (!trigger) return
  positionMenu()
  // Capture also sees nested scrollports, such as the folded #app.
  window.addEventListener('scroll', positionMenu, { capture: true, passive: true })
  window.addEventListener('resize', positionMenu, { passive: true })
  triggerSize ??= new ResizeObserver(positionMenu)
  triggerSize.observe(trigger)
}

onBeforeUnmount(stopTracking)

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
      @beforetoggle="onBeforeToggle"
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
  --menu-left: calc(var(--gutter) + var(--safe-left));
  --menu-right: calc(var(--gutter) + var(--safe-right));
  --menu-bottom: 100dvh;
  --menu-width: min(
    calc(var(--dropdown-item-width) + 2 * var(--dropdown-glow-gutter)),
    calc(100vw - var(--menu-left) - var(--menu-right))
  );
  --menu-top: calc(var(--locale-trigger-bottom, 0px) + var(--space-2));
  position: fixed;
  inset: auto;
  top: var(--menu-top);
  /* Drop from the trigger's leading edge, aligning the option faces rather than the
     transparent glow gutter; near the viewport edge, shift back inside instead of overflowing. */
  left: clamp(
    var(--menu-left),
    calc(var(--locale-trigger-left, 0px) - var(--dropdown-glow-gutter)),
    calc(100vw - var(--menu-right) - var(--menu-width))
  );
  inline-size: var(--menu-width);
  max-block-size: min(50dvh, max(0px, calc(var(--menu-bottom) - var(--safe-bottom) - var(--menu-top))));
}
@media (horizontal-viewport-segments: 2) {
  .locale__menu {
    --menu-left: calc(env(viewport-segment-left 1 0) + var(--gutter) + var(--safe-left));
  }
}
@media (vertical-viewport-segments: 2) {
  .locale__menu { --menu-bottom: env(viewport-segment-bottom 0 0, 100dvh); }
}
</style>
