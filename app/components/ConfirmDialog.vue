<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-black/50" @click="$emit('cancel')" />
        <div class="relative bg-white dark:bg-gray-900 rounded-xl shadow-xl max-w-md w-full p-6 z-10">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center">
              <Icon icon="mdi:alert-circle" class="text-red-600 dark:text-red-400 text-xl" />
            </div>
            <h3 class="text-lg font-semibold">{{ title }}</h3>
          </div>
          <p class="text-gray-600 dark:text-gray-400 mb-6">{{ message }}</p>
          <div class="flex justify-end gap-3">
            <button @click="$emit('cancel')" class="btn-secondary">Cancelar</button>
            <button @click="$emit('confirm')" class="btn-danger">{{ confirmText }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

withDefaults(defineProps<{
  show: boolean
  title?: string
  message?: string
  confirmText?: string
}>(), {
  title: '¿Está seguro?',
  message: 'Esta acción no se puede deshacer.',
  confirmText: 'Confirmar',
})

defineEmits<{ confirm: []; cancel: [] }>()
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
