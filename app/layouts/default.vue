<template>
  <div class="min-h-screen">
    <AppSidebar />
    <div :class="['transition-all duration-300', ui.sidebarOpen ? 'lg:ml-64' : 'lg:ml-20']">
      <AppHeader />
      <main class="p-4 lg:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore()
const ui = useUiStore()

onMounted(() => {
  auth.init()
  ui.init()
  if (!auth.isLoggedIn) navigateTo('/login')
})
</script>
