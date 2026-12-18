import {
  Chart, RadialLinearScale, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Filler, Tooltip, Legend,
} from 'chart.js'

Chart.register(RadialLinearScale, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend)
Chart.defaults.font.family = 'Figtree, system-ui, sans-serif'
Chart.defaults.font.size = 12
Chart.defaults.color = '#4a5672'
Chart.defaults.plugins.tooltip.backgroundColor = '#14213d'
Chart.defaults.plugins.tooltip.padding = 10
Chart.defaults.plugins.tooltip.cornerRadius = 8
Chart.defaults.plugins.legend.labels.usePointStyle = true
Chart.defaults.plugins.legend.labels.boxWidth = 8
Chart.defaults.maintainAspectRatio = false

export const C = { brand: '#2457E6', route: '#F2A12E', done: '#0F9A72', line: '#E1E6EF', grey: '#C3CAD8', ink: '#14213d' }
