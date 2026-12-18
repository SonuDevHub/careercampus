import { Link } from 'react-router-dom'

export function Mark({ className = 'h-8 w-8', animate = false }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#2457E6" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#fff" strokeWidth="4" />
      <g className={animate ? 'needle' : ''}>
        <path d="M32 15l6 17-6 17-6-17z" fill="#fff" />
        <path d="M32 15l6 17H26z" fill="#F2A12E" />
      </g>
    </svg>
  )
}

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="CareerCompass home">
      <Mark />
      <span className={`font-display text-[21px] font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
        Career<span className="text-brand">Compass</span>
      </span>
    </Link>
  )
}
