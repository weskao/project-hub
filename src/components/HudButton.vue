<script setup lang="ts">
// One action control: a link when it has an href, a button otherwise.
const props = defineProps<{ href?: string; variant?: 'plate' | 'ice' | 'link' | 'tab' | 'toggle' | 'dropdown' }>()
const classes = {
  plate: 'hud-button',
  ice: 'hud-button hud-button--ice',
  link: 'hud-link',
  tab: 'hud-tab',
  toggle: 'hud-toggle',
  dropdown: 'hud-dropdown-item',
}
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    class="hud-press"
    :class="[classes[props.variant ?? 'plate'], { 'hud-control': variant !== 'link' }]"
    :href="href"
    :type="href ? undefined : 'button'"
    :draggable="href ? false : undefined"
    data-sfx="press"
    data-sfx-hover="hover"
  >
    <span v-if="variant !== 'link'" class="hud-control__light" aria-hidden="true" />
    <slot />
    <span v-if="href" class="hud-arrow" aria-hidden="true" />
  </component>
</template>
