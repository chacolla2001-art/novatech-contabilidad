<template>
  <span :class="['inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold', statusClass]">
    <span class="w-1.5 h-1.5 rounded-full" :class="dotClass"></span>
    {{ label || status }}
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{
  status: string
  label?: string
}>()

const statusColors: Record<string, { bg: string; dot: string }> = {
  BORRADOR: { bg: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', dot: 'bg-gray-400' },
  APROBADO: { bg: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
  ANULADO: { bg: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300', dot: 'bg-red-500' },
  EMITIDA: { bg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300', dot: 'bg-blue-500' },
  PAGADA: { bg: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
  VENCIDA: { bg: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300', dot: 'bg-orange-500' },
  PENDIENTE: { bg: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300', dot: 'bg-yellow-500' },
  COMPLETADO: { bg: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
  PRESENTADA: { bg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300', dot: 'bg-blue-500' },
  EJECUTANDO: { bg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300', dot: 'bg-purple-500' },
  CERRADO: { bg: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', dot: 'bg-gray-500' },
  ACTIVO: { bg: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
  DEPRECIADO: { bg: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300', dot: 'bg-orange-500' },
  DADO_DE_BAJA: { bg: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300', dot: 'bg-red-500' },
  EMITIDO: { bg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300', dot: 'bg-blue-500' },
  COBRADO: { bg: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
  DEVUELTO: { bg: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300', dot: 'bg-red-500' },
  CONCILIADO: { bg: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
}

const fallback = { bg: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', dot: 'bg-gray-400' }
const colors = computed(() => statusColors[props.status] || fallback)
const statusClass = computed(() => colors.value.bg)
const dotClass = computed(() => colors.value.dot)
</script>
