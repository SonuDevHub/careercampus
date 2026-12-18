import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Logo from './Logo.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const links = [['How it works', '/#how'], ['Careers', '/#careers'], ['FAQ', '/#faq']]

export default function SiteHeader() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {links.map(([t, h]) => <a key={h} href={h} className="text-[15px] font-medium text-ink-soft hover:text-ink">{t}</a>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? <Link to="/dashboard" className="btn-primary">Open dashboard</Link> : (
            <><Link to="/login" className="btn-quiet">Log in</Link><Link to="/signup" className="btn-primary">Start the career test</Link></>
          )}
        </div>
        <button className="grid h-10 w-10 place-items-center rounded-full border border-line md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <path d="M3 3l12 12M15 3L3 15" /> : <path d="M2 4h14M2 9h14M2 14h14" />}</svg>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="border-t border-line bg-white md:hidden" aria-label="Mobile">
          <div className="wrap flex flex-col gap-1 py-3">
            {links.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="rounded-lg px-2 py-2.5 font-medium">{t}</a>)}
            <div className="mt-2 grid gap-2">
              {user ? <Link to="/dashboard" className="btn-primary">Open dashboard</Link> : (
                <><Link to="/signup" className="btn-primary">Start the career test</Link><Link to="/login" className="btn-ghost">Log in</Link></>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
