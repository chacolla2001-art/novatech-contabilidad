<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post, put } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const invoices = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const activeTab = ref('VENTA')
const showForm = ref(false)
const clients = ref<any[]>([])
const providers = ref<any[]>([])

const columns = [
  { key: 'invoiceNumber', label: 'Número' },
  { key: 'date', label: 'Fecha' },
  { key: 'entity', label: 'Cliente/Proveedor' },
  { key: 'subtotal', label: 'Subtotal' },
  { key: 'taxAmount', label: 'Impuesto' },
  { key: 'totalAmount', label: 'Total' },
  { key: 'status', label: 'Estado' },
]

const loadInvoices = async () => {
  loading.value = true
  try {
    const res = await get('/api/facturas', { page: page.value, type: activeTab.value })
    invoices.value = res.data.map((inv: any) => ({
      ...inv,
      entity: inv.client?.name || inv.provider?.name || '-',
    }))
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadRelated = async () => {
  try {
    const [c, p] = await Promise.all([
      get('/api/clientes', { limit: 500 }),
      get('/api/proveedores', { limit: 500 }),
    ])
    clients.value = c.data
    providers.value = p.data
  } catch (e) { console.error(e) }
}

const createInvoice = async (data: any) => {
  try {
    await post('/api/facturas', data)
    showForm.value = false
    await loadInvoices()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

const updateStatus = async (id: string, status: string) => {
  try {
    await put(`/api/facturas/${id}`, { status })
    await loadInvoices()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(() => { loadInvoices(); loadRelated() })
watch(activeTab, () => { page.value = 1; loadInvoices() })
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Facturas</h1>
        <p class="text-sm text-gray-500 mt-1">Gestión de facturación de ventas y compras</p>
      </div>
      <button @click="showForm = true" class="btn-primary">
        <Icon icon="mdi:plus" /> Nueva Factura
      </button>
    </div>

    <div class="flex gap-2 mb-4">
      <button @click="activeTab = 'VENTA'" :class="[activeTab === 'VENTA' ? 'btn-primary' : 'btn-secondary']">
        <Icon icon="mdi:receipt-text" /> Ventas
      </button>
      <button @click="activeTab = 'COMPRA'" :class="[activeTab === 'COMPRA' ? 'btn-primary' : 'btn-secondary']">
        <Icon icon="mdi:cart" /> Compras
      </button>
    </div>

    <DataTable :columns="columns" :rows="invoices" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadInvoices() }">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-subtotal="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-taxAmount="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-totalAmount="{ value }"><strong>{{ formatCurrency(value) }}</strong></template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
      <template #row-actions="{ row }">
        <div class="flex items-center gap-1">
          <button v-if="row.status === 'BORRADOR'" @click="updateStatus(row.id, 'EMITIDA')" class="text-blue-600 hover:text-blue-700" title="Emitir">
            <Icon icon="mdi:send" />
          </button>
          <button v-if="row.status === 'EMITIDA'" @click="updateStatus(row.id, 'PAGADA')" class="text-green-600 hover:text-green-700" title="Marcar pagada">
            <Icon icon="mdi:cash-check" />
          </button>
          <button v-if="row.status !== 'ANULADA' && row.status !== 'PAGADA'" @click="updateStatus(row.id, 'ANULADA')" class="text-red-500 hover:text-red-600" title="Anular">
            <Icon icon="mdi:close-circle" />
          </button>
        </div>
      </template>
    </DataTable>

    <FormModal :show="showForm" title="Nueva Factura" size="xl" @close="showForm = false">
      <InvoiceForm :clients="clients" :providers="providers" @submit="createInvoice" />
      <template #footer>
        <div class="flex justify-end gap-3">
          <button @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
        </div>
      </template>
    </FormModal>
  </div>
</template>
