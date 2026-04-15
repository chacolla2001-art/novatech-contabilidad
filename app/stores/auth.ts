import { defineStore } from 'pinia'

interface User {
  id: string
  email: string
  name: string
  role: string
  avatar?: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    token: null as string | null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    userName: (state) => state.user?.name || '',
    userRole: (state) => state.user?.role || '',
  },

  actions: {
    async login(email: string, password: string) {
      const data = await $fetch<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      this.token = data.token
      this.user = data.user
      if (import.meta.client) {
        localStorage.setItem('auth_token', data.token)
      }
    },

    logout() {
      this.token = null
      this.user = null
      if (import.meta.client) {
        localStorage.removeItem('auth_token')
      }
      navigateTo('/login')
    },

    async fetchUser() {
      if (!this.token) return
      try {
        this.user = await $fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${this.token}` },
        })
      } catch {
        this.logout()
      }
    },

    init() {
      if (import.meta.client) {
        const token = localStorage.getItem('auth_token')
        if (token) {
          this.token = token
          this.fetchUser()
        }
      }
    },
  },
})
