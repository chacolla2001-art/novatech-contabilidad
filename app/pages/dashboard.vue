<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const dashboard = ref<any>(null)

const loadDashboard = async () => {
  loading.value = true
  try {
    dashboard.value = await get('/api/dashboard')
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

onMounted(loadDashboard)

const kpiCards = computed(() => {
  const k = dashboard.value?.kpis
  if (!k) return []
  return [
    { icon: 'mdi:bank', label: 'Total Activos', value: formatCurrency(k.totalActivos), color: 'purple' as const },
    { icon: 'mdi:credit-card-outline', label: 'Total Pasivos', value: formatCurrency(k.totalPasivos), color: 'red' as const },
    { icon: 'mdi:shield-check', label: 'Patrimonio', value: formatCurrency(k.patrimonio), color: 'blue' as const },
    { icon: 'mdi:trending-up', label: 'Ingresos del Mes', value: formatCurrency(k.ingresosMes), color: 'green' as const },
    { icon: 'mdi:trending-down', label: 'Gastos del Mes', value: formatCurrency(k.gastosMes), color: 'orange' as const },
    { icon: 'mdi:chart-line', label: 'Utilidad', value: formatCurrency(k.utilidad), color: 'cyan' as const },
  ]
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="text-sm text-gray-500 mt-1">Resumen financiero del período actual</p>
      </div>
      <button @click="loadDashboard" class="btn-secondary">
        <Icon icon="mdi:refresh" /> Actualizar
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Icon icon="mdi:loading" class="animate-spin text-4xl text-primary-500" />
    </div>

    <template v-else>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard v-for="card in kpiCards" :key="card.label" v-bind="card" />
      </div>

      <DashboardCharts :ingresos="dashboard?.kpis?.ingresosMes" :gastos="dashboard?.kpis?.gastosMes" class="mb-6" />

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Recent entries -->
        <div class="card">
          <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h3 class="section-title">Últimos Asientos</h3>
            <NuxtLink to="/contabilidad/asientos" class="text-sm text-primary-600 hover:text-primary-700">Ver todos</NuxtLink>
          </div>
          <div class="divide-y divide-gray-100 dark:divide-gray-800">
            <div v-for="entry in dashboard?.recentEntries" :key="entry.id" class="px-4 py-3 flex items-center gap-3">
              <div class="w-8 h-8 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon icon="mdi:book-open-page-variant" class="text-primary-600 dark:text-primary-300 text-sm" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium truncate">{{ entry.description }}</p>
                <p class="text-xs text-gray-500">{{ entry.entryNumber }} — {{ formatDate(entry.date) }}</p>
              </div>
              <StatusBadge :status="entry.status" />
            </div>
            <div v-if="!dashboard?.recentEntries?.length" class="px-4 py-8 text-center text-gray-500 text-sm">
              Sin asientos recientes
            </div>
          </div>
        </div>

        <!-- Pending invoices -->
        <div class="card">
          <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h3 class="section-title">Facturas Pendientes</h3>
            <NuxtLink to="/facturacion/facturas" class="text-sm text-primary-600 hover:text-primary-700">Ver todas</NuxtLink>
          </div>
          <div class="divide-y divide-gray-100 dark:divide-gray-800">
            <div v-for="inv in dashboard?.pendingInvoices" :key="inv.id" class="px-4 py-3 flex items-center gap-3">
              <div class="w-8 h-8 bg-orange-100 dark:bg-orange-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon icon="mdi:receipt-text" class="text-orange-600 dark:text-orange-300 text-sm" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium truncate">{{ inv.invoiceNumber }} — {{ inv.client?.name || inv.provider?.name }}</p>
                <p class="text-xs text-gray-500">Vence: {{ formatDate(inv.dueDate) }}</p>
              </div>
              <span class="text-sm font-semibold">{{ formatCurrency(inv.totalAmount) }}</span>
            </div>
            <div v-if="!dashboard?.pendingInvoices?.length" class="px-4 py-8 text-center text-gray-500 text-sm">
              Sin facturas pendientes
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
