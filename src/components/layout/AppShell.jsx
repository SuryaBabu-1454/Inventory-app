import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'
import { useNavigate } from 'react-router-dom'

const navItems = [
  { to: ROUTES.home, label: 'Dashboard' },
  { to: ROUTES.addProduct, label: 'Add Product' },
  { to: ROUTES.products, label: 'Products' },
  { to: ROUTES.scan, label: 'Scan' },
  { to: ROUTES.cart, label: 'Cart' },
  { to: ROUTES.orders, label: 'Orders' },
]

export function AppShell({ children }) {
  const [openMenu, setOpenMenu] = useState(false)
  const navigate = useNavigate()

  const navContent = (
    <nav className="space-y-1">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => setOpenMenu(false)}
          className={({ isActive }) =>
            `block rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              isActive
                ? 'bg-cyan-500 text-white shadow-md'
                : 'text-slate-700 hover:bg-cyan-50 hover:text-cyan-700'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900">
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_10%_0%,rgba(6,182,212,0.16),transparent_35%),radial-gradient(circle_at_100%_0%,rgba(34,211,238,0.08),transparent_30%)]" />
      <div className="relative z-10 flex h-screen">
        <aside className="hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-cyan-100 bg-white/90 p-5 shadow-sm backdrop-blur md:block">
          <h1 className="mb-6 text-xl font-semibold tracking-tight text-cyan-700">Inventory Pro</h1>
          {navContent}
        </aside>

        <div className="flex min-h-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-cyan-100 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-xl border border-cyan-200 px-3 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              ←
            </button>
            <p className="text-sm font-medium text-slate-500">Smart Inventory Dashboard</p>
            <button
              type="button"
              onClick={() => setOpenMenu((prev) => !prev)}
              className="rounded-xl border border-cyan-200 px-3 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50 md:hidden"
              aria-label={openMenu ? 'Close menu' : 'Open menu'}
            >
              {openMenu ? '✕' : '☰'}
            </button>
          </header>

          <div
            className={`fixed inset-0 z-40 bg-slate-900/25 transition-opacity duration-300 md:hidden ${
              openMenu ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
            onClick={() => setOpenMenu(false)}
          />
          <aside
            className={`fixed right-0 top-0 z-50 h-full w-64 border-l border-cyan-100 bg-white p-4 shadow-xl transition-transform duration-300 md:hidden ${
              openMenu ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-cyan-700">Navigation</p>
              <button
                type="button"
                onClick={() => setOpenMenu(false)}
                className="rounded-lg border border-cyan-200 px-2 py-1 text-xs font-semibold text-cyan-700 hover:bg-cyan-50"
              >
                ✕
              </button>
            </div>
            {navContent}
          </aside>

          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  )
}
