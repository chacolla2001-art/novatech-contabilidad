<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get } = useApi()
const { formatCurrency } = useFormatters()

const loading = ref(true)
const data = ref<any>(null)
const date = ref(new Date().toISOString().split('T')[0])

const loadReport = async () => {
  loading.value = true
  try { data.value = await get('/api/reportes/balance-comprobacion', { date: date.value }) }
  catch (e) { console.error(e) }
  finally { loading.value = false }
}

onMounted(loadReport)

const print = () => window.print()

const totalDebit = computed(() => data.value?.accounts?.reduce((s: number, a: any) => s + a.debit, 0) || 0)
const totalCredit = computed(() => data.value?.accounts?.reduce((s: number, a: any) => s + a.credit, 0) || 0)
const totalDebitBalance = computed(() => data.value?.accounts?.reduce((s: number, a: any) => s + (a.debitBalance || 0), 0) || 0)
const totalCreditBalance = computed(() => data.value?.accounts?.reduce((s: number, a: any) => s + (a.creditBalance || 0), 0) || 0)
const isBalanced = computed(() => Math.abs(totalDebit.value - totalCredit.value) < 0.01)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Balance de Comprobación</h1>
        <p class="text-sm text-gray-500 mt-1">Verificación de saldos de cuentas</p>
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
      <div class="p-6 border-b border-gray-200 dark:border-gray-800 text-center">
        <h2 class="text-xl font-bold">NovaTech Contabilidad</h2>
        <p class="text-sm text-gray-500">Balance de Comprobación al {{ date }}</p>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr>
              <th class="th-cell" rowspan="2">Código</th>
              <th class="th-cell" rowspan="2">Cuenta</th>
              <th class="th-cell text-center" colspan="2">Movimientos</th>
              <th class="th-cell text-center" colspan="2">Saldos</th>
            </tr>
            <tr>
              <th class="th-cell text-right">Debe</th>
              <th class="th-cell text-right">Haber</th>
              <th class="th-cell text-right">Deudor</th>
              <th class="th-cell text-right">Acreedor</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="acc in data.accounts" :key="acc.code" class="hover:bg-gray-50 dark:hover:bg-gray-800/50">
              <td class="td-cell font-mono text-xs">{{ acc.code }}</td>
              <td class="td-cell" :class="{ 'font-semibold': acc.level <= 2 }" :style="{ paddingLeft: `${(acc.level || 1) * 12 + 8}px` }">
                {{ acc.name }}
              </td>
              <td class="td-cell text-right tabular-nums">{{ acc.debit ? formatCurrency(acc.debit) : '' }}</td>
              <td class="td-cell text-right tabular-nums">{{ acc.credit ? formatCurrency(acc.credit) : '' }}</td>
              <td class="td-cell text-right tabular-nums">{{ acc.debitBalance ? formatCurrency(acc.debitBalance) : '' }}</td>
              <td class="td-cell text-right tabular-nums">{{ acc.creditBalance ? formatCurrency(acc.creditBalance) : '' }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="font-bold bg-gray-50 dark:bg-gray-900">
              <td class="td-cell" colspan="2">TOTALES</td>
              <td class="td-cell text-right tabular-nums">{{ formatCurrency(totalDebit) }}</td>
              <td class="td-cell text-right tabular-nums">{{ formatCurrency(totalCredit) }}</td>
              <td class="td-cell text-right tabular-nums">{{ formatCurrency(totalDebitBalance) }}</td>
              <td class="td-cell text-right tabular-nums">{{ formatCurrency(totalCreditBalance) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="p-4 bg-gray-50 dark:bg-gray-900 text-center text-sm" :class="isBalanced ? 'text-green-600' : 'text-red-600'">
        <Icon :icon="isBalanced ? 'mdi:check-circle' : 'mdi:alert'" />
        {{ isBalanced ? 'Sumas y saldos cuadran correctamente' : 'Diferencia detectada — Debe: ' + formatCurrency(totalDebit) + ' / Haber: ' + formatCurrency(totalCredit) }}
      </div>
    </div>
  </div>
</template>
