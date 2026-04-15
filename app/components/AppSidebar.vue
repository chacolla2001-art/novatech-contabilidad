<template>
  <aside
    :class="[
      'fixed top-0 left-0 z-40 h-screen transition-transform duration-300 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col',
      ui.sidebarOpen ? 'w-64 translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'
    ]"
  >
    <!-- Logo -->
    <div class="flex items-center gap-3 px-4 py-5 border-b border-gray-200 dark:border-gray-800">
      <div class="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon icon="mdi:calculator-variant" class="text-white text-xl" />
      </div>
      <div v-if="ui.sidebarOpen" class="overflow-hidden">
        <h1 class="text-lg font-bold text-primary-700 dark:text-primary-300 leading-tight">NovaTech</h1>
        <p class="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-widest">Contabilidad</p>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">
      <NuxtLink to="/dashboard" class="sidebar-link" active-class="sidebar-link-active">
        <Icon icon="mdi:view-dashboard" class="text-lg flex-shrink-0" />
        <span v-if="ui.sidebarOpen">Dashboard</span>
      </NuxtLink>

      <template v-for="group in navGroups" :key="group.label">
        <div v-if="ui.sidebarOpen" class="pt-4 pb-1 px-3">
          <p class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{{ group.label }}</p>
        </div>
        <div v-else class="pt-3 border-t border-gray-100 dark:border-gray-800 mt-2" />

        <NuxtLink
          v-for="item in group.items"
          :key="item.to"
          :to="item.to"
          class="sidebar-link"
          active-class="sidebar-link-active"
        >
          <Icon :icon="item.icon" class="text-lg flex-shrink-0" />
          <span v-if="ui.sidebarOpen">{{ item.label }}</span>
        </NuxtLink>
      </template>
    </nav>

    <!-- User area -->
    <div class="border-t border-gray-200 dark:border-gray-800 p-3">
      <div class="flex items-center gap-3 px-2 py-2">
        <div class="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center flex-shrink-0">
          <Icon icon="mdi:account" class="text-primary-600 dark:text-primary-300" />
        </div>
        <div v-if="ui.sidebarOpen" class="overflow-hidden flex-1 min-w-0">
          <p class="text-sm font-medium truncate">{{ auth.userName }}</p>
          <p class="text-xs text-gray-500 truncate">{{ auth.userRole }}</p>
        </div>
        <button v-if="ui.sidebarOpen" @click="auth.logout()" class="text-gray-400 hover:text-red-500 transition-colors">
          <Icon icon="mdi:logout" class="text-lg" />
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

const auth = useAuthStore()
const ui = useUiStore()

const navGroups = [
  {
    label: 'Contabilidad',
    items: [
      { to: '/contabilidad/cuentas', icon: 'mdi:file-tree', label: 'Plan de Cuentas' },
      { to: '/contabilidad/asientos', icon: 'mdi:book-open-page-variant', label: 'Asientos' },
      { to: '/contabilidad/libro-diario', icon: 'mdi:notebook', label: 'Libro Diario' },
      { to: '/contabilidad/libro-mayor', icon: 'mdi:book-account', label: 'Libro Mayor' },
    ],
  },
  {
    label: 'Facturación',
    items: [
      { to: '/facturacion/facturas', icon: 'mdi:receipt-text', label: 'Facturas' },
      { to: '/facturacion/clientes', icon: 'mdi:account-group', label: 'Clientes' },
      { to: '/facturacion/proveedores', icon: 'mdi:truck', label: 'Proveedores' },
    ],
  },
  {
    label: 'Tesorería',
    items: [
      { to: '/tesoreria/pagos', icon: 'mdi:cash-multiple', label: 'Pagos' },
      { to: '/tesoreria/bancos', icon: 'mdi:bank', label: 'Bancos' },
      { to: '/tesoreria/cheques', icon: 'mdi:checkbook', label: 'Cheques' },
      { to: '/tesoreria/talonarios', icon: 'mdi:book-open-variant', label: 'Talonarios' },
    ],
  },
  {
    label: 'Impuestos',
    items: [
      { to: '/impuestos/tipos', icon: 'mdi:percent', label: 'Tipos' },
      { to: '/impuestos/declaraciones', icon: 'mdi:file-document-check', label: 'Declaraciones' },
    ],
  },
  {
    label: 'Gestión',
    items: [
      { to: '/presupuestos', icon: 'mdi:chart-box', label: 'Presupuestos' },
      { to: '/activos-fijos', icon: 'mdi:office-building', label: 'Activos Fijos' },
    ],
  },
  {
    label: 'Reportes',
    items: [
      { to: '/reportes/balance-general', icon: 'mdi:scale-balance', label: 'Balance General' },
      { to: '/reportes/estado-resultados', icon: 'mdi:chart-line', label: 'Estado Resultados' },
      { to: '/reportes/balance-comprobacion', icon: 'mdi:check-decagram', label: 'Balance Comprobación' },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { to: '/configuracion', icon: 'mdi:cog', label: 'Configuración' },
    ],
  },
]
</script>
