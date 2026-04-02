export function Button({ children, onClick, type = 'button', disabled = false, full = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-cyan-500 hover:shadow-lg hover:shadow-cyan-200 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 ${
        full ? 'w-full' : ''
      }`}
    >
      {children}
    </button>
  )
}
