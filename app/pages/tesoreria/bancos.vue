<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const bankAccounts = ref<any[]>([])
const transactions = ref<any[]>([])
const selectedBank = ref('')
const showForm = ref(false)
const accounts = ref<any[]>([])

const form = reactive({ code: '', bankName: '', accountNumber: '', accountType: 'CORRIENTE', currency: 'BOB', accountId: '' })

const loadBankAccounts = async () => {
  loading.value = true
  try {
    const res = await get('/api/bancos')
    bankAccounts.value = res.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadTransactions = async () => {
  if (!selectedBank.value) { transactions.value = []; return }
  try {
    const res = await get('/api/bancos/transacciones', { bankAccountId: selectedBank.value })
    transactions.value = res.data
  } catch (e) { console.error(e) }
}

const loadAccounts = async () => {
  try {
    const res = await get('/api/cuentas', { limit: 500 })
    accounts.value = res.data
  } catch (e) { console.error(e) }
}

const save = async () => {
  try {
    await post('/api/bancos', form)
    showForm.value = false
    await loadBankAccounts()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(() => { loadBankAccounts(); loadAccounts() })
watch(selectedBank, loadTransactions)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Bancos</h1>
        <p class="text-sm text-gray-500 mt-1">Cuentas bancarias y transacciones</p>
      </div>
      <button @click="showForm = true" class="btn-primary"><Icon icon="mdi:plus" /> Nueva Cuenta Bancaria</button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      <div
        v-for="bank in bankAccounts"
        :key="bank.id"
        @click="selectedBank = bank.id"
        :class="['card p-4 cursor-pointer transition-all', selectedBank === bank.id ? 'ring-2 ring-primary-500' : 'hover:shadow-md']"
      >
        <div class="flex items-center gap-3 mb-2">
          <div class="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center">
            <Icon icon="mdi:bank" class="text-primary-600 text-xl" />
          </div>
          <div>
            <p class="font-semibold">{{ bank.bankName }}</p>
            <p class="text-xs text-gray-500">{{ bank.accountNumber }}</p>
          </div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">{{ bank.accountType }}</span>
          <span class="font-bold text-lg">{{ formatCurrency(bank.balance) }}</span>
        </div>
      </div>
    </div>

    <div v-if="selectedBank" class="card">
      <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <h3 class="section-title">Transacciones</h3>
      </div>
      <div class="table-container border-0">
        <table class="w-full">
          <thead>
            <tr>
              <th class="th-cell">Fecha</th>
              <th class="th-cell">Descripción</th>
              <th class="th-cell">Tipo</th>
              <th class="th-cell">Referencia</th>
              <th class="th-cell text-right">Monto</th>
              <th class="th-cell text-right">Saldo</th>
              <th class="th-cell">Conciliado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tx in transactions" :key="tx.id" class="hover:bg-gray-50 dark:hover:bg-gray-800/50">
              <td class="td-cell">{{ formatDate(tx.date) }}</td>
              <td class="td-cell">{{ tx.description }}</td>
              <td class="td-cell"><StatusBadge :status="tx.type" /></td>
              <td class="td-cell text-sm">{{ tx.reference || '-' }}</td>
              <td class="td-cell text-right tabular-nums" :class="tx.type === 'RETIRO' ? 'text-red-600' : 'text-green-600'">
                {{ formatCurrency(tx.amount) }}
              </td>
              <td class="td-cell text-right tabular-nums font-medium">{{ formatCurrency(tx.balance) }}</td>
              <td class="td-cell">
                <Icon :icon="tx.isReconciled ? 'mdi:check-circle' : 'mdi:clock-outline'" :class="tx.isReconciled ? 'text-green-500' : 'text-gray-400'" />
              </td>
            </tr>
            <tr v-if="!transactions.length">
              <td colspan="7" class="td-cell text-center py-8 text-gray-500">Sin transacciones</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <FormModal :show="showForm" title="Nueva Cuenta Bancaria" @close="showForm = false">
      <form @submit.prevent="save" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Código</label>
            <input v-model="form.code" type="text" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Banco</label>
            <input v-model="form.bankName" type="text" class="input-field" required />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Nro. Cuenta</label>
            <input v-model="form.accountNumber" type="text" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Tipo</label>
            <select v-model="form.accountType" class="input-field">
              <option value="CORRIENTE">Corriente</option>
              <option value="AHORRO">Ahorro</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Cuenta Contable</label>
          <select v-model="form.accountId" class="input-field" required>
            <option value="">Seleccionar...</option>
            <option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.code }} - {{ acc.name }}</option>
          </select>
        </div>
        <div class="flex justify-end gap-3 pt-4">
          <button type="button" @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button type="submit" class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
        </div>
      </form>
    </FormModal>
  </div>
</template>
