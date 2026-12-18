import { NavLink, Outlet, Link } from 'react-router-dom'
import Logo from '../../components/Logo.jsx'
import Spinner from '../../components/Spinner.jsx'
import DemoBanner from '../../components/DemoBanner.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useStudent } from '../../context/StudentContext.jsx'

const I = {
  overview: 'M3 10.5L10 4l7 6.5V17a1 1 0 01-1 1h-4v-5H8v5H4a1 1 0 01-1-1z',
  careers: 'M10 2a8 8 0 100 16 8 8 0 000-16zm3.5 4.5l-2 5-5 2 2-5z',
  gap: 'M3 17V9m5 8V4m5 13v-6m4 6V7',
  roadmap: 'M4 4h3v3H4zm9 0h3v3h-3zM4 13h3v3H4zm9 0h3v3h-3zM7 5.5h6M14.5 7v6M7 14.5h6',
  profile: 'M10 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zm-6 8a6 6 0 0112 0',
}
const NAV = [['/dashboard', 'Overview', I.overview, true], ['/dashboard/careers', 'Careers', I.careers], ['/dashboard/skill-gap', 'Skill gap', I.gap], ['/dashboard/roadmap', 'Roadmap', I.roadmap], ['/dashboard/profile', 'Profile', I.profile]]
const Icon = ({ d }) => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>

export default function DashboardLayout() {
  const { user, logOut } = useAuth()
  const { loading, error, profile } = useStudent()
  const name = profile.name || user.name || user.email
  const initials = name.split(/\s|@/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('')

  return (
    <div className="min-h-screen bg-paper">
      <DemoBanner />
      <div className="lg:grid lg:grid-cols-[248px_1fr]">
        <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-white px-4 py-6 lg:flex">
          <div className="px-2"><Logo to="/" /></div>
          <nav className="mt-8 space-y-1" aria-label="Dashboard">
            {NAV.map(([to, label, d, end]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold ${isActive ? 'bg-brand-tint text-brand' : 'text-ink-soft hover:bg-paper hover:text-ink'}`}>
                <Icon d={d} />{label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl bg-paper p-4">
            <p className="text-sm font-semibold">Learned something new?</p>
            <p className="mt-1 text-xs text-ink-soft">Update your skill levels to see your new match.</p>
            <Link to="/dashboard/profile" className="mt-3 inline-block text-sm font-semibold text-brand">Update skills</Link>
          </div>
        </aside>

        <div className="min-w-0 pb-24 lg:pb-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/90 px-5 backdrop-blur sm:px-8">
            <div className="lg:hidden"><Logo to="/" /></div>
            <p className="hidden text-sm text-ink-soft lg:block">Signed in as <span className="font-semibold text-ink">{user.email}</span></p>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-tint text-sm font-bold text-brand" aria-hidden="true">{initials}</span>
              <button onClick={logOut} className="btn-quiet">Log out</button>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
            {loading ? <Spinner full label="Loading your dashboard" /> : error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p> : <Outlet />}
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Dashboard">
        {NAV.map(([to, label, d, end]) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${isActive ? 'text-brand' : 'text-ink-soft'}`}>
            <Icon d={d} />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
