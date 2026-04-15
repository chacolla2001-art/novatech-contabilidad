<template>
  <form @submit.prevent="$emit('submit', form)" class="space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label class="block text-sm font-medium mb-1">Tipo</label>
        <select v-model="form.type" class="input-field" required>
          <option value="VENTA">Venta</option>
          <option value="COMPRA">Compra</option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Fecha</label>
        <input v-model="form.date" type="date" class="input-field" required />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Vencimiento</label>
        <input v-model="form.dueDate" type="date" class="input-field" />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-if="form.type === 'VENTA'">
        <label class="block text-sm font-medium mb-1">Cliente</label>
        <select v-model="form.clientId" class="input-field">
          <option value="">Seleccionar...</option>
          <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
      <div v-else>
        <label class="block text-sm font-medium mb-1">Proveedor</label>
        <select v-model="form.providerId" class="input-field">
          <option value="">Seleccionar...</option>
          <option v-for="p in providers" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Notas</label>
        <input v-model="form.notes" type="text" class="input-field" placeholder="Observaciones" />
      </div>
    </div>

    <!-- Items -->
    <div>
      <div class="flex items-center justify-between mb-2">
        <label class="text-sm font-medium">Ítems</label>
        <button type="button" @click="addItem" class="btn-secondary !py-1 !px-3 text-xs">
          <Icon icon="mdi:plus" /> Agregar Ítem
        </button>
      </div>

      <div class="table-container">
        <table class="w-full">
          <thead>
            <tr>
              <th class="th-cell">Descripción</th>
              <th class="th-cell w-20">Cant.</th>
              <th class="th-cell w-28">P. Unitario</th>
              <th class="th-cell w-20">Desc. %</th>
              <th class="th-cell w-20">IVA %</th>
              <th class="th-cell w-28">Total</th>
              <th class="th-cell w-12"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx">
              <td class="td-cell">
                <input v-model="item.description" type="text" class="input-field !py-1 text-sm" required />
              </td>
              <td class="td-cell">
                <input v-model.number="item.quantity" type="number" min="1" class="input-field !py-1 text-sm text-right" />
              </td>
              <td class="td-cell">
                <input v-model.number="item.unitPrice" type="number" step="0.01" min="0" class="input-field !py-1 text-sm text-right" />
              </td>
              <td class="td-cell">
                <input v-model.number="item.discount" type="number" step="0.01" min="0" max="100" class="input-field !py-1 text-sm text-right" />
              </td>
              <td class="td-cell">
                <input v-model.number="item.taxRate" type="number" step="0.01" class="input-field !py-1 text-sm text-right" />
              </td>
              <td class="td-cell text-right text-sm font-medium">
                {{ formatCurrency(calcItemTotal(item)) }}
              </td>
              <td class="td-cell">
                <button type="button" @click="form.items.splice(idx, 1)" class="text-red-400 hover:text-red-600">
                  <Icon icon="mdi:close" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-3 text-right space-y-1 text-sm">
        <p>Subtotal: <strong>{{ formatCurrency(subtotal) }}</strong></p>
        <p>Impuestos: <strong>{{ formatCurrency(taxAmount) }}</strong></p>
        <p class="text-lg font-bold text-primary-600">Total: {{ formatCurrency(totalAmount) }}</p>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

defineProps<{ clients: any[]; providers: any[] }>()
defineEmits<{ submit: [data: any] }>()

const { formatCurrency } = useFormatters()

const form = reactive({
  type: 'VENTA',
  date: new Date().toISOString().split('T')[0],
  dueDate: '',
  clientId: '',
  providerId: '',
  notes: '',
  items: [{ description: '', quantity: 1, unitPrice: 0, discount: 0, taxRate: 13 }],
})

const addItem = () => form.items.push({ description: '', quantity: 1, unitPrice: 0, discount: 0, taxRate: 13 })

const calcItemTotal = (item: any) => {
  const sub = item.quantity * item.unitPrice * (1 - (item.discount || 0) / 100)
  return sub * (1 + (item.taxRate || 0) / 100)
}

const subtotal = computed(() => form.items.reduce((s, i) => s + i.quantity * i.unitPrice * (1 - (i.discount || 0) / 100), 0))
const taxAmount = computed(() => form.items.reduce((s, i) => {
  const sub = i.quantity * i.unitPrice * (1 - (i.discount || 0) / 100)
  return s + sub * ((i.taxRate || 0) / 100)
}, 0))
const totalAmount = computed(() => subtotal.value + taxAmount.value)
</script>
