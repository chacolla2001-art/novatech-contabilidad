<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const assets = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const showForm = ref(false)
const accounts = ref<any[]>([])
const depreciating = ref(false)

const form = reactive({
  code: '', name: '', description: '', acquisitionDate: new Date().toISOString().split('T')[0],
  acquisitionCost: 0, depreciationRate: 0, depreciationMethod: 'LINEAL', usefulLife: 5, salvageValue: 0, accountId: '', location: '',
})

const columns = [
  { key: 'code', label: 'Código' },
  { key: 'name', label: 'Nombre' },
  { key: 'acquisitionCost', label: 'Costo Adq.' },
  { key: 'currentValue', label: 'Valor Actual' },
  { key: 'accumulatedDepreciation', label: 'Dep. Acum.' },
  { key: 'depreciationMethod', label: 'Método' },
  { key: 'status', label: 'Estado' },
]

const loadAssets = async () => {
  loading.value = true
  try {
    const res = await get('/api/activos-fijos', { page: page.value })
    assets.value = res.data
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadAccounts = async () => {
  try { const res = await get('/api/cuentas', { limit: 500 }); accounts.value = res.data } catch (e) { console.error(e) }
}

const save = async () => {
  try {
    await post('/api/activos-fijos', form)
    showForm.value = false
    await loadAssets()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

const runDepreciation = async () => {
  depreciating.value = true
  try {
    const result = await post('/api/activos-fijos/depreciacion', { date: new Date().toISOString() })
    alert(`Depreciación procesada: ${result.processed} activos`)
    await loadAssets()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
  finally { depreciating.value = false }
}

onMounted(() => { loadAssets(); loadAccounts() })
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Activos Fijos</h1>
        <p class="text-sm text-gray-500 mt-1">Gestión y depreciación de activos fijos</p>
      </div>
      <div class="flex gap-2">
        <button @click="runDepreciation" :disabled="depreciating" class="btn-secondary">
          <Icon :icon="depreciating ? 'mdi:loading' : 'mdi:play'" :class="{ 'animate-spin': depreciating }" /> Depreciar
        </button>
        <button @click="showForm = true" class="btn-primary"><Icon icon="mdi:plus" /> Nuevo Activo</button>
      </div>
    </div>

    <DataTable :columns="columns" :rows="assets" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadAssets() }">
      <template #cell-acquisitionCost="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-currentValue="{ value }"><strong>{{ formatCurrency(value) }}</strong></template>
      <template #cell-accumulatedDepreciation="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
    </DataTable>

    <FormModal :show="showForm" title="Nuevo Activo Fijo" size="lg" @close="showForm = false">
      <form @submit.prevent="save" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Código</label>
            <input v-model="form.code" type="text" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Nombre</label>
            <input v-model="form.name" type="text" class="input-field" required />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Descripción</label>
          <input v-model="form.description" type="text" class="input-field" />
        </div>
        <div class="grid grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Fecha Adquisición</label>
            <input v-model="form.acquisitionDate" type="date" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Costo (Bs)</label>
            <input v-model.number="form.acquisitionCost" type="number" step="0.01" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Valor Residual (Bs)</label>
            <input v-model.number="form.salvageValue" type="number" step="0.01" class="input-field" />
          </div>
        </div>
        <div class="grid grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Vida Útil (años)</label>
            <input v-model.number="form.usefulLife" type="number" min="1" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Método</label>
            <select v-model="form.depreciationMethod" class="input-field">
              <option value="LINEAL">Línea Recta</option>
              <option value="ACELERADA">Acelerada</option>
              <option value="UNIDADES">Unidades</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Ubicación</label>
            <input v-model="form.location" type="text" class="input-field" />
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
