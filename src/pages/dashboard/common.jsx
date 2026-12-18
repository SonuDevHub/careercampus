import { Link } from 'react-router-dom'

export function PageHead({ title, sub, action }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><h1 className="text-3xl font-bold">{title}</h1>{sub && <p className="mt-1.5 max-w-2xl text-ink-soft">{sub}</p>}</div>
      {action}
    </div>
  )
}

export function NeedTest() {
  return (
    <div className="panel mx-auto max-w-xl p-8 text-center">
      <h2 className="text-2xl font-bold">Take the test to see this</h2>
      <p className="mt-2 text-ink-soft">Rate your skills and answer 10 short questions. Your career matches, skill gap and roadmap are built from your answers.</p>
      <Link to="/test" className="btn-primary mt-6">Start the career test</Link>
    </div>
  )
}

export function Bar({ value, max = 100, tone = 'brand' }) {
  const color = { brand: 'bg-brand', route: 'bg-route', done: 'bg-done' }[tone]
  return <div className="h-2 w-full rounded-full bg-line"><div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></div>
}
