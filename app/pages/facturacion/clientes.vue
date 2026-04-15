<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post, put } = useApi()
const { formatCurrency } = useFormatters()

const loading = ref(true)
const clients = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const search = ref('')
const showForm = ref(false)
const editing = ref<any>(null)

const form = reactive({ code: '', name: '', nit: '', address: '', phone: '', email: '', contactPerson: '', creditLimit: 0 })

const columns = [
  { key: 'code', label: 'Código' },
  { key: 'name', label: 'Nombre' },
  { key: 'nit', label: 'NIT' },
  { key: 'phone', label: 'Teléfono' },
  { key: 'email', label: 'Email' },
  { key: 'balance', label: 'Saldo' },
  { key: 'creditLimit', label: 'Lím. Crédito' },
]

const loadClients = async () => {
  loading.value = true
  try {
    const res = await get('/api/clientes', { page: page.value, search: search.value })
    clients.value = res.data
    total.value = res.total
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const openCreate = () => {
  editing.value = null
  Object.assign(form, { code: '', name: '', nit: '', address: '', phone: '', email: '', contactPerson: '', creditLimit: 0 })
  showForm.value = true
}

const openEdit = (client: any) => {
  editing.value = client
  Object.assign(form, { code: client.code, name: client.name, nit: client.nit || '', address: client.address || '', phone: client.phone || '', email: client.email || '', contactPerson: client.contactPerson || '', creditLimit: client.creditLimit })
  showForm.value = true
}

const save = async () => {
  try {
    if (editing.value) await put(`/api/clientes/${editing.value.id}`, form)
    else await post('/api/clientes', form)
    showForm.value = false
    await loadClients()
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(loadClients)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="page-title">Clientes</h1>
        <p class="text-sm text-gray-500 mt-1">Gestión del directorio de clientes</p>
      </div>
      <button @click="openCreate" class="btn-primary"><Icon icon="mdi:plus" /> Nuevo Cliente</button>
    </div>

    <div class="card p-4 mb-4">
      <div class="relative">
        <Icon icon="mdi:magnify" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input v-model="search" @input="loadClients" type="text" class="input-field pl-10" placeholder="Buscar clientes..." />
      </div>
    </div>

    <DataTable :columns="columns" :rows="clients" :loading="loading" :total="total" :page="page" @page="p => { page = p; loadClients() }">
      <template #cell-balance="{ value }">{{ formatCurrency(value) }}</template>
      <template #cell-creditLimit="{ value }">{{ formatCurrency(value) }}</template>
      <template #row-actions="{ row }">
        <button @click="openEdit(row)" class="text-primary-600 hover:text-primary-700"><Icon icon="mdi:pencil" /></button>
      </template>
    </DataTable>

    <FormModal :show="showForm" :title="editing ? 'Editar Cliente' : 'Nuevo Cliente'" @close="showForm = false">
      <form @submit.prevent="save" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Código</label>
            <input v-model="form.code" type="text" class="input-field" required :disabled="!!editing" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Nombre</label>
            <input v-model="form.name" type="text" class="input-field" required />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">NIT</label>
            <input v-model="form.nit" type="text" class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Teléfono</label>
            <input v-model="form.phone" type="text" class="input-field" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Email</label>
          <input v-model="form.email" type="email" class="input-field" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Dirección</label>
          <input v-model="form.address" type="text" class="input-field" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Contacto</label>
            <input v-model="form.contactPerson" type="text" class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Límite de Crédito (Bs)</label>
            <input v-model.number="form.creditLimit" type="number" step="0.01" class="input-field" />
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-4">
          <button type="button" @click="showForm = false" class="btn-secondary">Cancelar</button>
          <button type="submit" class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
        </div>
      </form>
    </FormModal>
  </div>
</template>
