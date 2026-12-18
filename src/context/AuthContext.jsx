import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail, signOut, updateProfile,
} from 'firebase/auth'
import { auth, hasFirebase } from '../lib/firebase.js'
import { saveProfile } from '../lib/store.js'

const AuthContext = createContext(null)

// Demo accounts live only in this browser. They exist so the project can be
// shown without Firebase keys; they are not secure and are not meant for real use.
const demo = {
  users: () => { try { return JSON.parse(localStorage.getItem('cc_users')) || {} } catch { return {} } },
  save: (u) => localStorage.setItem('cc_users', JSON.stringify(u)),
  session: () => { try { return JSON.parse(localStorage.getItem('cc_session')) } catch { return null } },
}

const messages = {
  'auth/invalid-credential': 'The email or password is wrong.',
  'auth/wrong-password': 'The email or password is wrong.',
  'auth/user-not-found': 'No account uses this email. Create one instead.',
  'auth/email-already-in-use': 'An account already uses this email. Log in instead.',
  'auth/weak-password': 'Use at least 6 characters for the password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/popup-closed-by-user': 'The Google window was closed before signing in.',
  'auth/too-many-requests': 'Too many tries. Wait a minute and try again.',
}
export const authMessage = (e) => messages[e?.code] || e?.message || 'Something went wrong. Try again.'
const fail = (code, message) => Object.assign(new Error(message), { code })

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    if (!hasFirebase) { setUser(demo.session()); return }
    return onAuthStateChanged(auth, (u) => setUser(u ? { uid: u.uid, email: u.email, name: u.displayName || '' } : null))
  }, [])

  const value = useMemo(() => ({
    user,
    loading: user === undefined,
    async signUp(name, email, password) {
      if (password.length < 6) throw fail('auth/weak-password')
      if (!hasFirebase) {
        const all = demo.users()
        if (all[email]) throw fail('auth/email-already-in-use')
        const u = { uid: `demo-${Date.now()}`, email, name }
        all[email] = { ...u, password }; demo.save(all)
        localStorage.setItem('cc_session', JSON.stringify(u)); setUser(u)
        await saveProfile(u.uid, { name }); return
      }
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      await saveProfile(cred.user.uid, { name })
      setUser({ uid: cred.user.uid, email, name })
    },
    async logIn(email, password) {
      if (!hasFirebase) {
        const u = demo.users()[email]
        if (!u || u.password !== password) throw fail('auth/invalid-credential')
        const s = { uid: u.uid, email, name: u.name }
        localStorage.setItem('cc_session', JSON.stringify(s)); setUser(s); return
      }
      await signInWithEmailAndPassword(auth, email, password)
    },
    async googleLogIn() {
      if (!hasFirebase) throw fail('demo', 'Google sign-in needs Firebase keys. Add them to the .env file, or use email for now.')
      const cred = await signInWithPopup(auth, new GoogleAuthProvider())
      await saveProfile(cred.user.uid, { name: cred.user.displayName || '' })
    },
    async resetPassword(email) {
      if (!hasFirebase) throw fail('demo', 'Password reset emails need Firebase keys. Add them to the .env file.')
      await sendPasswordResetEmail(auth, email)
    },
    async logOut() {
      if (!hasFirebase) { localStorage.removeItem('cc_session'); setUser(null); return }
      await signOut(auth)
    },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
