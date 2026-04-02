import { useMemo, useState } from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import { useOrders } from '../context/useOrders.js'
import { Panel } from '../components/ui/Panel.jsx'
import { EmptyState } from '../components/ui/EmptyState.jsx'
import { createWhatsAppInvoiceMessage, downloadInvoicePdf, downloadSalesReportPdf } from '../utils/invoice.js'
import { exportOrdersReportExcel } from '../utils/export.js'

function isWithinPeriod(date, period) {
  const now = new Date()
  const d = new Date(date)

  if (period === 'daily') {
    return d.toDateString() === now.toDateString()
  }

  if (period === 'weekly') {
    const start = new Date(now)
    start.setDate(now.getDate() - 6)
    start.setHours(0, 0, 0, 0)
    return d >= start
  }

  if (period === 'monthly') {
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }

  if (period === 'yearly') {
    return d.getFullYear() === now.getFullYear()
  }

  return true
}

export function OrdersScreen() {
  const { orders } = useOrders()
  const reducedMotion = useReducedMotion()
  const [reportPeriod, setReportPeriod] = useState('daily')

  const filteredOrders = useMemo(
    () => orders.filter((order) => isWithinPeriod(order.createdAt, reportPeriod)),
    [orders, reportPeriod],
  )

  const periodSales = filteredOrders.reduce(
    (sum, order) => sum + Number(order.finalTotal || order.total || 0),
    0,
  )

  const handleWhatsAppShare = (order) => {
    const message = createWhatsAppInvoiceMessage(order)
    const phone = String(order.customerPhone || '').replace(/\D/g, '')
    const url = phone ? `https://wa.me/${phone}?text=${message}` : `https://wa.me/?text=${message}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <Motion.div
      className="space-y-6"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <Panel title="Order History" subtitle="Track invoices, customer details, and period-wise reports.">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Report Period</span>
            <select
              value={reportPeriod}
              onChange={(event) => setReportPeriod(event.target.value)}
              className="rounded-2xl border border-cyan-100 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200/70"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </label>

          <div className="rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm text-slate-700">
            <p>
              Orders: <span className="font-semibold">{filteredOrders.length}</span>
            </p>
            <p>
              Sales: <span className="font-semibold">${periodSales.toFixed(2)}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => downloadSalesReportPdf(filteredOrders, reportPeriod)}
            className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
          >
            Download {reportPeriod} Report PDF
          </button>
          <button
            type="button"
            onClick={() => exportOrdersReportExcel(filteredOrders, reportPeriod)}
            className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
          >
            Download {reportPeriod} Report Excel
          </button>
        </div>
      </Panel>

      <Panel
        title="Billing Records"
        subtitle="Order ID, items, customer details, totals, invoice PDF, and WhatsApp sharing."
      >
        {!filteredOrders.length ? (
          <EmptyState
            title="No orders for selected period"
            description="Complete checkout from cart to generate billing records."
          />
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-cyan-100 bg-slate-50 p-4">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">Order ID: {order.id}</p>
                    <p className="text-sm text-slate-600">{new Date(order.createdAt).toLocaleString()}</p>
                    <p className="text-sm text-slate-700">
                      Customer: <span className="font-semibold">{order.customerName || 'Walk-in'}</span>
                    </p>
                    <p className="text-sm text-slate-700">
                      Number: <span className="font-semibold">{order.customerPhone || 'Not Provided'}</span>
                    </p>
                    <p className="text-sm text-slate-700">
                      Items: {order.items.length} | Final Total: ${Number(order.finalTotal || order.total).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadInvoicePdf(order)}
                      className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
                    >
                      Invoice PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleWhatsAppShare(order)}
                      className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
                    >
                      Share WhatsApp
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </Motion.div>
  )
}
