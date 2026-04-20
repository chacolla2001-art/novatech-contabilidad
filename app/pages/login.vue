<script setup lang="ts">
import { Icon } from '@iconify/vue'

definePageMeta({ layout: 'auth' })

const auth = useAuthStore()
const email = ref('contador@novatech.bo')
const password = ref('admin123')
const error = ref('')
const loading = ref(false)

const handleLogin = async () => {
  error.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    navigateTo('/dashboard')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Error al iniciar sesión'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md">
    <div class="card p-8">
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Icon icon="mdi:calculator-variant" class="text-white text-3xl" />
        </div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">NovaTech</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Sistema Contable</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div v-if="error" class="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <Icon icon="mdi:alert-circle" />
          {{ error }}
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Correo electrónico</label>
          <div class="relative">
            <Icon icon="mdi:email-outline" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input v-model="email" type="email" class="input-field pl-10" placeholder="correo@novatech.bo" required />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Contraseña</label>
          <div class="relative">
            <Icon icon="mdi:lock-outline" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input v-model="password" type="password" class="input-field pl-10" placeholder="••••••••" required />
          </div>
        </div>

        <button type="submit" :disabled="loading" class="btn-primary w-full justify-center !py-3">
          <Icon v-if="loading" icon="mdi:loading" class="animate-spin" />
          <Icon v-else icon="mdi:login" />
          Iniciar Sesión
        </button>
      </form>

      <p class="text-center text-xs text-gray-400 mt-6">NovaTech Contabilidad v1.0 — Bolivia</p>

      <div class="mt-4 p-3 bg-primary-950/40 border border-primary-800/50 rounded-lg text-sm">
        <p class="font-semibold text-gray-300 mb-1">Credenciales de demo:</p>
        <p class="text-gray-400">Contador: contador@novatech.bo / admin123</p>
        <p class="text-gray-400">Admin: admin@novatech.bo / admin123</p>
      </div>
    </div>
  </div>
</template>
