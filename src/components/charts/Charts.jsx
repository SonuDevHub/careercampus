import { Radar, Bar, Doughnut, Line } from 'react-chartjs-2'
import { C } from './setup.js'

export function SkillRadar({ items, height = 300 }) {
  // items: [{ label, current, need }]
  const data = {
    labels: items.map((i) => i.label),
    datasets: [
      { label: 'Required level', data: items.map((i) => i.need), borderColor: C.route, backgroundColor: 'rgba(242,161,46,.14)', borderDash: [6, 4], borderWidth: 2, pointBackgroundColor: C.route, pointRadius: 4 },
      { label: 'Your level', data: items.map((i) => i.current), borderColor: C.brand, backgroundColor: 'rgba(36,87,230,.16)', borderWidth: 2, pointBackgroundColor: C.brand, pointRadius: 4 },
    ],
  }
  const options = {
    scales: { r: { min: 0, max: 5, ticks: { stepSize: 1, backdropColor: 'transparent', font: { size: 10 } }, grid: { color: C.line }, angleLines: { color: C.line }, pointLabels: { font: { size: 12, weight: '600' }, color: C.ink } } },
    plugins: { legend: { position: 'bottom' } },
  }
  return <div style={{ height }} role="img" aria-label="Radar chart of your level and the required level for each skill"><Radar data={data} options={options} /></div>
}

export function MatchBars({ careers, highlight, height = 260 }) {
  const data = {
    labels: careers.map((c) => c.name),
    datasets: [{ data: careers.map((c) => c.final), backgroundColor: careers.map((c) => (c.id === highlight ? C.brand : C.grey)), borderRadius: 6, barThickness: 18 }],
  }
  const options = {
    indexAxis: 'y',
    scales: { x: { min: 0, max: 100, grid: { color: C.line }, ticks: { callback: (v) => `${v}%` } }, y: { grid: { display: false }, ticks: { color: C.ink, font: { weight: '600' } } } },
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${c.raw}% match` } } },
  }
  return <div style={{ height }} role="img" aria-label="Bar chart of match percentage for each career"><Bar data={data} options={options} /></div>
}

export function ProgressDoughnut({ done, total, size = 180 }) {
  const left = Math.max(total - done, 0)
  const data = { labels: ['Completed', 'Left'], datasets: [{ data: total ? [done, left] : [0, 1], backgroundColor: [C.done, C.line], borderWidth: 0, cutout: '74%' }] }
  const options = { plugins: { legend: { display: false }, tooltip: { enabled: total > 0 } } }
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div className="relative mx-auto" style={{ height: size, width: size }} role="img" aria-label={`${done} of ${total} roadmap topics completed`}>
      <Doughnut data={data} options={options} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div><div className="font-display text-3xl font-bold">{pct}%</div><div className="text-xs text-ink-soft">{done} of {total} topics</div></div>
      </div>
    </div>
  )
}

export function HistoryLine({ points, height = 220 }) {
  // points: [{ createdAt, score }]
  const fmt = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  const data = {
    labels: points.map((p) => fmt(p.createdAt)),
    datasets: [{ label: 'Match', data: points.map((p) => p.score), borderColor: C.brand, backgroundColor: 'rgba(36,87,230,.10)', fill: true, tension: 0.3, pointRadius: 5, pointBackgroundColor: '#fff', pointBorderWidth: 2, borderWidth: 2 }],
  }
  const options = {
    scales: { y: { suggestedMin: 0, max: 100, grid: { color: C.line }, ticks: { callback: (v) => `${v}%` } }, x: { grid: { display: false } } },
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${c.raw}% match` } } },
  }
  return <div style={{ height }} role="img" aria-label="Line chart of your match percentage over time"><Line data={data} options={options} /></div>
}
