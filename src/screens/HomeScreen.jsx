import { Link } from 'react-router-dom'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import { useProducts } from '../context/useProducts.js'
import { useCart } from '../context/useCart.js'
import { useOrders } from '../context/useOrders.js'
import { ROUTES } from '../constants/routes.js'
import { Panel } from '../components/ui/Panel.jsx'
import { Loader } from '../components/ui/Loader.jsx'

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.03,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
}

function StatCard({ label, value, icon, bgClass, iconClass }) {
  return (
    <Motion.div
      variants={itemVariants}
      className={`rounded-2xl border border-cyan-100 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${bgClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${iconClass}`}>{icon}</div>
      </div>
    </Motion.div>
  )
}

function SalesChart({ orders }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - index))
    return d
  })

  const values = days.map((day) => {
    const key = day.toDateString()
    return orders.reduce((sum, order) => {
      if (new Date(order.createdAt).toDateString() !== key) {
        return sum
      }
      return sum + Number(order.finalTotal || order.total || 0)
    }, 0)
  })

  const max = Math.max(...values, 1)
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1 || 1)) * 100
      const y = 100 - (value / max) * 100
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className="space-y-2 rounded-2xl border border-cyan-100 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">Weekly Sales Trend</h3>
        <p className="text-xs text-slate-500">Last 7 days</p>
      </div>
      <div className="h-44 rounded-xl bg-white p-3">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <polyline
            fill="none"
            stroke="#06b6d4"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
          {values.map((value, index) => {
            const x = (index / (values.length - 1 || 1)) * 100
            const y = 100 - (value / max) * 100
            return <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#0891b2" />
          })}
        </svg>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500">
        {days.map((day) => (
          <span key={day.toISOString()}>{day.toLocaleDateString(undefined, { weekday: 'short' })}</span>
        ))}
      </div>
    </div>
  )
}

export function HomeScreen() {
  const { products, isLoadingProducts } = useProducts()
  const { cartItems, cartTotal } = useCart()
  const { todaySalesTotal, orders } = useOrders()
  const reducedMotion = useReducedMotion()

  const totalUnits = products.reduce((acc, product) => acc + product.quantity, 0)
  const totalStockValue = products.reduce(
    (acc, product) => acc + Number(product.price) * Number(product.quantity),
    0,
  )
  const lowStockCount = products.filter(
    (product) => product.quantity <= (product.lowStockThreshold ?? 5),
  ).length
  const recentProducts = [...products]
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 5)

  if (isLoadingProducts) {
    return <Loader label="Loading dashboard..." />
  }

  return (
    <Motion.div
      className="space-y-6"
      variants={reducedMotion ? undefined : containerVariants}
      initial={reducedMotion ? false : 'hidden'}
      animate={reducedMotion ? {} : 'show'}
    >
      <Motion.section
        variants={itemVariants}
        className="overflow-hidden rounded-3xl border border-cyan-100 bg-gradient-to-r from-cyan-50 via-white to-sky-50 p-6 shadow-sm"
      >
        <div className="space-y-3">
          <p className="inline-block rounded-full border border-cyan-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
            Dashboard
          </p>
          <h2 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
            Welcome to your inventory dashboard.
          </h2>
          <p className="max-w-3xl text-sm text-slate-600 sm:text-base">
            Track stock, monitor sales, and generate invoices with a smooth and professional workflow.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to={ROUTES.addProduct}
              className="rounded-2xl border border-cyan-200 bg-white px-4 py-3 text-center text-sm font-semibold text-cyan-700 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Add Product
            </Link>
            <Link
              to={ROUTES.products}
              className="rounded-2xl border border-cyan-200 bg-white px-4 py-3 text-center text-sm font-semibold text-cyan-700 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Manage Products
            </Link>
            <Link
              to={ROUTES.scan}
              className="rounded-2xl border border-cyan-200 bg-white px-4 py-3 text-center text-sm font-semibold text-cyan-700 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Scan Products
            </Link>
            <Link
              to={ROUTES.orders}
              className="rounded-2xl border border-cyan-200 bg-white px-4 py-3 text-center text-sm font-semibold text-cyan-700 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Order History
            </Link>
          </div>
        </div>
      </Motion.section>

      <Panel title="KPI Overview" subtitle="Live business and inventory summary with visual indicators.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Total Products" value={products.length} icon="📦" bgClass="bg-cyan-50/40" iconClass="bg-cyan-100 text-cyan-700" />
          <StatCard label="Total Stock Units" value={totalUnits} icon="🏷️" bgClass="bg-sky-50/40" iconClass="bg-sky-100 text-sky-700" />
          <StatCard label="Total Stock Value" value={`$${totalStockValue.toFixed(2)}`} icon="💰" bgClass="bg-emerald-50/50" iconClass="bg-emerald-100 text-emerald-700" />
          <StatCard label="Low Stock Count" value={lowStockCount} icon="⚠️" bgClass="bg-rose-50/60" iconClass="bg-rose-100 text-rose-700" />
          <StatCard label="Today's Sales" value={`$${todaySalesTotal.toFixed(2)}`} icon="📈" bgClass="bg-violet-50/50" iconClass="bg-violet-100 text-violet-700" />
          <StatCard label="Current Cart Total" value={`$${cartTotal.toFixed(2)} (${cartItems.length})`} icon="🛒" bgClass="bg-amber-50/60" iconClass="bg-amber-100 text-amber-700" />
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Panel title="Sales Graph" subtitle="Daily sales movement for the last seven days.">
          <SalesChart orders={orders} />
        </Panel>

        <Panel title="Recently Added Products" subtitle="Last 5 products added to inventory.">
          <div className="space-y-3">
            {recentProducts.length ? (
              recentProducts.map((product) => (
                <article
                  key={product.id}
                  className="flex items-center gap-3 rounded-2xl border border-cyan-100 bg-slate-50 p-3"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">
                      Qty: {product.quantity} | ${Number(product.price).toFixed(2)}
                    </p>
                  </div>
                </article>
              ))
            ) : (
              <p className="text-sm text-slate-500">No recent products available.</p>
            )}
          </div>
        </Panel>
      </div>
    </Motion.div>
  )
}
