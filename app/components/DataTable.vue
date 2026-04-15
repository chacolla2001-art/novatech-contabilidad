<template>
  <div class="card overflow-hidden">
    <div v-if="title || $slots.actions" class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
      <h3 v-if="title" class="section-title">{{ title }}</h3>
      <slot name="actions" />
    </div>

    <div class="table-container border-0">
      <table class="w-full">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              class="th-cell cursor-pointer select-none"
              @click="col.sortable !== false && toggleSort(col.key)"
            >
              <div class="flex items-center gap-1">
                {{ col.label }}
                <Icon
                  v-if="sortKey === col.key"
                  :icon="sortOrder === 'asc' ? 'mdi:arrow-up' : 'mdi:arrow-down'"
                  class="text-xs"
                />
              </div>
            </th>
            <th v-if="$slots.row-actions" class="th-cell w-24">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading" class="text-center">
            <td :colspan="columns.length + ($slots['row-actions'] ? 1 : 0)" class="td-cell py-8 text-gray-500">
              <Icon icon="mdi:loading" class="animate-spin text-2xl mx-auto" />
            </td>
          </tr>
          <tr v-else-if="!rows.length" class="text-center">
            <td :colspan="columns.length + ($slots['row-actions'] ? 1 : 0)" class="td-cell py-8 text-gray-500">
              No hay datos disponibles
            </td>
          </tr>
          <tr
            v-for="(row, idx) in sortedRows"
            :key="idx"
            class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          >
            <td v-for="col in columns" :key="col.key" class="td-cell">
              <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                {{ row[col.key] ?? '-' }}
              </slot>
            </td>
            <td v-if="$slots['row-actions']" class="td-cell">
              <slot name="row-actions" :row="row" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-800">
      <p class="text-sm text-gray-500">{{ total }} registros</p>
      <div class="flex items-center gap-1">
        <button @click="$emit('page', page - 1)" :disabled="page <= 1" class="btn-ghost !py-1 !px-2 text-sm">
          <Icon icon="mdi:chevron-left" />
        </button>
        <span class="text-sm px-2">{{ page }} / {{ totalPages }}</span>
        <button @click="$emit('page', page + 1)" :disabled="page >= totalPages" class="btn-ghost !py-1 !px-2 text-sm">
          <Icon icon="mdi:chevron-right" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

interface Column {
  key: string
  label: string
  sortable?: boolean
}

const props = withDefaults(defineProps<{
  columns: Column[]
  rows: any[]
  title?: string
  loading?: boolean
  total?: number
  page?: number
  limit?: number
}>(), {
  loading: false,
  total: 0,
  page: 1,
  limit: 20,
})

defineEmits<{ page: [n: number] }>()

const sortKey = ref('')
const sortOrder = ref<'asc' | 'desc'>('asc')

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.limit)))

const toggleSort = (key: string) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
}

const sortedRows = computed(() => {
  if (!sortKey.value) return props.rows
  return [...props.rows].sort((a, b) => {
    const va = a[sortKey.value]
    const vb = b[sortKey.value]
    const cmp = va < vb ? -1 : va > vb ? 1 : 0
    return sortOrder.value === 'asc' ? cmp : -cmp
  })
})
</script>
