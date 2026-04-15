<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()

const loading = ref(true)
const checkBooks = ref<any[]>([])

const loadCheckBooks = async () => {
  loading.value = true
  try { checkBooks.value = await get('/api/talonarios') } catch (e) { console.error(e) }
  finally { loading.value = false }
}

onMounted(loadCheckBooks)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Talonarios</h1>
        <p class="text-sm text-gray-500 mt-1">Administración de talonarios de cheques</p>
      </div>
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="cb in checkBooks" :key="cb.id" class="card p-5">
        <div class="flex items-center gap-3 mb-3">
          <div class="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center">
            <Icon icon="mdi:book-open-variant" class="text-primary-600 text-xl" />
          </div>
          <div>
            <p class="font-semibold">Serie {{ cb.series }}</p>
            <p class="text-xs text-gray-500">{{ cb.bankAccount?.bankName }} — {{ cb.bankAccount?.accountNumber }}</p>
          </div>
        </div>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-500">Rango:</span>
            <span class="font-mono">{{ cb.startNumber }} — {{ cb.endNumber }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Actual:</span>
            <span class="font-mono font-semibold">{{ cb.currentNumber }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Disponibles:</span>
            <span class="font-semibold">{{ cb.endNumber - cb.currentNumber + 1 }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-gray-500">Estado:</span>
            <StatusBadge :status="cb.isActive ? 'ACTIVO' : 'CERRADO'" />
          </div>
        </div>
        <div class="mt-3">
          <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div class="bg-primary-600 h-2 rounded-full" :style="{ width: `${((cb.currentNumber - cb.startNumber) / (cb.endNumber - cb.startNumber + 1)) * 100}%` }"></div>
          </div>
        </div>
      </div>
      <div v-if="!checkBooks.length" class="col-span-full card p-12 text-center text-gray-500">
        <Icon icon="mdi:book-open-variant" class="text-5xl mb-3 mx-auto text-gray-300" />
        <p>No hay talonarios registrados</p>
      </div>
    </div>
  </div>
</template>
