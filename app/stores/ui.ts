import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    sidebarOpen: true,
    darkMode: false,
  }),

  actions: {
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
    },

    toggleDarkMode() {
      this.darkMode = !this.darkMode
      if (import.meta.client) {
        document.documentElement.classList.toggle('dark', this.darkMode)
        localStorage.setItem('darkMode', String(this.darkMode))
      }
    },

    init() {
      if (import.meta.client) {
        const saved = localStorage.getItem('darkMode')
        if (saved === 'true') {
          this.darkMode = true
          document.documentElement.classList.add('dark')
        }
      }
    },
  },
})
