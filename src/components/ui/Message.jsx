export function Message({ type = 'info', text }) {
  if (!text) {
    return null
  }

  const styleMap = {
    info: 'border-cyan-100 bg-cyan-50 text-cyan-800',
    error: 'border-red-200 bg-red-50 text-red-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  }

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${styleMap[type] || styleMap.info}`}>
      {text}
    </div>
  )
}
