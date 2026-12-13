<script setup lang="ts">
// One action control: a link when it has an href, a button otherwise.
// plate = dark HUD plate, ice = the bright primary action, link = quiet text action.
const props = defineProps<{ href?: string; variant?: 'plate' | 'ice' | 'link' }>()
const classes = {
  plate: 'hud-plate hud-button',
  ice: 'hud-plate hud-button hud-button--ice',
  link: 'hud-link',
}
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    class="hud-press"
    :class="classes[props.variant ?? 'plate']"
    :href="href"
    :type="href ? undefined : 'button'"
    :draggable="href ? false : undefined"
    data-sfx="press"
  >
    <slot />
    <span v-if="href" class="hud-arrow" aria-hidden="true" />
  </component>
</template>
