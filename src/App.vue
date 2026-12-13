<script setup lang="ts">
import { computed, ref } from 'vue'
import { categories, groupProjects, projects, type Category } from './catalog'
import ProjectCard from './components/ProjectCard.vue'

const selected = ref<Category | 'all'>('all')
const query = ref('')
const groups = computed(() => groupProjects(projects, query.value, selected.value))
const count = computed(() => groups.value.reduce((total, group) => total + group.projects.length, 0))
function reset() {
  query.value = ''
  selected.value = 'all'
}
</script>

<template>
  <a class="skip-link" href="#projects">跳至作品</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="#" @click="reset">
        <span class="brand-mark" aria-hidden="true">W</span>
        <span>Wes Kao <small>PROJECT HUB</small></span>
      </a>
      <a class="github-link" href="https://github.com/weskao">GitHub <span aria-hidden="true">↗</span></a>
    </div>
  </header>
  <div class="shell">
    <div class="intro">
      <div>
        <p class="eyebrow"><span></span> WES KAO / PORTFOLIO</p>
        <h1>我的<span>作品集</span></h1>
        <p class="intro-copy">探索我開發的遊戲、個人網站與其他專案。</p>
      </div>
      <div class="intro-count">
        <strong>{{ projects.length.toString().padStart(2, '0') }}</strong>
        <span>精選作品 <small>SELECTED PROJECTS</small></span>
      </div>
    </div>
    <div class="controls" id="projects">
      <nav class="filters" aria-label="作品分類">
        <button type="button" :aria-pressed="selected === 'all'" @click="selected = 'all'">全部</button>
        <button v-for="category in categories" :key="category.id" type="button" :aria-pressed="selected === category.id" @click="selected = category.id">{{ category.label }}</button>
      </nav>
      <label class="search">
        <span aria-hidden="true" class="search-icon"></span>
        <input v-model="query" type="search" aria-label="搜尋作品" placeholder="搜尋作品…">
      </label>
    </div>
    <p class="sr-only" aria-live="polite">共 {{ count }} 項作品</p>
    <main class="catalog">
      <section v-for="group in groups" :key="group.id" :id="group.id" :aria-labelledby="group.id + '-title'">
        <div class="section-header">
          <div>
            <h2 :id="group.id + '-title'">{{ group.label }} <span>{{ group.english }}</span></h2>
          </div>
          <span class="section-count">{{ group.projects.length }} 項</span>
        </div>
        <div class="project-grid">
          <ProjectCard v-for="project in group.projects" :key="project.id" :project="project" :eager="group.id === 'games'"/>
        </div>
      </section>
      <div v-if="!groups.length" class="empty">
        <h2>找不到符合的作品</h2>
        <p>試試不同的關鍵字，或返回全部作品。</p>
        <button type="button" @click="reset">清除搜尋</button>
      </div>
    </main>
    <footer>
      <span>© {{ new Date().getFullYear() }} Wes Kao</span>
      <a href="https://github.com/weskao">GitHub Profile ↗</a>
    </footer>
  </div>
</template>
