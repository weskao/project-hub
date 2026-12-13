import { createApp } from 'vue'
import App from './App.vue'
import { i18n } from './i18n/index.ts'
import './styles/tokens.css'
import './styles/base.css'
import './styles/hud.css'

createApp(App).use(i18n).mount('#app')
