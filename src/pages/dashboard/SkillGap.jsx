import { Link } from 'react-router-dom'
import { useStudent } from '../../context/StudentContext.jsx'
import { gaps, skillPoints } from '../../lib/match.js'
import { LEVELS } from '../../data/skills.js'
import { SkillRadar } from '../../components/charts/Charts.jsx'
import { PageHead, NeedTest } from './common.jsx'

function Track({ current, need }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((k) => {
        const cls = k <= Math.min(current, need) ? 'bg-brand' : k <= need ? 'bg-route' : k <= current ? 'bg-brand/40' : 'bg-line'
        return <span key={k} className={`h-2.5 flex-1 rounded-full ${cls}`} />
      })}
    </div>
  )
}

export default function SkillGap() {
  const { profile, testDone, target } = useStudent()
  if (!testDone || !target) return (<><PageHead title="Skill gap" /><NeedTest /></>)

  const g = gaps(profile, target)
  const pts = skillPoints(profile, target)
  const interests = Object.entries(target.interests).map(([k, n]) => ({ k, need: n, current: profile.interests[k] || 0 }))
  const radar = g.map((x) => ({ label: x.skill, current: x.current, need: x.need })).concat(interests.map((i) => ({ label: `${i.k} interest`, current: i.current, need: i.need })))
  const open = g.filter((x) => x.gap > 0)

  return (
    <>
      <PageHead title={`Skill gap for ${target.name}`} sub="Your level and the level this career needs, with the largest gap first."
        action={<Link to="/dashboard/careers" className="btn-ghost">Change career</Link>} />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <section className="panel p-6">
          <h2 className="text-lg font-bold">Your shape against the requirement</h2>
          <SkillRadar items={radar} height={330} />
        </section>

        <section className="panel p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">Skills</h2>
            <span className="text-sm text-ink-soft">{pts.missing ? `${pts.missing} skill points missing` : 'All met'}</span>
          </div>
          <div className="mt-2 flex gap-4 text-xs text-ink-soft">
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-brand" />Your level</span>
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-route" />Still needed</span>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {g.map((x) => (
              <li key={x.skill} className="py-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="font-semibold">{x.skill}</span>
                  {x.gap === 0
                    ? <span className="rounded-full bg-done-tint px-2.5 py-1 text-xs font-semibold text-done">Complete</span>
                    : <span className="rounded-full bg-route-tint px-2.5 py-1 text-xs font-semibold text-ink">{x.gap} {x.gap === 1 ? 'level' : 'levels'} to go</span>}
                </div>
                <Track current={x.current} need={x.need} />
                <p className="mt-2 text-sm text-ink-soft">You: level {x.current}, {LEVELS[x.current].toLowerCase()}. Needed: level {x.need}.</p>
              </li>
            ))}
          </ul>
          <h3 className="mt-4 text-sm font-semibold text-ink-soft">Interests</h3>
          <ul className="mt-2 grid grid-cols-2 gap-3 text-sm">
            {interests.map((i) => (
              <li key={i.k} className="rounded-xl bg-paper p-3"><span className="font-semibold">{i.k}</span><span className="block text-ink-soft">{i.current} of {i.need} {i.current >= i.need ? '(met)' : ''}</span></li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-brand p-6 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">{open.length ? `The biggest gap is ${open[0].skill}` : 'You meet every requirement'}</h2>
          <p className="mt-1 text-white/80">{open.length ? 'Your roadmap turns these gaps into topics for each month, basics first.' : 'Pick another career to compare, or keep your skills fresh with projects.'}</p>
        </div>
        {open.length > 0 && <Link to="/dashboard/roadmap" className="btn bg-white text-brand hover:bg-brand-tint">Make my roadmap</Link>}
      </section>
    </>
  )
}
