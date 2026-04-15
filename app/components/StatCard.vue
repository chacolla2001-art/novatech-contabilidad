<template>
  <div class="card p-5 flex items-center gap-4">
    <div :class="['w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', colorClasses]">
      <Icon :icon="icon" class="text-2xl" />
    </div>
    <div class="flex-1 min-w-0">
      <p class="text-sm text-gray-500 dark:text-gray-400 truncate">{{ label }}</p>
      <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ displayValue }}</p>
    </div>
    <div v-if="change !== undefined" :class="['text-sm font-medium', change >= 0 ? 'text-green-600' : 'text-red-600']">
      <div class="flex items-center gap-1">
        <Icon :icon="change >= 0 ? 'mdi:trending-up' : 'mdi:trending-down'" />
        {{ Math.abs(change).toFixed(1) }}%
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

const props = withDefaults(defineProps<{
  icon: string
  label: string
  value: string | number
  change?: number
  color?: 'purple' | 'blue' | 'green' | 'red' | 'orange' | 'cyan'
}>(), {
  color: 'purple',
})

const displayValue = computed(() => props.value)

const colorMap: Record<string, string> = {
  purple: 'bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300',
  blue: 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300',
  green: 'bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-300',
  red: 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-300',
  orange: 'bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-300',
  cyan: 'bg-cyan-100 dark:bg-cyan-900/50 text-cyan-600 dark:text-cyan-300',
}

const colorClasses = computed(() => colorMap[props.color] || colorMap.purple)
</script>
