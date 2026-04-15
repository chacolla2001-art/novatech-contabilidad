<script setup lang="ts">
import { Icon } from '@iconify/vue'

const { get, post, put } = useApi()

const loading = ref(true)
const company = reactive({ name: '', nit: '', address: '', phone: '', email: '', currency: 'BOB', logo: '' })
const fiscalYears = ref<any[]>([])
const showFYForm = ref(false)
const fyForm = reactive({ year: new Date().getFullYear(), startDate: '', endDate: '', isCurrent: false })
const saving = ref(false)

const loadConfig = async () => {
  loading.value = true
  try {
    const [config, fy] = await Promise.all([get('/api/configuracion'), get('/api/configuracion/anos-fiscales')])
    if (config) Object.assign(company, config)
    fiscalYears.value = fy || []
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const saveCompany = async () => {
  saving.value = true
  try {
    await put('/api/configuracion', company)
    alert('Configuración guardada')
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
  finally { saving.value = false }
}

const saveFiscalYear = async () => {
  try {
    await post('/api/configuracion/anos-fiscales', fyForm)
    showFYForm.value = false
    const fy = await get('/api/configuracion/anos-fiscales')
    fiscalYears.value = fy || []
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

const closeFiscalYear = async (id: string) => {
  if (!confirm('¿Cerrar este año fiscal? Esta acción no se puede deshacer.')) return
  try {
    await put(`/api/configuracion/anos-fiscales/${id}`, { status: 'CERRADO' })
    const fy = await get('/api/configuracion/anos-fiscales')
    fiscalYears.value = fy || []
  } catch (e: any) { alert(e?.data?.statusMessage || 'Error') }
}

onMounted(loadConfig)
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title">Configuración</h1>
      <p class="text-sm text-gray-500 mt-1">Datos de la empresa, años fiscales y períodos contables</p>
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
    </div>

    <div v-else class="space-y-6">
      <!-- EMPRESA -->
      <div class="card p-6">
        <h2 class="section-title flex items-center gap-2 mb-4"><Icon icon="mdi:office-building" /> Datos de la Empresa</h2>
        <form @submit.prevent="saveCompany" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Razón Social</label>
              <input v-model="company.name" type="text" class="input-field" required />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">NIT</label>
              <input v-model="company.nit" type="text" class="input-field" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Dirección</label>
            <input v-model="company.address" type="text" class="input-field" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Teléfono</label>
              <input v-model="company.phone" type="text" class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Email</label>
              <input v-model="company.email" type="email" class="input-field" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Moneda</label>
            <select v-model="company.currency" class="input-field w-40">
              <option value="BOB">BOB — Bolivianos</option>
              <option value="USD">USD — Dólares</option>
            </select>
          </div>
          <div class="flex justify-end">
            <button type="submit" :disabled="saving" class="btn-primary">
              <Icon :icon="saving ? 'mdi:loading' : 'mdi:content-save'" :class="{ 'animate-spin': saving }" /> Guardar
            </button>
          </div>
        </form>
      </div>

      <!-- AÑOS FISCALES -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="section-title flex items-center gap-2"><Icon icon="mdi:calendar" /> Años Fiscales</h2>
          <button @click="showFYForm = true" class="btn-primary !py-1.5 text-sm"><Icon icon="mdi:plus" /> Nuevo</button>
        </div>

        <div class="space-y-3">
          <div v-for="fy in fiscalYears" :key="fy.id" class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center">
                <span class="font-bold text-primary-600">{{ fy.year }}</span>
              </div>
              <div>
                <p class="font-semibold">Gestión {{ fy.year }}</p>
                <p class="text-xs text-gray-500">{{ fy.startDate?.split('T')[0] }} — {{ fy.endDate?.split('T')[0] }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <StatusBadge :status="fy.status || (fy.isCurrent ? 'ACTIVO' : 'CERRADO')" />
              <button v-if="fy.status !== 'CERRADO' && !fy.isClosed" @click="closeFiscalYear(fy.id)" class="text-red-500 hover:text-red-600" title="Cerrar año">
                <Icon icon="mdi:lock" />
              </button>
            </div>
          </div>
          <div v-if="!fiscalYears.length" class="text-center text-gray-500 py-8">
            <Icon icon="mdi:calendar-blank" class="text-4xl mx-auto mb-2 text-gray-300" />
            <p>No hay años fiscales configurados</p>
          </div>
        </div>

        <!-- FY Form Modal -->
        <FormModal :show="showFYForm" title="Nuevo Año Fiscal" @close="showFYForm = false">
          <form @submit.prevent="saveFiscalYear" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Año</label>
              <input v-model.number="fyForm.year" type="number" min="2000" max="2100" class="input-field" required />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-1">Fecha Inicio</label>
                <input v-model="fyForm.startDate" type="date" class="input-field" required />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Fecha Fin</label>
                <input v-model="fyForm.endDate" type="date" class="input-field" required />
              </div>
            </div>
            <div class="flex items-center gap-2">
              <input v-model="fyForm.isCurrent" type="checkbox" id="isCurrent" class="rounded border-gray-300" />
              <label for="isCurrent" class="text-sm">Año fiscal vigente</label>
            </div>
            <div class="flex justify-end gap-3 pt-4">
              <button type="button" @click="showFYForm = false" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary"><Icon icon="mdi:content-save" /> Guardar</button>
            </div>
          </form>
        </FormModal>
      </div>
    </div>
  </div>
</template>
