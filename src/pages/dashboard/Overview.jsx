import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useStudent } from '../../context/StudentContext.jsx'
import { gaps, skillPoints } from '../../lib/match.js'
import { SkillRadar, ProgressDoughnut, HistoryLine } from '../../components/charts/Charts.jsx'
import { PageHead, NeedTest } from './common.jsx'

export default function Overview() {
  const { user } = useAuth()
  const { profile, testDone, target, targetScore, progress, roadmap, history } = useStudent()
  const first = (profile.name || user.name || '').split(' ')[0]

  if (!testDone || !target) return (<><PageHead title={first ? `Welcome, ${first}` : 'Welcome'} sub="Start with the career test. It takes about 10 minutes." /><NeedTest /></>)

  const g = gaps(profile, target)
  const open = g.filter((x) => x.gap > 0)
  const pts = skillPoints(profile, target)
  const line = history.filter((h) => h.career === target.id)
  const nextTopics = roadmap.flatMap((m) => m.topics.map((t) => ({ ...t, month: m.month }))).filter((t) => !t.done).slice(0, 4)
  const radar = g.map((x) => ({ label: x.skill, current: x.current, need: x.need }))
    .concat(Object.entries(target.interests).map(([k, n]) => ({ label: `${k} interest`, current: profile.interests[k] || 0, need: n })))

  return (
    <>
      <PageHead title={first ? `Welcome back, ${first}` : 'Welcome back'} sub="Here is where you stand for the career you chose." />

      <section className="panel grid gap-6 overflow-hidden p-6 sm:p-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="text-sm font-semibold text-ink-soft">Your target career</p>
          <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{target.name}</h2>
          <p className="mt-2 max-w-xl text-ink-soft">{target.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/dashboard/skill-gap" className="btn-primary">See your skill gap</Link>
            <Link to="/dashboard/careers" className="btn-ghost">Compare careers</Link>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-3 self-center text-center md:w-[22rem]">
          <div className="rounded-2xl bg-brand p-4 text-white"><dt className="text-xs text-white/80">Final match</dt><dd className="mt-1 font-display text-3xl font-bold">{targetScore.final}%</dd></div>
          <div className="rounded-2xl bg-brand-tint p-4"><dt className="text-xs text-ink-soft">Skills</dt><dd className="mt-1 font-display text-2xl font-bold">{Math.round(targetScore.skill)}%</dd></div>
          <div className="rounded-2xl bg-route-tint p-4"><dt className="text-xs text-ink-soft">Interests</dt><dd className="mt-1 font-display text-2xl font-bold">{Math.round(targetScore.interest)}%</dd></div>
        </dl>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="panel p-6">
          <div className="flex items-baseline justify-between gap-3"><h2 className="text-lg font-bold">Skills against the requirement</h2><span className="text-sm text-ink-soft">{pts.met} of {pts.total} skill points</span></div>
          <SkillRadar items={radar} height={300} />
        </section>
        <section className="panel flex flex-col p-6">
          <h2 className="text-lg font-bold">Roadmap progress</h2>
          {roadmap.length ? (
            <>
              <div className="my-5"><ProgressDoughnut done={progress.done} total={progress.total} /></div>
              <p className="text-sm font-semibold">Up next</p>
              <ul className="mt-2 space-y-2 text-sm">{nextTopics.length ? nextTopics.map((t) => <li key={t.name} className="flex gap-2"><span className="text-ink-soft">Month {t.month}</span><span>{t.name.split(': ')[1] || t.name}</span></li>) : <li className="text-done">Every topic is complete.</li>}</ul>
              <Link to="/dashboard/roadmap" className="mt-auto pt-4 text-sm font-semibold text-brand">Open roadmap</Link>
            </>
          ) : (
            <div className="my-auto py-6 text-center">
              <p className="text-ink-soft">{open.length ? `You have ${open.length} ${open.length === 1 ? 'skill' : 'skills'} to learn. Make a month-wise plan for them.` : 'You meet every skill for this career.'}</p>
              {open.length > 0 && <Link to="/dashboard/roadmap" className="btn-primary mt-4">Make my roadmap</Link>}
            </div>
          )}
        </section>
      </div>

      <section className="panel mt-6 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">Match over time for {target.name}</h2>
          <Link to="/dashboard/profile" className="text-sm font-semibold text-brand">Update skill levels</Link>
        </div>
        {line.length > 1 ? <div className="mt-4"><HistoryLine points={line} /></div>
          : <p className="mt-3 text-sm text-ink-soft">Your first score is {line[0]?.score ?? targetScore.final}%. Update your skill levels after you learn something, and this chart will show your progress.</p>}
      </section>
    </>
  )
}
