import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
} from 'chart.js'
import { Bar, Radar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
)

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' },
  },
}

export function MetricsBarChart({ models }) {
  const labels = models.map((m) => m.algorithm.replace(/_/g, ' '))
  const data = {
    labels,
    datasets: [
      {
        label: 'Accuracy',
        data: models.map((m) => (m.metrics?.accuracy || 0) * 100),
        backgroundColor: 'rgba(37, 99, 235, 0.7)',
      },
      {
        label: 'F1 Score',
        data: models.map((m) => (m.metrics?.f1_score || 0) * 100),
        backgroundColor: 'rgba(13, 148, 136, 0.7)',
      },
    ],
  }
  return (
    <div className="h-72">
      <Bar data={data} options={chartOptions} />
    </div>
  )
}

export function MetricsRadarChart({ model }) {
  const m = model?.metrics || {}
  const data = {
    labels: ['Accuracy', 'Precision', 'Recall', 'F1', 'ROC-AUC'],
    datasets: [
      {
        label: model?.algorithm?.replace(/_/g, ' ') || 'Model',
        data: [
          (m.accuracy || 0) * 100,
          (m.precision || 0) * 100,
          (m.recall || 0) * 100,
          (m.f1_score || 0) * 100,
          (m.roc_auc || 0) * 100,
        ],
        backgroundColor: 'rgba(37, 99, 235, 0.2)',
        borderColor: 'rgb(37, 99, 235)',
        pointBackgroundColor: 'rgb(37, 99, 235)',
      },
    ],
  }
  return (
    <div className="h-72">
      <Radar data={data} options={chartOptions} />
    </div>
  )
}

export function RiskDoughnutChart({ distribution }) {
  const data = {
    labels: ['Low', 'Medium', 'High'],
    datasets: [
      {
        data: [
          distribution?.low || 0,
          distribution?.medium || 0,
          distribution?.high || 0,
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#e11d48'],
        borderWidth: 0,
      },
    ],
  }
  return (
    <div className="h-64">
      <Doughnut data={data} options={chartOptions} />
    </div>
  )
}
