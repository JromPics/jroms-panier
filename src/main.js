import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
createApp(App).mount('#app')
// Im Entwicklungsmodus keinen Service Worker installieren: verhindert veraltete Dev-Dateien.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.warn))
}
