<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()
const { formatPercent } = useFormatters()

const loading = ref(true)
const taxTypes = ref<any[]>([])

const loadTaxTypes = async () => {
  loading.value = true
  try { taxTypes.value = await get('/api/impuestos') } catch (e) { console.error(e) }
  finally { loading.value = false }
}

onMounted(loadTaxTypes)

const taxIcons: Record<string, string> = {
  IVA: 'mdi:percent',
  IT: 'mdi:cash',
  IUE: 'mdi:office-building',
  'RC-IVA': 'mdi:account-cash',
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Tipos de Impuestos</h1>
        <p class="text-sm text-gray-500 mt-1">Impuestos configurados para Bolivia (SIN)</p>
      </div>
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="tax in taxTypes" :key="tax.id" class="card p-5">
        <div class="flex items-center gap-3 mb-3">
          <div class="w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-xl flex items-center justify-center">
            <Icon :icon="taxIcons[tax.code] || 'mdi:percent'" class="text-primary-600 text-2xl" />
          </div>
          <div>
            <p class="font-bold text-lg">{{ tax.code }}</p>
            <p class="text-sm text-gray-500">{{ tax.name }}</p>
          </div>
        </div>
        <div class="text-3xl font-bold text-primary-600 mb-2">{{ formatPercent(tax.rate) }}</div>
        <p class="text-sm text-gray-500">{{ tax.description || 'Sin descripción' }}</p>
        <div class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
          <StatusBadge :status="tax.isActive ? 'ACTIVO' : 'CERRADO'" :label="tax.isActive ? 'Activo' : 'Inactivo'" />
        </div>
      </div>
      <div v-if="!taxTypes.length" class="col-span-full card p-12 text-center text-gray-500">
        <Icon icon="mdi:percent" class="text-5xl mb-3 mx-auto text-gray-300" />
        <p>No hay tipos de impuestos configurados</p>
      </div>
    </div>
  </div>
</template>
