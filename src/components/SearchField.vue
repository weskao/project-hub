<script setup lang="ts">
const query = defineModel<string>({ required: true })
</script>

<template>
  <label class="hud-plate search">
    <span class="sr-only">{{ $t('search.label') }}</span>
    <span class="search__glyph" aria-hidden="true" />
    <span class="hud-control__light" aria-hidden="true" />
    <input
      v-model="query"
      type="search"
      :placeholder="$t('search.placeholder')"
      autocomplete="off"
      enterkeyhint="search"
      spellcheck="false"
    >
  </label>
</template>

<style scoped>
.search {
  --cut: var(--cut-sm);
  --plate-fill: var(--plate-field);
  display: block;
  min-width: 0;
}
.search:focus-within {
  --plate-edge: var(--edge-selected);
  --edge-width: var(--focus-width);
  --control-lit: 1;
}
.search .hud-control__light {
  inset: 0;
  z-index: 1;
  clip-path: var(--hud-ring);
}
.search .hud-control__light::after { background: var(--control-rim-lit); }

@media (forced-colors: active) {
  .search .hud-control__light { display: none; }
  .search:focus-within::before {
    forced-color-adjust: none;
    background: Highlight;
  }
}

input {
  display: block;
  width: 100%;
  min-height: var(--target);
  padding: 0 var(--space-4) 0 calc(var(--space-4) + var(--icon) + var(--space-2));
  border: 0;
  background: none;
  font-size: var(--text-sm);
  appearance: none;
}
input:focus { outline: none; }
input::placeholder { color: var(--text-dim); opacity: 1; }
input::-webkit-search-cancel-button { appearance: none; }

/* Magnifier drawn in CSS: a ring and a handle. */
.search__glyph {
  position: absolute;
  top: 50%;
  left: var(--space-4);
  width: calc(var(--icon) * 0.62);
  height: calc(var(--icon) * 0.62);
  border: var(--focus-width) solid var(--accent);
  border-radius: 50%;
  transform: translateY(-60%);
  pointer-events: none;
}
.search__glyph::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 100%;
  width: calc(var(--icon) * 0.36);
  height: var(--focus-width);
  background: var(--accent);
  transform-origin: 0 50%;
  transform: translate(-1px, -1px) rotate(45deg);
}
</style>
