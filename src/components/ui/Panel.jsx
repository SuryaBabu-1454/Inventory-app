export function Panel({ title, subtitle, children, action }) {
  return (
    <section className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-sm backdrop-blur sm:p-6">
      {(title || subtitle || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h2 className="text-xl font-semibold text-slate-900">{title}</h2> : null}
            {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
