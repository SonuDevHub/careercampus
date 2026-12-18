import careers from '../data/careers.json'
import { skillOrder } from '../data/skills.js'

// Share of a requirement the student already meets. Extra skill above the
// required level does not add marks, so one strong skill cannot hide a missing one.
export function match(user = {}, need = {}) {
  const keys = Object.keys(need)
  const got = keys.reduce((sum, k) => sum + Math.min(user[k] || 0, need[k]), 0)
  const total = keys.reduce((sum, k) => sum + need[k], 0)
  return total ? (got / total) * 100 : 0
}

export function scoreCareer(profile, career) {
  const skill = match(profile.skills, career.skills)
  const interest = match(profile.interests, career.interests)
  return { skill, interest, final: Math.round(0.5 * skill + 0.5 * interest) }
}

export function rankCareers(profile) {
  return careers
    .map((c) => ({ ...c, ...scoreCareer(profile, c) }))
    .sort((a, b) => b.final - a.final || b.skill - a.skill)
}

export function gaps(profile, career) {
  return Object.entries(career.skills)
    .map(([skill, need]) => {
      const current = profile.skills?.[skill] || 0
      return { skill, current, need, gap: Math.max(need - current, 0) }
    })
    .sort((a, b) => b.gap - a.gap || skillOrder(a.skill) - skillOrder(b.skill))
}

export function skillPoints(profile, career) {
  const total = Object.values(career.skills).reduce((a, b) => a + b, 0)
  const met = Object.entries(career.skills).reduce((a, [k, v]) => a + Math.min(profile.skills?.[k] || 0, v), 0)
  return { met, total, missing: total - met }
}

// Plain-language reason for a suggestion, built from the same numbers the
// score uses, so the student can check it.
export function reasonFor(profile, career) {
  const s = career.skills
  const strong = Object.keys(s).filter((k) => (profile.skills?.[k] || 0) >= s[k])
  const likes = Object.keys(career.interests).filter((k) => (profile.interests?.[k] || 0) >= career.interests[k])
  const biggest = gaps(profile, career).find((g) => g.gap > 0)
  const parts = []
  if (strong.length) parts.push(`You already meet the level needed in ${list(strong)}.`)
  if (likes.length) parts.push(`Your interest in ${list(likes.map((x) => x.toLowerCase()))} suits this work.`)
  if (biggest) parts.push(`${biggest.skill} is the main thing to learn (level ${biggest.current} of ${biggest.need}).`)
  else parts.push('You meet every skill requirement for this career.')
  return parts.join(' ')
}

const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`)

export const careerById = (id) => careers.find((c) => c.id === id)
export { careers }
