<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card p-4">
      <h3 class="section-title mb-4">Ingresos vs Gastos Mensuales</h3>
      <Bar v-if="barReady" :data="barData" :options="barOptions" class="h-64" />
    </div>
    <div class="card p-4">
      <h3 class="section-title mb-4">Distribución por Categoría</h3>
      <Pie v-if="pieReady" :data="pieData" :options="pieOptions" class="h-64" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Bar, Pie } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend)

const props = defineProps<{
  ingresos?: number
  gastos?: number
}>()

const barReady = ref(true)
const pieReady = ref(true)

const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const currentMonth = new Date().getMonth()

const barData = {
  labels: months.slice(0, currentMonth + 1),
  datasets: [
    {
      label: 'Ingresos',
      backgroundColor: '#24426B',
      data: months.slice(0, currentMonth + 1).map((_, i) => i === currentMonth ? (props.ingresos || 0) : Math.random() * 50000 + 10000),
    },
    {
      label: 'Gastos',
      backgroundColor: '#e11d48',
      data: months.slice(0, currentMonth + 1).map((_, i) => i === currentMonth ? (props.gastos || 0) : Math.random() * 40000 + 8000),
    },
  ],
}

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'top' as const } },
  scales: { y: { beginAtZero: true } },
}

const pieData = {
  labels: ['Activos', 'Pasivos', 'Patrimonio', 'Ingresos', 'Gastos'],
  datasets: [{
    backgroundColor: ['#24426B', '#e11d48', '#0891b2', '#16a34a', '#ea580c'],
    data: [35, 25, 20, 12, 8],
  }],
}

const pieOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'right' as const } },
}
</script>
