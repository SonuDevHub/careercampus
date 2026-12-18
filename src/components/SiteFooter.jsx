import Logo from './Logo.jsx'

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="wrap flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-ink-soft">Career suggestions, skill gaps and learning roadmaps for students. Suggestions are guidance, not a job guarantee.</p>
        </div>
        <div className="text-sm text-ink-soft sm:text-right">
          <p>MCA Mini Project (BMC353), JMS Institute of Technology, Ghaziabad</p>
          <p className="mt-1">Built with React, Firebase, Groq and Chart.js</p>
        </div>
      </div>
    </footer>
  )
}
