<template>
  <header class="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
    <div class="flex items-center justify-between h-16 px-4 lg:px-6">
      <div class="flex items-center gap-3">
        <button @click="ui.toggleSidebar()" class="btn-ghost !p-2 lg:hidden">
          <Icon icon="mdi:menu" class="text-xl" />
        </button>
        <button @click="ui.toggleSidebar()" class="btn-ghost !p-2 hidden lg:flex">
          <Icon :icon="ui.sidebarOpen ? 'mdi:menu-open' : 'mdi:menu'" class="text-xl" />
        </button>

        <div class="relative hidden sm:block">
          <Icon icon="mdi:magnify" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar..."
            class="input-field pl-9 w-64"
          />
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button @click="ui.toggleDarkMode()" class="btn-ghost !p-2">
          <Icon :icon="ui.darkMode ? 'mdi:weather-sunny' : 'mdi:weather-night'" class="text-xl" />
        </button>

        <button class="btn-ghost !p-2 relative">
          <Icon icon="mdi:bell-outline" class="text-xl" />
          <span v-if="unreadCount > 0" class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <div class="hidden sm:flex items-center gap-2 ml-2 pl-2 border-l border-gray-200 dark:border-gray-700">
          <div class="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
            <Icon icon="mdi:account" class="text-primary-600 dark:text-primary-300" />
          </div>
          <div class="text-sm">
            <p class="font-medium">{{ auth.userName }}</p>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

const auth = useAuthStore()
const ui = useUiStore()

const searchQuery = ref('')
const unreadCount = ref(0)
</script>
