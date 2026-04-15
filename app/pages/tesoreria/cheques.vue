<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const checks = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const showForm = ref(false)
const checkBooks = ref<any[]>([])

const form = reactive({ checkBookId: '', date: new Date().toISOString().split('T')[0], amount: 0, payTo: '', concept: '' })

const columns = [
  { key: 'checkNumber', label: 'Nro. Cheque' },
  { key: 'date', label: 'Fecha' },
  { key: 'payTo', label: 'A la Orden de' },
  { key: 'concept', label: 'Concepto' },
  { key: 'amount', label: 'Monto' },
  { key: 'status', label: 'Estado' },
]

const loadChecks = async () => {
  loading.value = true
  try {
    const res = await get('/api/cheques', { page: page.value })
    checks.value = res.data
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadCheckBooks = async () => {
  try { checkBooks.value = await get('/api/talonarios') } catch (e) { console.error(e) }
}

const save = async () => {
  try {
    await post('/api/cheques', form)
    showForm.value = false
    await loadChecks()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(() => { loadChecks(); loadCheckBooks() })
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Cheques</h1>
        <p class="text-sm text-gray-500 mt-1">Gestión de cheques emitidos</p>
      </div>
      <button @click="showForm = true" class="btn-primary"><Icon icon="mdi:plus" /> Nuevo Cheque</button>
    </div>

    <DataTable :columns="columns" :rows="checks" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadChecks() }">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-amount="{ value }"><strong>{{ formatCurrency(value) }}</strong></template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
    </DataTable>

    <FormModal :show="showForm" title="Nuevo Cheque" @close="showForm = false">
      <form @submit.prevent="save" class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Talonario</label>
          <select v-model="form.checkBookId" class="input-field" required>
            <option value="">Seleccionar...</option>
            <option v-for="cb in checkBooks" :key="cb.id" :value="cb.id">
              {{ cb.series }} — {{ cb.bankAccount?.bankName }} ({{ cb.currentNumber }}/{{ cb.endNumber }})
            </option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Fecha</label>
            <input v-model="form.date" type="date" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Monto (Bs)</label>
            <input v-model.number="form.amount" type="number" step="0.01" class="input-field" required />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">A la Orden de</label>
          <input v-model="form.payTo" type="text" class="input-field" required />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Concepto</label>
          <input v-model="form.concept" type="text" class="input-field" />
        </div>
        <div class="flex justify-end gap-3 pt-4">
          <button type="button" @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button type="submit" class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
        </div>
      </form>
    </FormModal>
  </div>
</template>
