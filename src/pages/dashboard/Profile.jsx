import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useStudent } from '../../context/StudentContext.jsx'
import { SKILLS, LEVELS } from '../../data/skills.js'
import { scoreCareer } from '../../lib/match.js'
import { HistoryLine } from '../../components/charts/Charts.jsx'
import { PageHead, NeedTest } from './common.jsx'

export default function Profile() {
  const { user } = useAuth()
  const { profile, testDone, target, history, updateSkills, updateDetails } = useStudent()
  const [d, setD] = useState({ name: profile.name || user.name || '', course: profile.course || '' })
  const [skills, setSkills] = useState(profile.skills || {})
  const [msg, setMsg] = useState({ details: '', skills: '' })
  const [busy, setBusy] = useState('')

  const changed = testDone && SKILLS.some((s) => skills[s.name] !== profile.skills[s.name])
  const preview = target && testDone ? scoreCareer({ ...profile, skills }, target).final : null
  const line = history.filter((h) => h.career === target?.id)

  async function run(key, fn, ok) {
    setBusy(key); setMsg((m) => ({ ...m, [key]: '' }))
    try { await fn(); setMsg((m) => ({ ...m, [key]: ok })) }
    catch { setMsg((m) => ({ ...m, [key]: 'Not saved. Check your internet connection and try again.' })) }
    finally { setBusy('') }
  }

  return (
    <>
      <PageHead title="Profile" sub="Keep your details and skill levels up to date." action={<Link to="/test" className="btn-ghost">Take the test again</Link>} />
      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-6">
          <form className="panel space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); run('details', () => updateDetails({ name: d.name.trim(), course: d.course.trim() }), 'Details saved') }}>
            <h2 className="text-lg font-bold">Your details</h2>
            <div><label className="label" htmlFor="p-name">Full name</label><input id="p-name" className="field" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="p-course">Course</label><input id="p-course" className="field" placeholder="For example, MCA 3rd semester" value={d.course} onChange={(e) => setD({ ...d, course: e.target.value })} /></div>
            <div><span className="label">Email</span><p className="text-[15px] text-ink-soft">{user.email}</p></div>
            <button className="btn-primary w-full" disabled={busy === 'details'}>{busy === 'details' ? 'Saving' : 'Save details'}</button>
            {msg.details && <p role="status" className="text-sm text-ink-soft">{msg.details}</p>}
          </form>
          {target && (
            <section className="panel p-6">
              <h2 className="text-lg font-bold">Match history</h2>
              <p className="text-sm text-ink-soft">{target.name}</p>
              {line.length > 1 ? <div className="mt-4"><HistoryLine points={line} height={180} /></div> : <p className="mt-3 text-sm text-ink-soft">Save new skill levels to start the chart.</p>}
            </section>
          )}
        </div>

        <section className="panel p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Skill levels</h2>
              <p className="text-sm text-ink-soft">Raise a level when you have learned it. Your match and gaps are calculated again.</p>
            </div>
            {preview !== null && <div className="rounded-2xl bg-brand-tint px-4 py-2 text-right"><p className="text-xs text-ink-soft">{target.name}</p><p className="font-display text-2xl font-bold">{preview}%</p></div>}
          </div>
          {!testDone ? <div className="mt-6"><NeedTest /></div> : (
            <>
              <ul className="mt-5 divide-y divide-line">
                {SKILLS.map((s) => {
                  const v = skills[s.name] ?? 0
                  const isTarget = target && s.name in target.skills
                  return (
                    <li key={s.name} className="grid items-center gap-2 py-3 sm:grid-cols-[11rem_1fr_3rem]">
                      <label htmlFor={`sk-${s.name}`} className="font-semibold">{s.name}{isTarget && <span className="ml-2 rounded-md bg-route-tint px-1.5 py-0.5 text-xs font-medium">needs {target.skills[s.name]}</span>}</label>
                      <input id={`sk-${s.name}`} type="range" min="0" max="5" step="1" value={v} className="dial" style={{ '--fill': `${v * 20}%` }} aria-valuetext={`${v}: ${LEVELS[v]}`} onChange={(e) => setSkills({ ...skills, [s.name]: Number(e.target.value) })} />
                      <span className="text-right font-display font-bold">{v}</span>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button className="btn-primary" disabled={!changed || busy === 'skills'} onClick={() => run('skills', () => updateSkills(skills), 'Skill levels saved. Your match is updated.')}>{busy === 'skills' ? 'Saving' : 'Save skill levels'}</button>
                {changed && <button className="btn-quiet" onClick={() => setSkills(profile.skills)}>Undo changes</button>}
                {msg.skills && <p role="status" className="text-sm text-ink-soft">{msg.skills}</p>}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  )
}
