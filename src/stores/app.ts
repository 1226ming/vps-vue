import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarOpened = ref(true)
  const theme = ref<'light' | 'dark'>('light')

  function toggleSidebar() {
    sidebarOpened.value = !sidebarOpened.value
  }

  return { sidebarOpened, theme, toggleSidebar }
})
