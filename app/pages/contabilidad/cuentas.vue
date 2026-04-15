<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post, put, del } = useApi()
const { formatCurrency } = useFormatters()

const loading = ref(true)
const accounts = ref<any[]>([])
const search = ref('')
const showForm = ref(false)
const editingAccount = ref<any>(null)
const categories = ref<any[]>([])
const showConfirm = ref(false)
const deletingId = ref('')

const form = reactive({
  code: '',
  name: '',
  description: '',
  categoryId: '',
  parentId: '',
  level: 1,
  nature: 'DEUDORA',
})

const loadAccounts = async () => {
  loading.value = true
  try {
    const res = await get('/api/cuentas', { limit: 500, search: search.value })
    accounts.value = res.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadCategories = async () => {
  try {
    // Categories are included in accounts, extract unique ones
    const res = await get('/api/cuentas', { limit: 500 })
    const catMap = new Map()
    res.data.forEach((a: any) => { if (a.category) catMap.set(a.category.id, a.category) })
    categories.value = Array.from(catMap.values())
  } catch (e) { console.error(e) }
}

const openCreate = () => {
  editingAccount.value = null
  Object.assign(form, { code: '', name: '', description: '', categoryId: '', parentId: '', level: 1, nature: 'DEUDORA' })
  showForm.value = true
}

const openEdit = (account: any) => {
  editingAccount.value = account
  Object.assign(form, {
    code: account.code,
    name: account.name,
    description: account.description || '',
    categoryId: account.categoryId,
    parentId: account.parentId || '',
    level: account.level,
    nature: account.nature,
  })
  showForm.value = true
}

const saveAccount = async () => {
  try {
    if (editingAccount.value) {
      await put(`/api/cuentas/${editingAccount.value.id}`, form)
    } else {
      await post('/api/cuentas', form)
    }
    showForm.value = false
    await loadAccounts()
  } catch (e: any) {
    alert(e?.data?.statusMessage || 'Error al guardar')
  }
}

const confirmDelete = (account: any) => {
  deletingId.value = account.id
  showConfirm.value = true
}

const deleteAccount = async () => {
  try {
    await del(`/api/cuentas/${deletingId.value}`)
    showConfirm.value = false
    await loadAccounts()
  } catch (e: any) {
    alert(e?.data?.statusMessage || 'Error al eliminar')
  }
}

onMounted(() => { loadAccounts(); loadCategories() })

const filteredAccounts = computed(() => {
  if (!search.value) return accounts.value
  const s = search.value.toLowerCase()
  return accounts.value.filter(a => a.code.toLowerCase().includes(s) || a.name.toLowerCase().includes(s))
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Plan de Cuentas</h1>
        <p class="text-sm text-gray-500 mt-1">Administración del catálogo contable</p>
      </div>
      <button @click="openCreate" class="btn-primary">
        <Icon icon="mdi:plus" /> Nueva Cuenta
      </button>
    </div>

    <div class="card mb-4">
      <div class="p-4">
        <div class="relative">
          <Icon icon="mdi:magnify" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input v-model="search" @input="loadAccounts" type="text" class="input-field pl-10" placeholder="Buscar por código o nombre..." />
        </div>
      </div>
    </div>

    <div class="card p-4">
      <div v-if="loading" class="text-center py-12">
        <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
      </div>
      <AccountTree v-else :accounts="filteredAccounts" @edit="openEdit" @delete="confirmDelete" @select="openEdit" />
    </div>

    <FormModal :show="showForm" :title="editingAccount ? 'Editar Cuenta' : 'Nueva Cuenta'" size="lg" @close="showForm = false">
      <form @submit.prevent="saveAccount" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Código</label>
            <input v-model="form.code" type="text" class="input-field" required placeholder="1.1.01" :disabled="!!editingAccount" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Nombre</label>
            <input v-model="form.name" type="text" class="input-field" required placeholder="Nombre de la cuenta" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Descripción</label>
          <input v-model="form.description" type="text" class="input-field" placeholder="Descripción opcional" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Categoría</label>
            <select v-model="form.categoryId" class="input-field" required>
              <option value="">Seleccionar...</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Naturaleza</label>
            <select v-model="form.nature" class="input-field" required>
              <option value="DEUDORA">Deudora</option>
              <option value="ACREEDORA">Acreedora</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Cuenta Padre</label>
            <select v-model="form.parentId" class="input-field">
              <option value="">Ninguna (raíz)</option>
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.code }} - {{ acc.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Nivel</label>
            <input v-model.number="form.level" type="number" min="1" max="6" class="input-field" />
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-4">
          <button type="button" @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button type="submit" class="btn-primary">
            <Icon icon="mdi:content-save" /> Guardar
          </button>
        </div>
      </form>
    </FormModal>

    <ConfirmDialog :show="showConfirm" title="Eliminar Cuenta" message="¿Está seguro de eliminar esta cuenta? Esta acción no se puede deshacer." @confirm="deleteAccount" @cancel="showConfirm = false" />
  </div>
</template>
