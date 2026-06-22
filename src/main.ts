import { createApp } from 'vue'
import App from './App.vue'
import './assets/sticky-theme.css'
import { setupContextMenuPolicy } from '@/lib/context-menu'

setupContextMenuPolicy()

createApp(App).mount('#app')
