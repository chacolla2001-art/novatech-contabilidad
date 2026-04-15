<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const payments = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const showForm = ref(false)
const accounts = ref<any[]>([])
const clients = ref<any[]>([])
const providers = ref<any[]>([])
const filters = reactive({ type: '', status: '' })

const form = reactive({ type: 'EGRESO', date: new Date().toISOString().split('T')[0], amount: 0, method: 'EFECTIVO', reference: '', accountId: '', clientId: '', providerId: '', description: '', invoiceId: '' })

const columns = [
  { key: 'paymentNumber', label: 'Número' },
  { key: 'date', label: 'Fecha' },
  { key: 'type', label: 'Tipo' },
  { key: 'method', label: 'Método' },
  { key: 'amount', label: 'Monto' },
  { key: 'entity', label: 'Cliente/Proveedor' },
  { key: 'status', label: 'Estado' },
]

const loadPayments = async () => {
  loading.value = true
  try {
    const res = await get('/api/pagos', { page: page.value, ...filters })
    payments.value = res.data.map((p: any) => ({ ...p, entity: p.client?.name || p.provider?.name || '-' }))
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadRelated = async () => {
  try {
    const [a, c, p] = await Promise.all([
      get('/api/cuentas', { limit: 500 }),
      get('/api/clientes', { limit: 500 }),
      get('/api/proveedores', { limit: 500 }),
    ])
    accounts.value = a.data
    clients.value = c.data
    providers.value = p.data
  } catch (e) { console.error(e) }
}

const save = async () => {
  try {
    await post('/api/pagos', form)
    showForm.value = false
    await loadPayments()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(() => { loadPayments(); loadRelated() })
watch([() => filters.type, () => filters.status], loadPayments)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Pagos</h1>
        <p class="text-sm text-gray-500 mt-1">Registro de ingresos y egresos</p>
      </div>
      <button @click="showForm = true" class="btn-primary"><Icon icon="mdi:plus" /> Nuevo Pago</button>
    </div>

    <div class="card p-4 mb-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select v-model="filters.type" class="input-field">
          <option value="">Todos los tipos</option>
          <option value="INGRESO">Ingreso</option>
          <option value="EGRESO">Egreso</option>
        </select>
        <select v-model="filters.status" class="input-field">
          <option value="">Todos los estados</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="COMPLETADO">Completado</option>
          <option value="ANULADO">Anulado</option>
        </select>
      </div>
    </div>

    <DataTable :columns="columns" :rows="payments" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadPayments() }">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-amount="{ value }"><strong>{{ formatCurrency(value) }}</strong></template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
    </DataTable>

    <FormModal :show="showForm" title="Nuevo Pago" size="lg" @close="showForm = false">
      <form @submit.prevent="save" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Tipo</label>
            <select v-model="form.type" class="input-field" required>
              <option value="INGRESO">Ingreso</option>
              <option value="EGRESO">Egreso</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Fecha</label>
            <input v-model="form.date" type="date" class="input-field" required />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Monto (Bs)</label>
            <input v-model.number="form.amount" type="number" step="0.01" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Método</label>
            <select v-model="form.method" class="input-field" required>
              <option value="EFECTIVO">Efectivo</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="CHEQUE">Cheque</option>
              <option value="TARJETA">Tarjeta</option>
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
        <div class="grid grid-cols-2 gap-4">
          <div v-if="form.type === 'INGRESO'">
            <label class="block text-sm font-medium mb-1">Cliente</label>
            <select v-model="form.clientId" class="input-field">
              <option value="">Ninguno</option>
              <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div v-else>
            <label class="block text-sm font-medium mb-1">Proveedor</label>
            <select v-model="form.providerId" class="input-field">
              <option value="">Ninguno</option>
              <option v-for="p in providers" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Referencia</label>
            <input v-model="form.reference" type="text" class="input-field" placeholder="Nro. transferencia, etc." />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Descripción</label>
          <input v-model="form.description" type="text" class="input-field" />
        </div>
        <div class="flex justify-end gap-3 pt-4">
          <button type="button" @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button type="submit" class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
        </div>
      </form>
    </FormModal>
  </div>
</template>
