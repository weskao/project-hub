// Test-only page: mounts AudioControl alone, because the real app does not wire it in on this branch.
import { createApp, h } from 'vue'
import AudioControl from '../../src/components/AudioControl.vue'

createApp({ render: () => h(AudioControl, { musicLabel: 'Music', sfxLabel: 'Sound' }) }).mount('#app')
