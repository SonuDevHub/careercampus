import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import DemoBanner from '../components/DemoBanner.jsx'
import { useAuth, authMessage } from '../context/AuthContext.jsx'

const TEXT = {
  login: { title: 'Log in to CareerCompass', sub: 'See your matches, skill gap and roadmap.', button: 'Log in' },
  signup: { title: 'Create your account', sub: 'Your answers and roadmap are saved to this account.', button: 'Create account' },
  reset: { title: 'Reset your password', sub: 'We will email you a link to set a new password.', button: 'Send reset link' },
}

export default function Auth({ mode }) {
  const { user, loading, logIn, signUp, googleLogIn, resetPassword } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const t = TEXT[mode]

  if (!loading && user && mode !== 'reset') return <Navigate to={loc.state?.from || (mode === 'signup' ? '/test' : '/dashboard')} replace />

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  async function run(fn) {
    setBusy(true); setError('')
    try { await fn() } catch (e) { setError(authMessage(e)) } finally { setBusy(false) }
  }
  const submit = (e) => {
    e.preventDefault()
    if (mode === 'login') run(() => logIn(f.email.trim(), f.password))
    if (mode === 'signup') run(async () => { await signUp(f.name.trim(), f.email.trim(), f.password); nav('/test') })
    if (mode === 'reset') run(async () => { await resetPassword(f.email.trim()); setSent(true) })
  }

  return (
    <div className="min-h-screen bg-paper">
      <DemoBanner />
      <div className="grid min-h-[calc(100vh-36px)] lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden bg-brand p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <Logo light />
          <div aria-hidden="true" className="absolute -bottom-40 -right-40 h-[30rem] w-[30rem] rounded-full border-[56px] border-white/10" />
          <div className="relative max-w-md">
            <p className="font-display text-4xl font-bold leading-tight">Know which career fits you, and exactly what to learn next.</p>
            <p className="mt-6 text-white/75">Built for BCA, MCA and B.Tech students choosing their first IT role.</p>
          </div>
          <ul className="relative space-y-2 text-white/85">
            <li>Top three career matches with reasons</li>
            <li>Your skill gap for the career you choose</li>
            <li>A month-wise roadmap you can tick off</li>
          </ul>
        </aside>

        <main className="flex flex-col px-5 py-8 sm:px-10">
          <div className="lg:hidden"><Logo /></div>
          <div className="m-auto w-full max-w-md py-10">
            <h1 className="text-3xl font-bold">{t.title}</h1>
            <p className="mt-2 text-ink-soft">{t.sub}</p>

            {sent ? (
              <div className="panel mt-8 p-5">
                <p className="font-semibold">Reset link sent</p>
                <p className="mt-1 text-sm text-ink-soft">Check {f.email} for an email from CareerCompass. The link lets you set a new password.</p>
                <Link to="/login" className="btn-primary mt-5 w-full">Back to log in</Link>
              </div>
            ) : (
              <>
                {mode !== 'reset' && (
                  <>
                    <button type="button" disabled={busy} onClick={() => run(googleLogIn)} className="btn-ghost mt-8 w-full py-3">
                      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                      Continue with Google
                    </button>
                    <div className="my-6 flex items-center gap-3 text-sm text-ink-soft"><span className="h-px flex-1 bg-line" />or use email<span className="h-px flex-1 bg-line" /></div>
                  </>
                )}
                <form onSubmit={submit} className={`space-y-4 ${mode === 'reset' ? 'mt-8' : ''}`} noValidate>
                  {mode === 'signup' && (
                    <div><label className="label" htmlFor="name">Full name</label><input id="name" className="field" autoComplete="name" required value={f.name} onChange={set('name')} /></div>
                  )}
                  <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="field" autoComplete="email" required value={f.email} onChange={set('email')} /></div>
                  {mode !== 'reset' && (
                    <div>
                      <div className="flex items-baseline justify-between"><label className="label" htmlFor="password">Password</label>{mode === 'login' && <Link to="/reset" className="text-sm font-semibold text-brand">Forgot password?</Link>}</div>
                      <input id="password" type="password" className="field" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={6} value={f.password} onChange={set('password')} />
                      {mode === 'signup' && <p className="mt-1.5 text-xs text-ink-soft">At least 6 characters</p>}
                    </div>
                  )}
                  {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                  <button className="btn-primary w-full py-3" disabled={busy || !f.email || (mode !== 'reset' && !f.password) || (mode === 'signup' && !f.name)}>{busy ? 'Please wait' : t.button}</button>
                </form>
              </>
            )}

            <p className="mt-8 text-center text-sm text-ink-soft">
              {mode === 'login' && <>New to CareerCompass? <Link to="/signup" className="font-semibold text-brand">Create an account</Link></>}
              {mode === 'signup' && <>Already have an account? <Link to="/login" className="font-semibold text-brand">Log in</Link></>}
              {mode === 'reset' && <>Remembered it? <Link to="/login" className="font-semibold text-brand">Back to log in</Link></>}
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
