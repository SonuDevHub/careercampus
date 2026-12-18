import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import Spinner from '../components/Spinner.jsx'
import DemoBanner from '../components/DemoBanner.jsx'
import { useStudent } from '../context/StudentContext.jsx'
import { SKILLS, LEVELS, QUESTIONS, INTERESTS, AGREE } from '../data/skills.js'

function LevelPicker({ name, value, onChange, labels }) {
  return (
    <div className="levels" role="radiogroup" aria-label={name}>
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <span key={n}>
          <input type="radio" id={`${name}-${n}`} name={name} checked={value === n} onChange={() => onChange(n)} />
          <label htmlFor={`${name}-${n}`} title={labels[n]}><span aria-hidden="true">{n}</span><span className="sr-only">{n}: {labels[n]}</span></label>
        </span>
      ))}
    </div>
  )
}

export default function Test() {
  const { loading, profile, saveTest } = useStudent()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [skills, setSkills] = useState(null)
  const [answers, setAnswers] = useState({})
  const [missing, setMissing] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const top = useRef(null)

  const s = skills ?? (profile.skills ? { ...profile.skills } : {})
  const groups = useMemo(() => [...new Set(SKILLS.map((x) => x.group))], [])
  if (loading) return <Spinner full />

  const doneCount = step === 0 ? SKILLS.filter((x) => s[x.name] !== undefined).length : QUESTIONS.filter((q) => answers[q.id] !== undefined).length
  const totalCount = step === 0 ? SKILLS.length : QUESTIONS.length
  const pct = Math.round(((step * SKILLS.length + doneCount) / (SKILLS.length + QUESTIONS.length)) * 100)

  function focusFirst(ids) {
    setMissing(ids)
    document.getElementById(`row-${ids[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  function next() {
    const miss = SKILLS.filter((x) => s[x.name] === undefined).map((x) => x.name)
    if (miss.length) return focusFirst(miss)
    setMissing([]); setSkills(s); setStep(1)
    top.current?.scrollIntoView()
  }

  async function finish() {
    const miss = QUESTIONS.filter((q) => answers[q.id] === undefined).map((q) => q.id)
    if (miss.length) return focusFirst(miss)
    const interests = Object.fromEntries(INTERESTS.map((i) => {
      const v = QUESTIONS.filter((q) => q.interest === i).map((q) => answers[q.id])
      return [i, Math.round(v.reduce((a, b) => a + b, 0) / v.length)]
    }))
    setSaving(true); setError('')
    try { await saveTest(s, interests); nav('/dashboard/careers') }
    catch { setError('Your answers could not be saved. Check your internet connection and press See my career matches again.'); setSaving(false) }
  }

  return (
    <div className="min-h-screen bg-paper" ref={top}>
      <DemoBanner />
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="wrap flex h-16 items-center justify-between">
          <Logo to="/dashboard" />
          <Link to="/dashboard" className="btn-quiet">Save later</Link>
        </div>
        <div className="h-1 bg-line"><div className="h-1 bg-brand transition-all" style={{ width: `${pct}%` }} /></div>
      </header>

      <main className="wrap max-w-3xl py-10">
        <p className="text-sm font-semibold text-brand">Part {step + 1} of 2</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{step === 0 ? 'Rate your skills' : 'What kind of work do you enjoy?'}</h1>
        <p className="mt-2 text-ink-soft">{step === 0 ? 'Choose 0 for a skill you have never used. Be honest: the roadmap starts from what you pick here.' : 'Pick how true each sentence is for you. There are no right answers.'}</p>

        {step === 0 && (
          <details className="panel mt-6 p-4" open>
            <summary className="cursor-pointer font-semibold">What the levels mean</summary>
            <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {LEVELS.map((l, i) => <li key={i} className="flex gap-3"><span className="w-4 font-bold text-brand">{i}</span><span className="text-ink-soft">{l}</span></li>)}
            </ol>
          </details>
        )}

        {step === 0 ? groups.map((g) => (
          <section key={g} className="mt-8">
            <h2 className="mb-3 text-lg font-bold">{g}</h2>
            <div className="panel divide-y divide-line">
              {SKILLS.filter((x) => x.group === g).map((x) => (
                <div key={x.name} id={`row-${x.name}`} className={`grid scroll-mt-28 items-center gap-3 p-4 sm:grid-cols-[1fr_20rem] ${missing.includes(x.name) ? 'bg-red-50' : ''}`}>
                  <div>
                    <p className="font-semibold">{x.name}</p>
                    <p className="text-sm text-ink-soft">{s[x.name] !== undefined ? LEVELS[s[x.name]] : missing.includes(x.name) ? 'Choose a level for this skill' : 'Not answered yet'}</p>
                  </div>
                  <LevelPicker name={x.name} value={s[x.name]} labels={LEVELS} onChange={(n) => { setSkills({ ...s, [x.name]: n }); setMissing((m) => m.filter((k) => k !== x.name)) }} />
                </div>
              ))}
            </div>
          </section>
        )) : (
          <div className="panel mt-8 divide-y divide-line">
            {QUESTIONS.map((q, i) => (
              <div key={q.id} id={`row-${q.id}`} className={`scroll-mt-28 p-4 sm:p-5 ${missing.includes(q.id) ? 'bg-red-50' : ''}`}>
                <p className="font-semibold"><span className="mr-2 text-ink-soft">{i + 1}.</span>{q.text}</p>
                <div className="mt-3"><LevelPicker name={q.id} value={answers[q.id]} labels={AGREE} onChange={(n) => { setAnswers({ ...answers, [q.id]: n }); setMissing((m) => m.filter((k) => k !== q.id)) }} /></div>
                <div className="mt-1.5 flex justify-between text-xs text-ink-soft"><span>Not me</span><span>{answers[q.id] !== undefined ? AGREE[answers[q.id]] : missing.includes(q.id) ? 'Answer this question' : ''}</span><span>Very much me</span></div>
              </div>
            ))}
          </div>
        )}

        {missing.length > 0 && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{missing.length} {missing.length === 1 ? 'answer is' : 'answers are'} missing. They are marked in red above.</p>}
        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="sticky bottom-0 -mx-5 mt-8 flex items-center justify-between gap-3 border-t border-line bg-paper/95 px-5 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-white sm:px-5">
          <span className="text-sm text-ink-soft">{doneCount} of {totalCount} answered</span>
          <div className="flex gap-2">
            {step === 1 && <button className="btn-ghost" onClick={() => { setStep(0); setMissing([]) }}>Back</button>}
            {step === 0
              ? <button className="btn-primary" onClick={next}>Next: interests</button>
              : <button className="btn-primary" onClick={finish} disabled={saving}>{saving ? 'Saving' : 'See my career matches'}</button>}
          </div>
        </div>
      </main>
    </div>
  )
}
