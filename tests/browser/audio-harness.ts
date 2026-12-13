// Test-only page for exercising AudioControl independently of the hub.
import { createApp, h } from 'vue'
import AudioControl from '../../src/components/AudioControl.vue'

createApp({ render: () => h(AudioControl, { musicLabel: 'Music', sfxLabel: 'Sound' }) }).mount('#app')
