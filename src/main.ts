import { createApp } from 'vue'
import App from './App.vue'
import { asset } from './asset.ts'
import { site } from './config/site.ts'
import { i18n } from './i18n/index.ts'
import './styles/tokens.css'
import './styles/base.css'
import './styles/hud.css'

for (const [state, path] of Object.entries(site.cursors)) {
  const url = new URL(asset(path), document.baseURI)
  document.documentElement.style.setProperty(`--cursor-${state}`, `url("${url.href}")`)
}

createApp(App).use(i18n).mount('#app')
