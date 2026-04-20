export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return

  const publicPages = ['/login']
  if (publicPages.includes(to.path)) return

  const token = localStorage.getItem('auth_token')
  if (!token) {
    return navigateTo('/login')
  }
})
