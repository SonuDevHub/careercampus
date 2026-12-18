import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../../context/StudentContext.jsx'
import { reasonFor } from '../../lib/match.js'
import { MatchBars } from '../../components/charts/Charts.jsx'
import { PageHead, NeedTest, Bar } from './common.jsx'

export default function Careers() {
  const { profile, testDone, ranked, target, chooseCareer } = useStudent()
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  if (!testDone) return (<><PageHead title="Career matches" /><NeedTest /></>)

  async function choose(c) {
    setBusy(c.id); setMsg('')
    try { await chooseCareer(c.id); setMsg(`${c.name} is now your target career. Your skill gap and roadmap use it.`) }
    catch { setMsg('The career could not be saved. Check your internet connection and try again.') }
    finally { setBusy('') }
  }
  const ChooseBtn = ({ c, small }) => c.id === target?.id
    ? <span className={`inline-flex items-center gap-1.5 rounded-full bg-done-tint px-3 py-1.5 text-sm font-semibold text-done ${small ? '' : ''}`}>Your target</span>
    : <button className={small ? 'btn-quiet py-1.5' : 'btn-ghost'} disabled={!!busy} onClick={() => choose(c)}>{busy === c.id ? 'Saving' : 'Choose as target'}</button>

  return (
    <>
      <PageHead title="Your career matches" sub="Ranked by final match: half from your skills, half from your interests. You can choose any career as your target, even if it is not first." />
      {msg && <p role="status" className="mb-6 rounded-xl bg-done-tint px-4 py-3 text-sm text-ink">{msg} <Link className="font-semibold text-brand" to="/dashboard/skill-gap">See skill gap</Link></p>}

      <ol className="grid gap-5 lg:grid-cols-3">
        {ranked.slice(0, 3).map((c, i) => (
          <li key={c.id} className={`panel flex flex-col p-6 ${i === 0 ? 'border-brand ring-1 ring-brand' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-paper font-display font-bold text-ink-soft" aria-label={`Rank ${i + 1}`}>{i + 1}</span>
              <span className="font-display text-4xl font-bold">{c.final}%</span>
            </div>
            <h2 className="mt-4 text-xl font-bold">{c.name}</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div><div className="mb-1 flex justify-between"><span>Skill match</span><span className="font-semibold">{Math.round(c.skill)}%</span></div><Bar value={c.skill} /></div>
              <div><div className="mb-1 flex justify-between"><span>Interest match</span><span className="font-semibold">{Math.round(c.interest)}%</span></div><Bar value={c.interest} tone="route" /></div>
            </div>
            <p className="mt-4 text-[15px] text-ink-soft">{reasonFor(profile, c)}</p>
            <div className="mt-auto pt-5"><ChooseBtn c={c} /></div>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <section className="panel p-6">
          <h2 className="text-lg font-bold">All six careers</h2>
          <div className="mt-4"><MatchBars careers={ranked} highlight={target?.id} height={270} /></div>
        </section>
        <section className="panel overflow-x-auto p-6">
          <h2 className="text-lg font-bold">Compare and choose</h2>
          <table className="mt-4 w-full min-w-[30rem] text-sm">
            <thead><tr className="border-b border-line text-left text-ink-soft"><th className="py-2 font-semibold">Career</th><th className="font-semibold">Skills</th><th className="font-semibold">Interests</th><th className="font-semibold">Final</th><th><span className="sr-only">Action</span></th></tr></thead>
            <tbody>
              {ranked.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="py-3 font-semibold">{c.name}</td><td>{Math.round(c.skill)}%</td><td>{Math.round(c.interest)}%</td><td className="font-bold">{c.final}%</td>
                  <td className="text-right"><ChooseBtn c={c} small /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  )
}
