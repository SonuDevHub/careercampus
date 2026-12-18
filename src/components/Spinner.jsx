export default function Spinner({ full, label = 'Loading' }) {
  const dot = (
    <span role="status" className="inline-flex items-center gap-3 text-ink-soft">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand" />
      <span className="text-sm">{label}</span>
    </span>
  )
  return full ? <div className="grid min-h-[60vh] place-items-center">{dot}</div> : dot
}
