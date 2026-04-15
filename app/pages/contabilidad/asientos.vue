<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post, put } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const entries = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const accounts = ref<any[]>([])
const showForm = ref(false)
const filters = reactive({ status: '', type: '', from: '', to: '' })

const columns = [
  { key: 'entryNumber', label: 'Número' },
  { key: 'date', label: 'Fecha' },
  { key: 'description', label: 'Descripción' },
  { key: 'type', label: 'Tipo' },
  { key: 'totalDebit', label: 'Debe' },
  { key: 'totalCredit', label: 'Haber' },
  { key: 'status', label: 'Estado' },
]

const loadEntries = async () => {
  loading.value = true
  try {
    const res = await get('/api/asientos', { page: page.value, ...filters })
    entries.value = res.data
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadAccounts = async () => {
  try {
    const res = await get('/api/cuentas', { limit: 500 })
    accounts.value = res.data
  } catch (e) { console.error(e) }
}

const createEntry = async (data: any) => {
  try {
    await post('/api/asientos', data)
    showForm.value = false
    await loadEntries()
  } catch (e: any) {
    alert(e?.data?.statusMessage || 'Error al crear asiento')
  }
}

const approveEntry = async (id: string) => {
  try {
    await put(`/api/asientos/${id}`, { action: 'aprobar' })
    await loadEntries()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

const voidEntry = async (id: string) => {
  try {
    await put(`/api/asientos/${id}`, { action: 'anular' })
    await loadEntries()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(() => { loadEntries(); loadAccounts() })
watch([() => filters.status, () => filters.type, () => filters.from, () => filters.to], loadEntries)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Asientos Contables</h1>
        <p class="text-sm text-gray-500 mt-1">Registro y gestión de asientos del libro diario</p>
      </div>
      <button @click="showForm = true" class="btn-primary">
        <Icon icon="mdi:plus" /> Nuevo Asiento
      </button>
    </div>

    <!-- Filters -->
    <div class="card p-4 mb-4">
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select v-model="filters.status" class="input-field">
          <option value="">Todos los estados</option>
          <option value="BORRADOR">Borrador</option>
          <option value="APROBADO">Aprobado</option>
          <option value="ANULADO">Anulado</option>
        </select>
        <select v-model="filters.type" class="input-field">
          <option value="">Todos los tipos</option>
          <option value="DIARIO">Diario</option>
          <option value="INGRESO">Ingreso</option>
          <option value="EGRESO">Egreso</option>
          <option value="AJUSTE">Ajuste</option>
          <option value="CIERRE">Cierre</option>
        </select>
        <input v-model="filters.from" type="date" class="input-field" placeholder="Desde" />
        <input v-model="filters.to" type="date" class="input-field" placeholder="Hasta" />
      </div>
    </div>

    <DataTable :columns="columns" :rows="entries" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadEntries() }">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-totalDebit="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-totalCredit="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
      <template #row-actions="{ row }">
        <div class="flex items-center gap-1">
          <button v-if="row.status === 'BORRADOR'" @click="approveEntry(row.id)" class="text-green-600 hover:text-green-700" title="Aprobar">
            <Icon icon="mdi:check-circle" />
          </button>
          <button v-if="row.status !== 'ANULADO'" @click="voidEntry(row.id)" class="text-red-500 hover:text-red-600" title="Anular">
            <Icon icon="mdi:close-circle" />
          </button>
        </div>
      </template>
    </DataTable>

    <FormModal :show="showForm" title="Nuevo Asiento Contable" size="xl" @close="showForm = false">
      <JournalEntryForm :accounts="accounts" @submit="createEntry" />
      <template #footer>
        <div class="flex justify-end gap-3">
          <button @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button @click="($refs as any)?.form?.submit?.()" class="btn-primary">
            <Icon icon="mdi:content-save" /> Guardar
          </button>
        </div>
      </template>
    </FormModal>
  </div>
</template>
