import { hasFirebase } from '../lib/firebase.js'

export default function DemoBanner() {
  if (hasFirebase) return null
  return (
    <div className="bg-route-tint px-4 py-2 text-center text-[13px] text-ink">
      Demo mode: your account and answers are saved in this browser only. Add Firebase keys to the <code className="font-semibold">.env</code> file to save them online.
    </div>
  )
}
