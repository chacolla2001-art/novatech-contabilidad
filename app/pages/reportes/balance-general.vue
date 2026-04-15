<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()
const { formatCurrency } = useFormatters()

const loading = ref(true)
const data = ref<any>(null)
const date = ref(new Date().toISOString().split('T')[0])

const loadReport = async () => {
  loading.value = true
  try { data.value = await get('/api/reportes/balance-general', { date: date.value }) }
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
        <h1 class="page-title">Balance General</h1>
        <p class="text-sm text-gray-500 mt-1">Estado de Situación Financiera</p>
      </div>
      <div class="flex items-center gap-3">
        <input v-model="date" type="date" class="input-field w-44" @change="loadReport" />
        <button @click="print" class="btn-secondary"><Icon icon="mdi:printer" /> Imprimir</button>
      </div>
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
    </div>

    <div v-else-if="data" class="card print:shadow-none print:border-0">
      <div class="p-6 border-b border-gray-200 dark:border-gray-800 text-center print:border-b-2">
        <h2 class="text-xl font-bold">NovaTech Contabilidad</h2>
        <p class="text-sm text-gray-500">Balance General al {{ date }}</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:divide-x divide-gray-200 dark:divide-gray-800">
        <!-- ACTIVOS -->
        <div class="p-6">
          <h3 class="text-lg font-bold text-primary-700 dark:text-primary-400 mb-4 flex items-center gap-2">
            <Icon icon="mdi:arrow-up-bold" /> ACTIVOS
          </h3>
          <div v-for="group in data.assets" :key="group.name" class="mb-4">
            <p class="font-semibold text-sm uppercase tracking-wide text-gray-500 mb-2">{{ group.name }}</p>
            <div v-for="acc in group.accounts" :key="acc.code" class="flex justify-between py-1 text-sm">
              <span>{{ acc.code }} {{ acc.name }}</span>
              <span class="tabular-nums">{{ formatCurrency(acc.balance) }}</span>
            </div>
            <div class="flex justify-between py-1 border-t border-gray-200 dark:border-gray-800 font-semibold text-sm mt-1">
              <span>Total {{ group.name }}</span>
              <span class="tabular-nums">{{ formatCurrency(group.total) }}</span>
            </div>
          </div>
          <div class="flex justify-between py-2 border-t-2 border-primary-600 font-bold text-lg mt-2">
            <span>TOTAL ACTIVOS</span>
            <span class="tabular-nums">{{ formatCurrency(data.totalAssets) }}</span>
          </div>
        </div>

        <!-- PASIVOS Y PATRIMONIO -->
        <div class="p-6">
          <h3 class="text-lg font-bold text-red-700 dark:text-red-400 mb-4 flex items-center gap-2">
            <Icon icon="mdi:arrow-down-bold" /> PASIVOS
          </h3>
          <div v-for="group in data.liabilities" :key="group.name" class="mb-4">
            <p class="font-semibold text-sm uppercase tracking-wide text-gray-500 mb-2">{{ group.name }}</p>
            <div v-for="acc in group.accounts" :key="acc.code" class="flex justify-between py-1 text-sm">
              <span>{{ acc.code }} {{ acc.name }}</span>
              <span class="tabular-nums">{{ formatCurrency(acc.balance) }}</span>
            </div>
            <div class="flex justify-between py-1 border-t border-gray-200 dark:border-gray-800 font-semibold text-sm mt-1">
              <span>Total {{ group.name }}</span>
              <span class="tabular-nums">{{ formatCurrency(group.total) }}</span>
            </div>
          </div>

          <h3 class="text-lg font-bold text-green-700 dark:text-green-400 mb-4 mt-6 flex items-center gap-2">
            <Icon icon="mdi:shield-check" /> PATRIMONIO
          </h3>
          <div v-for="acc in data.equity" :key="acc.code" class="flex justify-between py-1 text-sm">
            <span>{{ acc.code }} {{ acc.name }}</span>
            <span class="tabular-nums">{{ formatCurrency(acc.balance) }}</span>
          </div>
          <div class="flex justify-between py-1 border-t border-gray-200 dark:border-gray-800 font-semibold text-sm mt-1">
            <span>Total Patrimonio</span>
            <span class="tabular-nums">{{ formatCurrency(data.totalEquity) }}</span>
          </div>

          <div class="flex justify-between py-2 border-t-2 border-primary-600 font-bold text-lg mt-4">
            <span>TOTAL PASIVO + PATRIMONIO</span>
            <span class="tabular-nums">{{ formatCurrency(data.totalLiabilities + data.totalEquity) }}</span>
          </div>
        </div>
      </div>

      <div class="p-4 bg-gray-50 dark:bg-gray-900 text-center text-sm" :class="data.totalAssets === (data.totalLiabilities + data.totalEquity) ? 'text-green-600' : 'text-red-600'">
        <Icon :icon="data.totalAssets === (data.totalLiabilities + data.totalEquity) ? 'mdi:check-circle' : 'mdi:alert'" />
        {{ data.totalAssets === (data.totalLiabilities + data.totalEquity) ? 'Balance cuadrado' : 'Balance descuadrado — diferencia: ' + formatCurrency(data.totalAssets - data.totalLiabilities - data.totalEquity) }}
      </div>
    </div>
  </div>
</template>
