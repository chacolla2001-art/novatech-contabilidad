<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(false)
const accounts = ref<any[]>([])
const selectedAccountId = ref('')
const ledgerData = ref<any>(null)
const filters = reactive({ from: '', to: '' })

const loadAccounts = async () => {
  try {
    const res = await get('/api/cuentas', { limit: 500 })
    accounts.value = res.data
  } catch (e) { console.error(e) }
}

const loadLedger = async () => {
  if (!selectedAccountId.value) return
  loading.value = true
  try {
    ledgerData.value = await get('/api/reportes/libro-mayor', {
      accountId: selectedAccountId.value,
      ...filters,
    })
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

onMounted(loadAccounts)
watch([selectedAccountId, () => filters.from, () => filters.to], loadLedger)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Libro Mayor</h1>
        <p class="text-sm text-gray-500 mt-1">Detalle de movimientos por cuenta</p>
      </div>
    </div>

    <div class="card p-4 mb-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label class="block text-sm font-medium mb-1">Cuenta</label>
          <select v-model="selectedAccountId" class="input-field">
            <option value="">Seleccionar cuenta...</option>
            <option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.code }} - {{ acc.name }}</option>
          </select>
        </div>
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

    <div v-if="!selectedAccountId" class="card p-12 text-center text-gray-500">
      <Icon icon="mdi:book-account" class="text-5xl mb-3 mx-auto text-gray-300" />
      <p>Seleccione una cuenta para ver su libro mayor</p>
    </div>

    <div v-else-if="loading" class="card p-12 text-center">
      <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
    </div>

    <div v-else-if="ledgerData" class="card">
      <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <h3 class="section-title">{{ ledgerData.account?.code }} - {{ ledgerData.account?.name }}</h3>
        <p class="text-sm text-gray-500">Naturaleza: {{ ledgerData.account?.nature }} | Saldo Final: <strong>{{ formatCurrency(ledgerData.saldoFinal) }}</strong></p>
      </div>
      <div class="table-container border-0">
        <table class="w-full">
          <thead>
            <tr>
              <th class="th-cell">Fecha</th>
              <th class="th-cell">Asiento</th>
              <th class="th-cell">Descripción</th>
              <th class="th-cell text-right">Debe</th>
              <th class="th-cell text-right">Haber</th>
              <th class="th-cell text-right">Saldo</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mov in ledgerData.movements" :key="mov.id">
              <td class="td-cell">{{ formatDate(mov.journalEntry?.date) }}</td>
              <td class="td-cell font-mono text-xs">{{ mov.journalEntry?.entryNumber }}</td>
              <td class="td-cell">{{ mov.journalEntry?.description }}</td>
              <td class="td-cell text-right tabular-nums">{{ mov.debit > 0 ? formatCurrency(mov.debit) : '' }}</td>
              <td class="td-cell text-right tabular-nums">{{ mov.credit > 0 ? formatCurrency(mov.credit) : '' }}</td>
              <td class="td-cell text-right tabular-nums font-semibold">{{ formatCurrency(mov.saldo) }}</td>
            </tr>
            <tr v-if="!ledgerData.movements?.length">
              <td colspan="6" class="td-cell text-center py-8 text-gray-500">Sin movimientos</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
