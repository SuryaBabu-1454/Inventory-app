export function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-2xl border border-cyan-100 bg-white p-6 text-slate-700 shadow-sm">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-200 border-t-cyan-500" />
      <p className="text-sm">{label}</p>
    </div>
  )
}
