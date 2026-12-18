import { doc, getDoc, setDoc, collection, getDocs, writeBatch, addDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'
import { db, hasFirebase } from './firebase.js'

// One place for all saved data. With Firebase it uses Firestore:
//   users/{uid}                 name, course, skills, interests, targetCareer, hours
//   users/{uid}/roadmap/{month} topics, project
//   users/{uid}/history/{id}    score, career, createdAt
// In demo mode the same shape is kept in localStorage.

const local = {
  read: (uid) => { try { return JSON.parse(localStorage.getItem(`cc_data_${uid}`)) || {} } catch { return {} } },
  write: (uid, data) => { try { localStorage.setItem(`cc_data_${uid}`, JSON.stringify(data)) } catch { /* storage full or blocked */ } },
}

export async function loadAll(uid) {
  if (!hasFirebase) {
    const d = local.read(uid)
    return { profile: d.profile || {}, roadmap: d.roadmap || [], history: d.history || [] }
  }
  const [p, r, h] = await Promise.all([
    getDoc(doc(db, 'users', uid)),
    getDocs(collection(db, 'users', uid, 'roadmap')),
    getDocs(query(collection(db, 'users', uid, 'history'), orderBy('createdAt'))),
  ])
  return {
    profile: p.exists() ? p.data() : {},
    roadmap: r.docs.map((x) => x.data()).sort((a, b) => a.month - b.month),
    history: h.docs.map((x) => { const v = x.data(); return { ...v, createdAt: v.createdAt?.toMillis?.() ?? Date.now() } }),
  }
}

export async function saveProfile(uid, changes) {
  if (!hasFirebase) {
    const d = local.read(uid); d.profile = { ...d.profile, ...changes }; local.write(uid, d); return
  }
  await setDoc(doc(db, 'users', uid), changes, { merge: true })
}

export async function saveRoadmap(uid, months, oldCount = 0) {
  if (!hasFirebase) {
    const d = local.read(uid); d.roadmap = months; local.write(uid, d); return
  }
  const batch = writeBatch(db)
  for (let i = months.length + 1; i <= oldCount; i++) batch.delete(doc(db, 'users', uid, 'roadmap', `month-${i}`))
  months.forEach((m) => batch.set(doc(db, 'users', uid, 'roadmap', `month-${m.month}`), m))
  await batch.commit()
}

export async function saveMonth(uid, month) {
  if (!hasFirebase) {
    const d = local.read(uid); d.roadmap = (d.roadmap || []).map((m) => (m.month === month.month ? month : m)); local.write(uid, d); return
  }
  await setDoc(doc(db, 'users', uid, 'roadmap', `month-${month.month}`), month)
}

export async function addHistory(uid, entry) {
  if (!hasFirebase) {
    const d = local.read(uid); d.history = [...(d.history || []), { ...entry, createdAt: Date.now() }]; local.write(uid, d); return
  }
  await addDoc(collection(db, 'users', uid, 'history'), { ...entry, createdAt: serverTimestamp() })
}
