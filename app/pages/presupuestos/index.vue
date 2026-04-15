<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post, put } = useApi()
const { formatCurrency } = useFormatters()

const loading = ref(true)
const budgets = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const showForm = ref(false)
const accounts = ref<any[]>([])
const fiscalYears = ref<any[]>([])

const form = reactive({
  name: '',
  description: '',
  fiscalYearId: '',
  items: [{ accountId: '', description: '', plannedAmount: 0 }],
})

const columns = [
  { key: 'name', label: 'Nombre' },
  { key: 'fyear', label: 'Año Fiscal' },
  { key: 'totalAmount', label: 'Monto Total' },
  { key: 'execution', label: 'Ejecución' },
  { key: 'status', label: 'Estado' },
]

const loadBudgets = async () => {
  loading.value = true
  try {
    const res = await get('/api/presupuestos', { page: page.value })
    budgets.value = res.data.map((b: any) => {
      const executed = b.items?.reduce((s: number, i: any) => s + (i.executedAmount || 0), 0) || 0
      return { ...b, fyear: b.fiscalYear?.year, execution: b.totalAmount > 0 ? ((executed / b.totalAmount) * 100).toFixed(1) + '%' : '0%' }
    })
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadRelated = async () => {
  try {
    const [a, fy] = await Promise.all([get('/api/cuentas', { limit: 500 }), get('/api/configuracion/anos-fiscales')])
    accounts.value = a.data
    fiscalYears.value = fy
  } catch (e) { console.error(e) }
}

const addItem = () => form.items.push({ accountId: '', description: '', plannedAmount: 0 })
const removeItem = (idx: number) => { if (form.items.length > 1) form.items.splice(idx, 1) }

const save = async () => {
  try {
    await post('/api/presupuestos', form)
    showForm.value = false
    await loadBudgets()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

const approveBudget = async (id: string) => {
  try {
    await put(`/api/presupuestos/${id}`, { status: 'APROBADO' })
    await loadBudgets()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(() => { loadBudgets(); loadRelated() })
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Presupuestos</h1>
        <p class="text-sm text-gray-500 mt-1">Planificación y seguimiento presupuestario</p>
      </div>
      <button @click="showForm = true" class="btn-primary"><Icon icon="mdi:plus" /> Nuevo Presupuesto</button>
    </div>

    <DataTable :columns="columns" :rows="budgets" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadBudgets() }">
      <template #cell-totalAmount="{ value }"><strong>{{ formatCurrency(value) }}</strong></template>
      <template #cell-execution="{ value }">
        <div class="flex items-center gap-2">
          <div class="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div class="bg-primary-600 h-2 rounded-full" :style="{ width: value }"></div>
          </div>
          <span class="text-xs font-medium">{{ value }}</span>
        </div>
      </template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
      <template #row-actions="{ row }">
        <button v-if="row.status === 'BORRADOR'" @click="approveBudget(row.id)" class="text-green-600 hover:text-green-700" title="Aprobar">
          <Icon icon="mdi:check-circle" />
        </button>
      </template>
    </DataTable>

    <FormModal :show="showForm" title="Nuevo Presupuesto" size="xl" @close="showForm = false">
      <form @submit.prevent="save" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Nombre</label>
            <input v-model="form.name" type="text" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Año Fiscal</label>
            <select v-model="form.fiscalYearId" class="input-field" required>
              <option value="">Seleccionar...</option>
              <option v-for="fy in fiscalYears" :key="fy.id" :value="fy.id">{{ fy.year }}</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Descripción</label>
          <input v-model="form.description" type="text" class="input-field" />
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-sm font-medium">Partidas</label>
            <button type="button" @click="addItem" class="btn-secondary !py-1 !px-3 text-xs"><Icon icon="mdi:plus" /> Agregar</button>
          </div>
          <div v-for="(item, idx) in form.items" :key="idx" class="flex items-center gap-2 mb-2">
            <select v-model="item.accountId" class="input-field flex-1" required>
              <option value="">Cuenta...</option>
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.code }} - {{ acc.name }}</option>
            </select>
            <input v-model.number="item.plannedAmount" type="number" step="0.01" class="input-field w-36" placeholder="Monto" required />
            <button type="button" @click="removeItem(idx)" class="text-red-400 hover:text-red-600"><Icon icon="mdi:close" /></button>
          </div>
          <p class="text-sm font-semibold text-right mt-2">
            Total: {{ formatCurrency(form.items.reduce((s, i) => s + (Number(i.plannedAmount) || 0), 0)) }}
          </p>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <button type="button" @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button type="submit" class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
        </div>
      </form>
    </FormModal>
  </div>
</template>
