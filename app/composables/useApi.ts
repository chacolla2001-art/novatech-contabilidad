export function useApi() {
  const authStore = useAuthStore()

  const apiFetch = async <T = any>(url: string, options: any = {}): Promise<T> => {
    const headers: Record<string, string> = { ...options.headers }
    if (authStore.token) {
      headers.Authorization = `Bearer ${authStore.token}`
    }

    try {
      return await $fetch<T>(url, { ...options, headers })
    } catch (error: any) {
      if (error?.statusCode === 401) {
        authStore.logout()
      }
      throw error
    }
  }

  const get = <T = any>(url: string, params?: Record<string, any>) =>
    apiFetch<T>(url, { method: 'GET', params })

  const post = <T = any>(url: string, body?: any) =>
    apiFetch<T>(url, { method: 'POST', body })

  const put = <T = any>(url: string, body?: any) =>
    apiFetch<T>(url, { method: 'PUT', body })

  const del = <T = any>(url: string) =>
    apiFetch<T>(url, { method: 'DELETE' })

  return { apiFetch, get, post, put, del }
}
