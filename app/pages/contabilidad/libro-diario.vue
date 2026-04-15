<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const entries = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const filters = reactive({ from: '', to: '' })

const columns = [
  { key: 'entryNumber', label: 'Número' },
  { key: 'date', label: 'Fecha' },
  { key: 'description', label: 'Descripción' },
  { key: 'totalDebit', label: 'Debe' },
  { key: 'totalCredit', label: 'Haber' },
]

const loadData = async () => {
  loading.value = true
  try {
    const res = await get('/api/reportes/libro-diario', { page: page.value, ...filters })
    entries.value = res.data
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

onMounted(loadData)
watch([() => filters.from, () => filters.to], loadData)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Libro Diario</h1>
        <p class="text-sm text-gray-500 mt-1">Registro cronológico de asientos aprobados</p>
      </div>
      <button @click="window.print()" class="btn-secondary">
        <Icon icon="mdi:printer" /> Imprimir
      </button>
    </div>

    <div class="card p-4 mb-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium mb-1">Desde</label>
          <input v-model="filters.from" type="date" class="input-field" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Hasta</label>
          <input v-model="filters.to" type="date" class="input-field" />
        </div>
      </div>
    </div>

    <div class="card">
      <div v-if="loading" class="text-center py-12">
        <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
      </div>
      <div v-else class="divide-y divide-gray-200 dark:divide-gray-800">
        <div v-for="entry in entries" :key="entry.id" class="p-4">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-3">
              <span class="font-mono text-sm font-semibold text-primary-600">{{ entry.entryNumber }}</span>
              <span class="text-sm text-gray-500">{{ formatDate(entry.date) }}</span>
            </div>
            <span class="text-sm text-gray-500">{{ entry.createdBy?.name }}</span>
          </div>
          <p class="text-sm mb-3">{{ entry.description }}</p>
          <div class="table-container">
            <table class="w-full">
              <thead>
                <tr>
                  <th class="th-cell">Código</th>
                  <th class="th-cell">Cuenta</th>
                  <th class="th-cell text-right">Debe</th>
                  <th class="th-cell text-right">Haber</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="line in entry.lines" :key="line.id">
                  <td class="td-cell font-mono text-xs">{{ line.account?.code }}</td>
                  <td class="td-cell">{{ line.account?.name }}</td>
                  <td class="td-cell text-right tabular-nums">{{ line.debit > 0 ? formatCurrency(line.debit) : '' }}</td>
                  <td class="td-cell text-right tabular-nums">{{ line.credit > 0 ? formatCurrency(line.credit) : '' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div v-if="!entries.length" class="p-8 text-center text-gray-500">Sin asientos para el período seleccionado</div>
      </div>
    </div>
  </div>
</template>
