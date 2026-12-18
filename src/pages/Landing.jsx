import { useState } from 'react'
import { Link } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import DemoBanner from '../components/DemoBanner.jsx'
import { Mark } from '../components/Logo.jsx'
import { SkillRadar, MatchBars, ProgressDoughnut } from '../components/charts/Charts.jsx'
import { careers, careerById, scoreCareer, rankCareers, gaps } from '../lib/match.js'
import { LEVELS } from '../data/skills.js'
import { useAuth } from '../context/AuthContext.jsx'

const SAMPLE = {
  skills: { HTML: 4, JavaScript: 3, React: 1, 'Node.js': 1, SQL: 2, Excel: 3, Python: 1, Statistics: 1, Figma: 2, 'User research': 1, 'Test cases': 1, Automation: 0, SEO: 1, 'Content writing': 2, Analytics: 1 },
  interests: { Design: 3, Logic: 4, Data: 2, People: 2, Detail: 3 },
}

function LiveDemo() {
  const fe = careerById('frontend')
  const [v, setV] = useState({ HTML: 4, JavaScript: 3, React: 1, Design: 3 })
  const profile = { skills: { HTML: v.HTML, JavaScript: v.JavaScript, React: v.React }, interests: { Design: v.Design, Logic: 4 } }
  const s = scoreCareer(profile, fe)
  const gap = gaps(profile, fe).find((g) => g.gap > 0)
  const rows = [['HTML', 'HTML'], ['JavaScript', 'JavaScript'], ['React', 'React'], ['Design', 'Interest in design']]
  const r = 52, circ = 2 * Math.PI * r

  return (
    <div className="panel relative overflow-hidden p-6 shadow-[0_24px_60px_-28px_rgba(20,33,61,.35)] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand">Try it now</p>
          <h2 className="mt-1 text-xl font-bold">How close are you to Frontend Developer?</h2>
        </div>
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 120 120" className="h-24 w-24 -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-line)" strokeWidth="10" />
            <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-brand)" strokeWidth="10" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - s.final / 100)} style={{ transition: 'stroke-dashoffset .4s ease' }} />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-display text-2xl font-bold" aria-live="polite">{s.final}%</span>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {rows.map(([k, label]) => (
          <div key={k}>
            <div className="mb-1.5 flex justify-between text-sm">
              <label htmlFor={`demo-${k}`} className="font-semibold">{label}</label>
              <span className="text-ink-soft">Level {v[k]}{k !== 'Design' && ` of ${fe.skills[k]} needed`}</span>
            </div>
            <input id={`demo-${k}`} type="range" min="0" max="5" step="1" value={v[k]} className="dial" style={{ '--fill': `${v[k] * 20}%` }}
              aria-valuetext={k === 'Design' ? `${v[k]}` : `${v[k]}: ${LEVELS[v[k]]}`}
              onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} />
          </div>
        ))}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-brand-tint p-3"><dt className="text-ink-soft">Skill match</dt><dd className="font-display text-lg font-bold">{Math.round(s.skill)}%</dd></div>
        <div className="rounded-xl bg-route-tint p-3"><dt className="text-ink-soft">Interest match</dt><dd className="font-display text-lg font-bold">{Math.round(s.interest)}%</dd></div>
      </dl>
      <p className="mt-4 text-sm text-ink-soft">{gap ? <>Learn <b className="text-ink">{gap.skill}</b> next. It is {gap.gap} {gap.gap === 1 ? 'level' : 'levels'} short.</> : 'You meet every skill this career asks for.'}</p>
    </div>
  )
}

const STEPS = [
  ['Take the test', 'Rate 15 skills from 0 to 5 and answer 10 short questions about the work you enjoy.'],
  ['See your matches', 'Get your top three careers with a match percentage and the reason for each.'],
  ['Check your skill gap', 'See each skill the career needs, your level and how far you are from it.'],
  ['Follow your roadmap', 'Get topics and one practice project for every month, then tick them off.'],
]

const FAQ = [
  ['Is CareerCompass free?', 'Yes. You need only an email address or a Google account to save your results.'],
  ['How is the match percentage calculated?', 'For each skill and interest a career needs, we count how much of the required level you already have. Skills and interests carry equal weight. Extra skill above the required level does not add marks, so one strong skill cannot hide a missing one.'],
  ['Where does the roadmap come from?', 'Your missing skills are turned into topics, basics first. The Groq AI service arranges them month by month for the hours you have. If it does not reply, a prepared roadmap with the same topics is shown.'],
  ['Which careers are covered?', 'Frontend Developer, Backend Developer, Data Analyst, UI/UX Designer, Software Tester and Digital Marketer.'],
  ['Can I change my answers later?', 'Yes. Update your skill levels from the Profile page as you learn, or take the test again. Your match is calculated again every time.'],
  ['Who can see my answers?', 'Only you. Your answers are saved under your own account, and the AI service never receives your name or email.'],
]

export default function Landing() {
  const { user } = useAuth()
  const start = user ? '/test' : '/signup'
  const ranked = rankCareers(SAMPLE).slice(0, 6)
  const fe = careerById('frontend')
  const radar = gaps(SAMPLE, fe).map((g) => ({ label: g.skill, current: g.current, need: g.need }))
    .concat(Object.entries(fe.interests).map(([k, n]) => ({ label: `${k} interest`, current: SAMPLE.interests[k], need: n })))

  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full border-[48px] border-brand-tint" />
          <div className="wrap relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <Mark className="mb-6 h-12 w-12" animate />
              <h1 className="text-[2.6rem] font-extrabold leading-[1.04] sm:text-6xl">Find the career that fits what you already know.</h1>
              <p className="mt-5 max-w-xl text-lg text-ink-soft">Rate your skills, see your three closest IT careers and get a month-by-month plan for the skills you are missing.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={start} className="btn-primary px-7 py-3.5 text-base">Start the career test</Link>
                <a href="#how" className="btn-ghost px-7 py-3.5 text-base">See how it works</a>
              </div>
              <p className="mt-5 text-sm text-ink-soft">Free to use. The test takes about 10 minutes.</p>
            </div>
            <LiveDemo />
          </div>
        </section>

        <section id="how" className="scroll-mt-20 border-t border-line bg-paper py-16 md:py-24">
          <div className="wrap">
            <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">Four steps from confused to a clear plan</h2>
            <p className="mt-3 max-w-xl text-ink-soft">Each step uses the answer from the one before, so your roadmap is built from what you already know.</p>
            <ol className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
              <div aria-hidden="true" className="route-line absolute top-5 hidden h-1 md:block" style={{ left: 44, right: "calc(25% - 4px)" }} />
              {STEPS.map(([t, d], i) => (
                <li key={t} className="relative">
                  <span className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-brand font-display font-bold text-white ring-8 ring-paper">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-bold">{t}</h3>
                  <p className="mt-1.5 text-[15px] text-ink-soft">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <div className="wrap">
            <div className="grid items-end gap-4 md:grid-cols-2">
              <h2 className="text-3xl font-bold sm:text-4xl">Your results, skills and plan in one dashboard</h2>
              <p className="text-ink-soft md:text-right">A sample student: strong in HTML, still learning React.</p>
            </div>
            <div className="mt-10 rounded-3xl border border-line bg-paper p-3 sm:p-5">
              <div className="grid gap-3 sm:gap-5 lg:grid-cols-[1.25fr_1fr]">
                <div className="panel p-5">
                  <h3 className="font-bold">Career match</h3>
                  <p className="text-sm text-ink-soft">Frontend Developer is the best fit at {ranked[0].final}%.</p>
                  <div className="mt-4"><MatchBars careers={ranked} highlight="frontend" height={250} /></div>
                </div>
                <div className="panel p-5">
                  <h3 className="font-bold">Skill gap for Frontend Developer</h3>
                  <p className="text-sm text-ink-soft">React is the main thing missing.</p>
                  <div className="mt-2"><SkillRadar items={radar} height={270} /></div>
                </div>
              </div>
              <div className="panel mt-3 grid items-center gap-6 p-5 sm:mt-5 sm:grid-cols-[auto_1fr]">
                <ProgressDoughnut done={4} total={12} size={150} />
                <div>
                  <h3 className="font-bold">Month 1 of the roadmap is done</h3>
                  <ul className="mt-3 grid gap-2 text-[15px] sm:grid-cols-2">
                    {['Array methods and DOM events', 'Async code, promises and fetch', 'JSX and components', 'Props, state and events'].map((t, i) => (
                      <li key={t} className="flex items-center gap-2.5">
                        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md ${i < 2 ? 'bg-done text-white' : 'border-2 border-line'}`}>{i < 2 && <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M2.5 6.2l2.3 2.3 4.7-5" /></svg>}</span>
                        <span className={i < 2 ? 'text-ink-soft line-through' : ''}>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="careers" className="scroll-mt-20 border-t border-line bg-paper py-16 md:py-24">
          <div className="wrap">
            <h2 className="text-3xl font-bold sm:text-4xl">Six IT careers to compare</h2>
            <p className="mt-3 max-w-xl text-ink-soft">Each career lists the skills it needs and the level for each, from 0 to 5.</p>
            <div className="mt-10 grid gap-x-10 md:grid-cols-2">
              {careers.map((c) => (
                <article key={c.id} className="border-t border-line py-6">
                  <h3 className="text-xl font-bold">{c.name}</h3>
                  <p className="mt-1 text-[15px] text-ink-soft">{c.summary}</p>
                  <ul className="mt-4 space-y-2">
                    {Object.entries(c.skills).map(([s, n]) => (
                      <li key={s} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm">
                        <span className="font-medium">{s}</span>
                        <span className="flex gap-1" aria-hidden="true">{[1, 2, 3, 4, 5].map((k) => <span key={k} className={`h-2 flex-1 rounded-full ${k <= n ? 'bg-route' : 'bg-line'}`} />)}</span>
                        <span className="text-ink-soft">Level {n}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 py-16 md:py-24">
          <div className="wrap grid gap-10 md:grid-cols-[1fr_1.6fr]">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">Questions students ask</h2>
              <p className="mt-3 text-ink-soft">Still unsure? Take the test. You can change your answers at any time.</p>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                    {q}
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-ink-soft">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 md:pb-24">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-brand px-7 py-10 text-white sm:px-12 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold text-white">Know your next step by tonight</h2>
              <p className="mt-2 text-white/80">Ten minutes of questions, a career match and a plan you can start tomorrow.</p>
            </div>
            <Link to={start} className="btn bg-white px-7 py-3.5 text-base text-brand hover:bg-brand-tint">Start the career test</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
