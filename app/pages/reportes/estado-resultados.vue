<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()
const { formatCurrency } = useFormatters()

const loading = ref(true)
const data = ref<any>(null)
const startDate = ref(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0])
const endDate = ref(new Date().toISOString().split('T')[0])

const loadReport = async () => {
  loading.value = true
  try { data.value = await get('/api/reportes/estado-resultados', { startDate: startDate.value, endDate: endDate.value }) }
  catch (e) { console.error(e) }
  finally { loading.value = false }
}

onMounted(loadReport)

const print = () => window.print()
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Estado de Resultados</h1>
        <p class="text-sm text-gray-500 mt-1">Ingresos, costos y utilidad del período</p>
      </div>
      <div class="flex items-center gap-3">
        <input v-model="startDate" type="date" class="input-field w-40" />
        <span class="text-gray-400">—</span>
        <input v-model="endDate" type="date" class="input-field w-40" />
        <button @click="loadReport" class="btn-primary"><Icon icon="mdi:magnify" /> Generar</button>
        <button @click="print" class="btn-secondary"><Icon icon="mdi:printer" /></button>
      </div>
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
    </div>

    <div v-else-if="data" class="card print:shadow-none print:border-0">
      <div class="p-6 border-b border-gray-200 dark:border-gray-800 text-center">
        <h2 class="text-xl font-bold">NovaTech Contabilidad</h2>
        <p class="text-sm text-gray-500">Estado de Resultados del {{ startDate }} al {{ endDate }}</p>
      </div>

      <div class="p-6 space-y-6">
        <!-- INGRESOS -->
        <div>
          <h3 class="font-bold text-green-700 dark:text-green-400 flex items-center gap-2 mb-3">
            <Icon icon="mdi:trending-up" /> INGRESOS
          </h3>
          <div v-for="acc in data.income" :key="acc.code" class="flex justify-between py-1 text-sm pl-4">
            <span>{{ acc.code }} {{ acc.name }}</span>
            <span class="tabular-nums">{{ formatCurrency(acc.balance) }}</span>
          </div>
          <div class="flex justify-between py-2 border-t border-gray-200 dark:border-gray-800 font-semibold mt-1">
            <span>Total Ingresos</span>
            <span class="tabular-nums text-green-600">{{ formatCurrency(data.totalIncome) }}</span>
          </div>
        </div>

        <!-- COSTOS -->
        <div v-if="data.costs?.length">
          <h3 class="font-bold text-orange-700 dark:text-orange-400 flex items-center gap-2 mb-3">
            <Icon icon="mdi:package-variant" /> COSTO DE VENTAS
          </h3>
          <div v-for="acc in data.costs" :key="acc.code" class="flex justify-between py-1 text-sm pl-4">
            <span>{{ acc.code }} {{ acc.name }}</span>
            <span class="tabular-nums">{{ formatCurrency(acc.balance) }}</span>
          </div>
          <div class="flex justify-between py-2 border-t border-gray-200 dark:border-gray-800 font-semibold mt-1">
            <span>Total Costos</span>
            <span class="tabular-nums text-orange-600">{{ formatCurrency(data.totalCosts) }}</span>
          </div>
        </div>

        <!-- UTILIDAD BRUTA -->
        <div class="flex justify-between py-3 border-y-2 border-primary-200 dark:border-primary-800 font-bold text-lg bg-primary-50 dark:bg-primary-950/30 px-4 rounded">
          <span>UTILIDAD BRUTA</span>
          <span class="tabular-nums">{{ formatCurrency(data.grossProfit) }}</span>
        </div>

        <!-- GASTOS -->
        <div>
          <h3 class="font-bold text-red-700 dark:text-red-400 flex items-center gap-2 mb-3">
            <Icon icon="mdi:trending-down" /> GASTOS OPERATIVOS
          </h3>
          <div v-for="acc in data.expenses" :key="acc.code" class="flex justify-between py-1 text-sm pl-4">
            <span>{{ acc.code }} {{ acc.name }}</span>
            <span class="tabular-nums">{{ formatCurrency(acc.balance) }}</span>
          </div>
          <div class="flex justify-between py-2 border-t border-gray-200 dark:border-gray-800 font-semibold mt-1">
            <span>Total Gastos</span>
            <span class="tabular-nums text-red-600">{{ formatCurrency(data.totalExpenses) }}</span>
          </div>
        </div>

        <!-- UTILIDAD NETA -->
        <div :class="['flex justify-between py-4 border-y-2 font-bold text-xl px-4 rounded', data.netProfit >= 0 ? 'border-green-300 bg-green-50 dark:bg-green-950/30 text-green-700' : 'border-red-300 bg-red-50 dark:bg-red-950/30 text-red-700']">
          <span>UTILIDAD NETA</span>
          <span class="tabular-nums">{{ formatCurrency(data.netProfit) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
