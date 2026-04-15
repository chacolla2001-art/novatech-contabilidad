<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post } = useApi()
const { formatCurrency, formatDate } = useFormatters()

const loading = ref(true)
const declarations = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const showForm = ref(false)
const taxTypes = ref<any[]>([])

const form = reactive({ taxTypeId: '', period: '', startDate: '', endDate: '', taxableAmount: 0, taxAmount: 0, notes: '' })

const columns = [
  { key: 'declarationNumber', label: 'Número' },
  { key: 'taxTypeName', label: 'Impuesto' },
  { key: 'period', label: 'Período' },
  { key: 'taxableAmount', label: 'Base Imponible' },
  { key: 'taxAmount', label: 'Impuesto' },
  { key: 'status', label: 'Estado' },
]

const loadDeclarations = async () => {
  loading.value = true
  try {
    const res = await get('/api/impuestos/declaraciones', { page: page.value })
    declarations.value = res.data.map((d: any) => ({ ...d, taxTypeName: d.taxType?.name }))
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadTaxTypes = async () => {
  try { taxTypes.value = await get('/api/impuestos') } catch (e) { console.error(e) }
}

const save = async () => {
  try {
    await post('/api/impuestos/declaraciones', form)
    showForm.value = false
    await loadDeclarations()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(() => { loadDeclarations(); loadTaxTypes() })
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Declaraciones de Impuestos</h1>
        <p class="text-sm text-gray-500 mt-1">Seguimiento de declaraciones tributarias</p>
      </div>
      <button @click="showForm = true" class="btn-primary"><Icon icon="mdi:plus" /> Nueva Declaración</button>
    </div>

    <DataTable :columns="columns" :rows="declarations" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadDeclarations() }">
      <template #cell-taxableAmount="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-taxAmount="{ value }"><strong>{{ formatCurrency(value) }}</strong></template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
    </DataTable>

    <FormModal :show="showForm" title="Nueva Declaración" @close="showForm = false">
      <form @submit.prevent="save" class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Tipo de Impuesto</label>
          <select v-model="form.taxTypeId" class="input-field" required>
            <option value="">Seleccionar...</option>
            <option v-for="t in taxTypes" :key="t.id" :value="t.id">{{ t.code }} — {{ t.name }} ({{ t.rate }}%)</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Período</label>
          <input v-model="form.period" type="text" class="input-field" placeholder="Ej: 2026-04" required />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Fecha Inicio</label>
            <input v-model="form.startDate" type="date" class="input-field" required />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Fecha Fin</label>
            <input v-model="form.endDate" type="date" class="input-field" required />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Base Imponible (Bs)</label>
            <input v-model.number="form.taxableAmount" type="number" step="0.01" class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Impuesto (Bs)</label>
            <input v-model.number="form.taxAmount" type="number" step="0.01" class="input-field" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Notas</label>
          <input v-model="form.notes" type="text" class="input-field" />
        </div>
        <div class="flex justify-end gap-3 pt-4">
          <button type="button" @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button type="submit" class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
        </div>
      </form>
    </FormModal>
  </div>
</template>
