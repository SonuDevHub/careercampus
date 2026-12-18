import { gaps } from './match.js'
import { skillOrder, topicsFor, PROJECTS } from '../data/skills.js'

// Topics the student still has to learn, basic skills first.
export function gapTopics(profile, career) {
  return gaps(profile, career)
    .filter((g) => g.gap > 0)
    .sort((a, b) => skillOrder(a.skill) - skillOrder(b.skill))
    .flatMap((g) => topicsFor(g.skill).slice(g.current, g.need).map((t) => ({ skill: g.skill, topic: t })))
}

export const topicsPerMonth = (hours) => Math.min(6, Math.max(2, Math.round(hours * 2)))

// Prepared roadmap: used when the AI service does not reply or its free limit is over.
export function preparedRoadmap(profile, career, hours) {
  const items = gapTopics(profile, career)
  const per = topicsPerMonth(hours)
  const months = []
  for (let i = 0; i < items.length; i += per) {
    const n = months.length
    months.push({
      month: n + 1,
      topics: items.slice(i, i + per).map((x) => `${x.skill}: ${x.topic}`),
      project: PROJECTS[career.id][n % PROJECTS[career.id].length],
    })
  }
  return { months, source: 'prepared', note: '' }
}

export async function requestRoadmap(profile, career, hours) {
  const items = gapTopics(profile, career)
  if (!items.length) return { months: [], source: 'prepared', note: '' }
  try {
    const res = await fetch('/api/roadmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        career: career.name,
        hours,
        perMonth: topicsPerMonth(hours),
        topics: items.map((x) => `${x.skill}: ${x.topic}`),
        projects: PROJECTS[career.id],
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !Array.isArray(data.months) || !data.months.length) throw new Error(data.error || 'No roadmap returned')
    return { months: data.months, note: data.note || '', source: 'ai' }
  } catch {
    return { ...preparedRoadmap(profile, career, hours), fallback: true }
  }
}
