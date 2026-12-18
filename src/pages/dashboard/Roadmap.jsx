import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../../context/StudentContext.jsx'
import { gapTopics, topicsPerMonth } from '../../lib/roadmap.js'
import { careerById } from '../../lib/match.js'
import { ProgressDoughnut } from '../../components/charts/Charts.jsx'
import { PageHead, NeedTest } from './common.jsx'

const HOURS = [1, 1.5, 2, 3, 4]

export default function Roadmap() {
  const { profile, testDone, target, roadmap, progress, makeRoadmap, toggleTopic } = useStudent()
  const [hours, setHours] = useState(profile.hours || 2)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  if (!testDone || !target) return (<><PageHead title="Roadmap" /><NeedTest /></>)

  const todo = gapTopics(profile, target)
  const stale = roadmap.length > 0 && profile.roadmapCareer && profile.roadmapCareer !== target.id
  const months = todo.length ? Math.ceil(todo.length / topicsPerMonth(hours)) : 0

  async function make() {
    setBusy(true); setMsg('')
    try {
      const plan = await makeRoadmap(hours)
      if (plan.fallback) setMsg('The AI service did not reply, so a prepared roadmap with the same topics is shown. You can try again later.')
    } catch { setMsg('The roadmap could not be saved. Check your internet connection and try again.') }
    finally { setBusy(false) }
  }

  const form = (
    <div className="panel p-6">
      <h2 className="text-lg font-bold">{roadmap.length ? 'Make a new roadmap' : 'Plan your learning'}</h2>
      <p className="mt-1 text-sm text-ink-soft">{todo.length} topics cover your skill gaps for {target.name}.</p>
      <fieldset className="mt-5">
        <legend className="label">Hours you can study each day</legend>
        <div className="flex flex-wrap gap-2">
          {HOURS.map((h) => (
            <label key={h} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${hours === h ? 'border-brand bg-brand text-white' : 'border-line hover:border-brand'}`}>
              <input type="radio" name="hours" className="sr-only" checked={hours === h} onChange={() => setHours(h)} />{h} {h === 1 ? 'hour' : 'hours'}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-sm text-ink-soft">About {topicsPerMonth(hours)} topics a month, so roughly {months} {months === 1 ? 'month' : 'months'}.</p>
      <button className="btn-primary mt-5 w-full" onClick={make} disabled={busy || !todo.length}>{busy ? 'Making your roadmap' : roadmap.length ? 'Make a new roadmap' : 'Make my roadmap'}</button>
      {roadmap.length > 0 && <p className="mt-2 text-xs text-ink-soft">A new roadmap replaces the current one and clears its ticks.</p>}
    </div>
  )

  if (!todo.length && !roadmap.length) return (
    <><PageHead title="Roadmap" /><div className="panel p-8 text-center"><h2 className="text-xl font-bold">No gaps to plan for</h2><p className="mt-2 text-ink-soft">You meet every skill {target.name} needs. Choose another career to plan for, or build projects to stay sharp.</p><Link to="/dashboard/careers" className="btn-primary mt-5">Compare careers</Link></div></>
  )

  return (
    <>
      <PageHead title={`Roadmap for ${careerById(profile.roadmapCareer)?.name || target.name}`} sub="Topics for each month, basics first, with one practice project to use them. Tick a topic when you finish it." />
      {stale && <p className="mb-6 rounded-xl bg-route-tint px-4 py-3 text-sm">This roadmap was made for {careerById(profile.roadmapCareer)?.name}. Your target is now {target.name}. Make a new roadmap to plan for it.</p>}
      {msg && <p role="status" className="mb-6 rounded-xl bg-route-tint px-4 py-3 text-sm">{msg}</p>}

      {!roadmap.length ? <div className="max-w-lg">{form}</div> : (
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div>
            {profile.roadmapNote && <p className="panel mb-5 border-l-4 border-l-brand p-5 text-[15px]"><span className="font-semibold">Mentor note: </span>{profile.roadmapNote}</p>}
            <ol className="relative space-y-5 border-l-2 border-dashed border-route/60 pl-6 sm:pl-8">
              {roadmap.map((m) => {
                const done = m.topics.filter((t) => t.done).length
                const all = done === m.topics.length
                return (
                  <li key={m.month} className="relative">
                    <span className={`absolute -left-[37px] top-5 grid h-6 w-6 place-items-center rounded-full ring-4 ring-paper sm:-left-[45px] ${all ? 'bg-done' : 'bg-route'}`} aria-hidden="true" />
                    <article className="panel p-5 sm:p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-xl font-bold">Month {m.month}</h2>
                        <span className={`text-sm font-semibold ${all ? 'text-done' : 'text-ink-soft'}`}>{all ? 'Complete' : `${done} of ${m.topics.length} done`}</span>
                      </div>
                      <ul className="mt-4 space-y-1">
                        {m.topics.map((t, i) => {
                          const [skill, name] = t.name.includes(': ') ? t.name.split(': ') : ['', t.name]
                          return (
                            <li key={t.name}>
                              <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-paper">
                                <input type="checkbox" checked={t.done} onChange={() => toggleTopic(m.month, i)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#0F9A72]" />
                                <span><span className={t.done ? 'text-ink-soft line-through' : 'font-medium'}>{name}</span>{skill && <span className="ml-2 rounded-md bg-paper px-1.5 py-0.5 text-xs text-ink-soft">{skill}</span>}</span>
                              </label>
                            </li>
                          )
                        })}
                      </ul>
                      <p className="mt-4 rounded-xl bg-brand-tint px-4 py-3 text-sm"><span className="font-semibold">Practice project:</span> {m.project}</p>
                    </article>
                  </li>
                )
              })}
            </ol>
            <p className="mt-4 text-xs text-ink-soft">{profile.roadmapSource === 'ai' ? 'Arranged by the Groq AI service from your skill gaps.' : 'Prepared roadmap built from your skill gaps.'} Planned for {profile.hours} {profile.hours === 1 ? 'hour' : 'hours'} a day.</p>
          </div>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="panel p-6 text-center">
              <h2 className="text-lg font-bold">Progress</h2>
              <div className="mt-4"><ProgressDoughnut done={progress.done} total={progress.total} /></div>
              <p className="mt-4 text-sm text-ink-soft">Finished a skill? <Link to="/dashboard/profile" className="font-semibold text-brand">Raise its level</Link> to update your match.</p>
            </div>
            {form}
          </aside>
        </div>
      )}
    </>
  )
}
