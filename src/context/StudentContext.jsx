import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { loadAll, saveProfile, saveRoadmap, saveMonth, addHistory } from '../lib/store.js'
import { rankCareers, careerById, scoreCareer } from '../lib/match.js'
import { requestRoadmap } from '../lib/roadmap.js'

const StudentContext = createContext(null)

export function StudentProvider({ children }) {
  const { user } = useAuth()
  const [state, setState] = useState({ loading: true, profile: {}, roadmap: [], history: [], error: '' })

  useEffect(() => {
    let live = true
    loadAll(user.uid)
      .then((d) => live && setState({ loading: false, error: '', ...d }))
      .catch(() => live && setState((s) => ({ ...s, loading: false, error: 'Your data could not be loaded. Check your internet connection and reload the page.' })))
    return () => { live = false }
  }, [user.uid])

  const { profile, roadmap, history } = state
  const testDone = Boolean(profile.skills && profile.interests)
  const ranked = useMemo(() => (testDone ? rankCareers(profile) : []), [profile, testDone])
  const target = careerById(profile.targetCareer) || null
  const targetScore = target ? scoreCareer(profile, target) : null

  const patch = (p) => setState((s) => ({ ...s, ...p }))

  const record = useCallback(async (p, careerId) => {
    const c = careerById(careerId)
    if (!c) return
    const entry = { career: c.id, score: scoreCareer(p, c).final }
    await addHistory(user.uid, entry)
    setState((s) => ({ ...s, history: [...s.history, { ...entry, createdAt: Date.now() }] }))
  }, [user.uid])

  const actions = useMemo(() => ({
    async saveTest(skills, interests) {
      const next = { ...profile, skills, interests, testDate: Date.now() }
      if (!next.targetCareer) next.targetCareer = rankCareers(next)[0].id
      await saveProfile(user.uid, { skills, interests, testDate: next.testDate, targetCareer: next.targetCareer })
      patch({ profile: next })
      await record(next, next.targetCareer)
    },
    async chooseCareer(id) {
      const next = { ...profile, targetCareer: id }
      await saveProfile(user.uid, { targetCareer: id })
      patch({ profile: next })
      await record(next, id)
    },
    async updateSkills(skills) {
      const next = { ...profile, skills }
      await saveProfile(user.uid, { skills })
      patch({ profile: next })
      await record(next, next.targetCareer)
    },
    async updateDetails(details) {
      await saveProfile(user.uid, details)
      patch({ profile: { ...profile, ...details } })
    },
    async makeRoadmap(hours) {
      const plan = await requestRoadmap(profile, target, hours)
      const months = plan.months.map((m) => ({ month: m.month, project: m.project, topics: m.topics.map((name) => ({ name, done: false })) }))
      await saveRoadmap(user.uid, months, roadmap.length)
      const meta = { hours, roadmapCareer: target.id, roadmapNote: plan.note, roadmapSource: plan.source, roadmapDate: Date.now() }
      await saveProfile(user.uid, meta)
      patch({ roadmap: months, profile: { ...profile, ...meta } })
      return plan
    },
    async toggleTopic(monthNo, index) {
      const month = roadmap.find((m) => m.month === monthNo)
      const updated = { ...month, topics: month.topics.map((t, i) => (i === index ? { ...t, done: !t.done } : t)) }
      patch({ roadmap: roadmap.map((m) => (m.month === monthNo ? updated : m)) })
      await saveMonth(user.uid, updated)
    },
  }), [profile, roadmap, target, user.uid, record])

  const progress = useMemo(() => {
    const all = roadmap.flatMap((m) => m.topics)
    const done = all.filter((t) => t.done).length
    return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 }
  }, [roadmap])

  const value = { ...state, testDone, ranked, target, targetScore, progress, ...actions }
  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}

export const useStudent = () => useContext(StudentContext)
