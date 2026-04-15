<template>
  <form @submit.prevent="$emit('submit', form)" class="space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium mb-1">Fecha</label>
        <input v-model="form.date" type="date" class="input-field" required />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Tipo</label>
        <select v-model="form.type" class="input-field">
          <option value="DIARIO">Diario</option>
          <option value="INGRESO">Ingreso</option>
          <option value="EGRESO">Egreso</option>
          <option value="AJUSTE">Ajuste</option>
          <option value="CIERRE">Cierre</option>
        </select>
      </div>
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Descripción</label>
      <input v-model="form.description" type="text" class="input-field" required placeholder="Concepto del asiento" />
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Referencia</label>
      <input v-model="form.reference" type="text" class="input-field" placeholder="Nro. documento, factura, etc." />
    </div>

    <!-- Lines -->
    <div>
      <div class="flex items-center justify-between mb-2">
        <label class="text-sm font-medium">Líneas del Asiento</label>
        <button type="button" @click="addLine" class="btn-secondary !py-1 !px-3 text-xs">
          <Icon icon="mdi:plus" /> Agregar Línea
        </button>
      </div>

      <div class="table-container">
        <table class="w-full">
          <thead>
            <tr>
              <th class="th-cell">Cuenta</th>
              <th class="th-cell">Descripción</th>
              <th class="th-cell w-36">Debe</th>
              <th class="th-cell w-36">Haber</th>
              <th class="th-cell w-12"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(line, idx) in form.lines" :key="idx">
              <td class="td-cell">
                <select v-model="line.accountId" class="input-field !py-1 text-sm" required>
                  <option value="">Seleccionar...</option>
                  <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                    {{ acc.code }} - {{ acc.name }}
                  </option>
                </select>
              </td>
              <td class="td-cell">
                <input v-model="line.description" type="text" class="input-field !py-1 text-sm" placeholder="Detalle" />
              </td>
              <td class="td-cell">
                <input
                  v-model.number="line.debit"
                  type="number"
                  step="0.01"
                  min="0"
                  class="input-field !py-1 text-sm text-right"
                  @focus="line.credit = 0"
                />
              </td>
              <td class="td-cell">
                <input
                  v-model.number="line.credit"
                  type="number"
                  step="0.01"
                  min="0"
                  class="input-field !py-1 text-sm text-right"
                  @focus="line.debit = 0"
                />
              </td>
              <td class="td-cell">
                <button type="button" @click="removeLine(idx)" class="text-red-400 hover:text-red-600" :disabled="form.lines.length <= 2">
                  <Icon icon="mdi:close" />
                </button>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="font-semibold">
              <td colspan="2" class="td-cell text-right">Totales:</td>
              <td class="td-cell text-right">{{ formatCurrency(totalDebit) }}</td>
              <td class="td-cell text-right">{{ formatCurrency(totalCredit) }}</td>
              <td class="td-cell"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <p v-if="!isBalanced" class="text-red-500 text-sm mt-2 flex items-center gap-1">
        <Icon icon="mdi:alert-circle" /> Los débitos y créditos no cuadran (diferencia: {{ formatCurrency(Math.abs(totalDebit - totalCredit)) }})
      </p>
    </div>
  </form>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

const props = defineProps<{ accounts: any[]; initial?: any }>()
defineEmits<{ submit: [data: any] }>()

const { formatCurrency } = useFormatters()

const form = reactive({
  date: props.initial?.date?.split('T')[0] || new Date().toISOString().split('T')[0],
  type: props.initial?.type || 'DIARIO',
  description: props.initial?.description || '',
  reference: props.initial?.reference || '',
  lines: props.initial?.lines?.map((l: any) => ({ ...l })) || [
    { accountId: '', description: '', debit: 0, credit: 0 },
    { accountId: '', description: '', debit: 0, credit: 0 },
  ],
})

const addLine = () => form.lines.push({ accountId: '', description: '', debit: 0, credit: 0 })
const removeLine = (idx: number) => { if (form.lines.length > 2) form.lines.splice(idx, 1) }

const totalDebit = computed(() => form.lines.reduce((s: number, l: any) => s + (Number(l.debit) || 0), 0))
const totalCredit = computed(() => form.lines.reduce((s: number, l: any) => s + (Number(l.credit) || 0), 0))
const isBalanced = computed(() => Math.abs(totalDebit.value - totalCredit.value) < 0.01)
</script>
