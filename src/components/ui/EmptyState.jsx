export function EmptyState({ title, description }) {
  return (
    <div className="rounded-3xl border border-dashed border-cyan-200 bg-cyan-50/40 p-8 text-center shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </div>
  )
}
