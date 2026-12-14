<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import { Translation, useI18n } from 'vue-i18n'
import { version } from '../package.json'
import { asset } from './asset.ts'
import { groupProjects, resolveTab, searchText, visibleTabs, type TabId } from './catalog.ts'
import { allTab, categories } from './config/categories.ts'
import { projects } from './config/projects.ts'
import { site } from './config/site.ts'
import { resolveLocale } from './i18n/locale.ts'
import { messages } from './i18n/messages.ts'
import { installSfx } from './audio/index.ts'
import AppBackground from './components/AppBackground.vue'
import AudioControl from './components/AudioControl.vue'
import CategoryTabs from './components/CategoryTabs.vue'
import HudButton from './components/HudButton.vue'
import LocaleSwitch from './components/LocaleSwitch.vue'
import ProjectCard from './components/ProjectCard.vue'
import SearchField from './components/SearchField.vue'

const { t, locale } = useI18n()
const year = new Date().getFullYear()

let stopSfx = () => {}
onMounted(() => { stopSfx = installSfx(document) })
onBeforeUnmount(() => stopSfx())

// Tabs come from the config alone; searching narrows the sections, never the tabs.
const tabs = visibleTabs(projects, categories, allTab.enabled).map(id => ({
  id,
  icon: id === 'all' ? allTab.icon : categories.find(category => category.id === id)?.icon,
}))
const picked = ref<TabId>('all')
const selected = computed(() => resolveTab(picked.value, tabs.map(tab => tab.id)))
const query = ref('')
const text = computed(() => messages[resolveLocale(locale.value, site.locales, site.defaultLocale)])
const groups = computed(() => groupProjects(projects, categories, {
  selected: selected.value,
  query: query.value,
  textOf: project => searchText(project, text.value),
}))
const count = computed(() => groups.value.reduce((total, group) => total + group.projects.length, 0))

watchEffect(() => {
  document.documentElement.lang = locale.value
  document.title = t('meta.title')
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
})
</script>

<template>
  <AppBackground :motion="site.features.backgroundMotion" />
  <a class="skip-link" href="#projects">{{ t('a11y.skip') }}</a>

  <header class="site-header">
    <div class="shell site-header__bar">
      <a class="brand hud-press" href="./" :aria-label="t('a11y.home', { name: site.brand.name })" data-sfx="press">
        <img class="brand__avatar" :src="asset(site.brand.avatar)" alt="" width="36" height="36">
        <span class="brand__name">{{ site.brand.name }}</span>
      </a>
      <!-- Header toggles live here; each is a .hud-toggle. -->
      <div class="header-tools">
        <AudioControl :music-label="t('audio.music')" :sfx-label="t('audio.sound')" />
        <LocaleSwitch v-if="site.features.localeSwitch" />
        <HudButton v-if="site.links.github.enabled" variant="toggle" :href="site.links.github.url">
          {{ t('header.github') }}
        </HudButton>
      </div>
    </div>
  </header>

  <main id="projects" class="shell">
    <div class="hero rise">
      <Translation keypath="hero.title" tag="h1" scope="global">
        <template #accent><span>{{ t('hero.titleAccent') }}</span></template>
      </Translation>
      <p class="hero__tagline">{{ t('hero.tagline') }}</p>
    </div>

    <div class="controls rise" style="--i: 1">
      <CategoryTabs :tabs="tabs" :selected="selected" @select="picked = $event" />
      <SearchField v-if="site.features.search" v-model="query" class="controls__search" />
    </div>
    <p class="sr-only" role="status">{{ t('a11y.resultCount', { count }) }}</p>

    <div v-if="groups.length" class="sections">
      <section
        v-for="(group, index) in groups"
        :id="group.id"
        :key="group.id"
        class="section rise"
        :class="`section--${group.layout}`"
        :style="{ '--i': index + 2 }"
        :aria-labelledby="`${group.id}-title`"
      >
        <header class="section__head">
          <span class="section__tick" aria-hidden="true" />
          <h2 :id="`${group.id}-title`">{{ t(`categories.${group.id}.title`) }}</h2>
          <span class="section__kicker">{{ t(`categories.${group.id}.kicker`) }}</span>
          <span class="section__rule" aria-hidden="true" />
        </header>
        <div class="cards">
          <ProjectCard
            v-for="(project, position) in group.projects"
            :key="project.id"
            :project="project"
            :category="group.id"
            :layout="group.layout"
            :eager="index === 0 && position === 0"
          />
        </div>
      </section>
    </div>

    <div v-else class="hud-plate empty rise">
      <h2>{{ t('empty.title') }}</h2>
      <p>{{ t('empty.body') }}</p>
      <HudButton @click="query = ''">{{ t('empty.reset') }}</HudButton>
    </div>
  </main>

  <footer class="site-footer">
    <div class="shell site-footer__bar">
      <span>{{ t('footer.copyright', { year, name: site.brand.name }) }}</span>
      <span v-if="site.features.version" class="site-footer__version">{{ t('footer.version', { version }) }}</span>
      <HudButton v-if="site.links.github.enabled" class="site-footer__link" variant="link" :href="site.links.github.url">
        {{ t('footer.github') }}
      </HudButton>
    </div>
  </footer>
</template>

<style scoped>
/* Page layout. Breakpoint values are documented in styles/tokens.css. */
.site-header {
  position: sticky;
  top: 0;
  z-index: 2;
  padding-top: var(--safe-top);
  border-bottom: var(--edge-width) solid var(--hairline);
  background: var(--header-glass);
  backdrop-filter: blur(var(--blur-glass));
}
.site-header__bar, .header-tools, .brand, .site-footer__bar {
  display: flex;
  align-items: center;
}
.site-header__bar {
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-1) var(--space-4);
  padding-block: var(--space-2);
  min-height: var(--header-height);
}
.header-tools {
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-1) var(--space-3);
  margin-inline-start: auto;
}

.brand {
  gap: var(--space-3);
  min-width: var(--target);
  min-height: var(--target);
  font-weight: 700;
  letter-spacing: var(--track-label);
}
.brand__avatar {
  width: var(--brand-mark);
  height: var(--brand-mark);
  border: var(--edge-width) solid var(--edge-strong);
  border-radius: 50%;
}

.hero { padding: var(--hero-pad); }
h1 {
  font-family: var(--font-display);
  font-size: var(--text-hero);
  font-weight: 500;
  line-height: 1;
  letter-spacing: var(--track-tight);
}
h1 span {
  background: var(--metal-text);
  background-clip: text;
  color: transparent;
}
.hero__tagline {
  max-width: var(--measure);
  margin-top: var(--space-3);
  color: var(--text-muted);
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
}
/* Shrinks to stay beside the tabs; when it does wrap below 680px it fills its own row. */
.controls__search { flex: 1 1 var(--search-min); }
@media (min-width: 680px) {
  .controls__search { max-width: var(--search-width); }
}

.sections {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gap-sections) var(--gap-cards);
  margin-top: var(--gap-sections);
}
.section { min-width: 0; }
.section--immersive { flex: 1 1 100%; }
.section--compact { flex: 1 1 calc(50% - var(--gap-cards)); }

.section__head {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.section__tick {
  flex: none;
  align-self: center;
  width: var(--space-5);
  height: var(--cut-xs);
  background: var(--tick);
  clip-path: polygon(var(--cut-xs) 0, 100% 0, calc(100% - var(--cut-xs)) 100%, 0 100%);
}
h2 { font-size: var(--text-heading); font-weight: 600; line-height: var(--lh-tight); }
.section__kicker {
  color: var(--text-dim);
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: var(--track-mono);
  text-transform: uppercase;
}
.section__rule {
  flex: 1;
  align-self: center;
  min-width: var(--space-5);
  height: var(--edge-width);
  background: var(--rule);
}

/* The named container ProjectCard lays itself out by. */
.cards {
  container: cards / inline-size;
  display: grid;
  gap: var(--gap-cards);
}
.section--immersive .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }

.empty {
  --cut: var(--cut-lg);
  display: grid;
  justify-items: start;
  gap: var(--space-3);
  max-width: var(--measure);
  margin-top: var(--gap-sections);
  padding: var(--space-6);
}
.empty p { color: var(--text-muted); }

.site-footer {
  margin-top: var(--space-7);
  padding: var(--space-4) 0 calc(var(--space-5) + var(--safe-bottom));
  border-top: var(--edge-width) solid var(--hairline);
  color: var(--text-dim);
  font-size: var(--text-xs);
}
.site-footer__bar { flex-wrap: wrap; gap: 0 var(--space-4); }
.site-footer__version { font-family: var(--font-mono); letter-spacing: var(--track-label); }
.site-footer__link { margin-left: auto; }

@media (max-width: 599px) {
  .controls__search, .section--compact { flex-basis: 100%; }
  .section--immersive .cards { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 359px) {
  .brand__name { display: none; }
  .site-header__bar { column-gap: var(--space-1); }
  .header-tools { column-gap: var(--space-1); }
  .header-tools :deep(.hud-toggle) { padding-inline: var(--space-2); }
}

/* Phone on its side: the header scrolls away instead of taking a fifth of the height. */
@media (orientation: landscape) and (min-width: 600px) and (max-height: 600px) {
  .site-header { position: static; }
}

@media (horizontal-viewport-segments: 2) {
  :global(#app) {
    --pane-left: calc(env(viewport-segment-width 0 0) - 2 * var(--gutter) - var(--safe-left));
    --pane-right: calc(env(viewport-segment-width 1 0) - 2 * var(--gutter) - var(--safe-right));
    --pane-gap: calc(env(viewport-segment-left 1 0) - env(viewport-segment-right 0 0) + 2 * var(--gutter));
  }
  .shell { max-width: none; }
  .site-header__bar, .controls, .sections, .section--immersive .cards {
    display: grid;
    grid-template-columns: minmax(0, var(--pane-left)) minmax(0, var(--pane-right));
    column-gap: var(--pane-gap);
  }
  .brand { justify-self: start; }
  .hero, .empty, .section--immersive .section__head { max-width: var(--pane-left); }
  .section--immersive { grid-column: 1 / -1; }
  .site-footer__bar { max-width: env(viewport-segment-width 0 0); margin-inline-start: 0; }
}
@media (vertical-viewport-segments: 2) {
  /* Keep the scrollport above the hinge so cards and focus never pass behind it. */
  :global(#app) {
    block-size: env(viewport-segment-height 0 0, 100dvh);
    overflow: auto;
    scroll-padding-block-start: calc(var(--header-height) + var(--safe-top));
  }
  .section--compact { flex-basis: 100%; }
  .section--immersive .cards { grid-template-columns: minmax(0, 1fr); }
}
</style>
