import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useCart } from '../context/useCart.js'
import { useProducts } from '../context/useProducts.js'
import { useOrders } from '../context/useOrders.js'
import { Panel } from '../components/ui/Panel.jsx'
import { EmptyState } from '../components/ui/EmptyState.jsx'
import { Message } from '../components/ui/Message.jsx'
import { TextInput } from '../components/ui/TextInput.jsx'
import { Button } from '../components/ui/Button.jsx'
import {
  createInvoicePreviewUrl,
  createWhatsAppInvoiceMessage,
  downloadInvoicePdf,
  shareInvoicePdf,
} from '../utils/invoice.js'
import { normalizeBarcode } from '../utils/barcode.js'
import { ROUTES } from '../constants/routes.js'

function ConfirmModal({ onCancel, onConfirm, finalTotal }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
      <Motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        className="w-full max-w-md rounded-3xl border border-cyan-100 bg-white p-5 shadow-2xl"
      >
        <h3 className="text-lg font-semibold text-slate-900">Confirm Checkout</h3>
        <p className="mt-2 text-sm text-slate-600">
          Final payable amount is <span className="font-semibold text-slate-900">${finalTotal.toFixed(2)}</span>.
          Confirm to generate invoice and continue with WhatsApp sharing.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-2xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-cyan-200 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
          >
            Cancel
          </button>
        </div>
      </Motion.div>
    </div>
  )
}

function InvoicePreviewModal({ previewUrl, onClose, onDone, onSendWhatsApp, canSendWhatsApp }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
      <Motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        className="h-[90vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-cyan-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-cyan-100 p-3">
          <h3 className="text-sm font-semibold text-slate-900">Invoice Preview</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-cyan-200 px-3 py-1.5 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
          >
            Close Preview
          </button>
        </div>
        <div className="h-[calc(90vh-122px)] w-full bg-slate-100">
          <object data={previewUrl} type="application/pdf" className="h-full w-full">
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="text-sm text-slate-600">PDF preview could not load in this browser.</p>
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
              >
                Open Invoice in New Tab
              </a>
            </div>
          </object>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-cyan-100 p-3">
          <button
            type="button"
            onClick={onSendWhatsApp}
            disabled={!canSendWhatsApp}
            className="rounded-xl bg-cyan-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send WhatsApp
          </button>
          <button
            type="button"
            onClick={onDone}
            className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
          >
            Done
          </button>
        </div>
      </Motion.div>
    </div>
  )
}

function DonePromptModal({ onYes, onNo }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/35 p-4">
      <Motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        className="w-full max-w-md rounded-3xl border border-cyan-100 bg-white p-5 shadow-2xl"
      >
        <h3 className="text-lg font-semibold text-slate-900">Send Invoice to WhatsApp?</h3>
        <p className="mt-2 text-sm text-slate-600">
          A number is available. Do you want to send this invoice on WhatsApp now?
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onYes}
            className="rounded-2xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500"
          >
            Yes
          </button>
          <button
            type="button"
            onClick={onNo}
            className="rounded-2xl border border-cyan-200 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
          >
            No
          </button>
        </div>
      </Motion.div>
    </div>
  )
}

export function CartScreen() {
  const { cartItems, removeFromCart, clearCart, cartTotal, setCartItemQuantity } = useCart()
  const { products, reduceProductQuantities } = useProducts()
  const { createOrder } = useOrders()
  const [feedback, setFeedback] = useState({ type: 'info', text: '' })
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [discount, setDiscount] = useState('0')
  const [gstRate, setGstRate] = useState('18')
  const [showConfirm, setShowConfirm] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [showDonePrompt, setShowDonePrompt] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
  const [lastOrder, setLastOrder] = useState(null)
  const reducedMotion = useReducedMotion()
  const navigate = useNavigate()

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const stockByBarcode = useMemo(() => {
    return products.reduce((acc, product) => {
      acc[normalizeBarcode(product.barcode)] = product.quantity
      return acc
    }, {})
  }, [products])

  const subtotal = Number(cartTotal || 0)
  const parsedDiscount = Math.max(0, Number(discount || 0))
  const effectiveDiscount = Math.min(parsedDiscount, subtotal)
  const taxable = Math.max(0, subtotal - effectiveDiscount)
  const parsedGstRate = Math.max(0, Number(gstRate || 0))
  const gstAmount = (taxable * parsedGstRate) / 100
  const finalTotal = taxable + gstAmount

  const changeQuantity = (item, direction) => {
    const current = Number(item.quantity)
    const max = Number(stockByBarcode[item.barcode] || 0)
    const next = direction === 'inc' ? current + 1 : current - 1
    const result = setCartItemQuantity(item.barcode, next, max)
    if (!result.success && result.message) {
      setFeedback({ type: 'error', text: result.message })
    }
  }

  const handleCheckoutConfirmed = async () => {
    try {
      const stockResult = reduceProductQuantities(cartItems)
      if (!stockResult.success) {
        setFeedback({ type: 'error', text: stockResult.message || 'Checkout failed.' })
        setShowConfirm(false)
        return
      }

      const orderResult = createOrder({
        items: cartItems,
        total: finalTotal,
        subtotal,
        discount: effectiveDiscount,
        gstRate: parsedGstRate,
        gstAmount,
        finalTotal,
        customerName,
        customerPhone,
      })

      if (!orderResult.success) {
        setFeedback({ type: 'error', text: orderResult.message || 'Order save failed.' })
        setShowConfirm(false)
        return
      }

      clearCart()
      setShowConfirm(false)
      setLastOrder(orderResult.order)
      const nextPreviewUrl = createInvoicePreviewUrl(orderResult.order)
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      setPreviewUrl(nextPreviewUrl)
      setShowPreview(true)
      setFeedback({
        type: 'success',
        text: 'Checkout complete. Preview invoice and send on WhatsApp if phone number is provided.',
      })
    } catch {
      setFeedback({ type: 'error', text: 'Unable to checkout right now.' })
      setShowConfirm(false)
    }
  }

  const openInvoicePreview = () => {
    if (!lastOrder) {
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    const nextPreviewUrl = createInvoicePreviewUrl(lastOrder)
    setPreviewUrl(nextPreviewUrl)
    setShowPreview(true)
  }

  const getSanitizedPhone = () => customerPhone.replace(/\D/g, '')
  const canSendWhatsApp = Boolean(getSanitizedPhone())

  const handleSendWhatsApp = async () => {
    if (!lastOrder) {
      return
    }

    if (!canSendWhatsApp) {
      setFeedback({
        type: 'error',
        text: 'Provide a valid WhatsApp number to send invoice.',
      })
      return
    }

    const shareResult = await shareInvoicePdf(lastOrder)
    if (shareResult.success) {
      setFeedback({
        type: 'success',
        text: 'Share opened. Select WhatsApp and send invoice PDF.',
      })
      return
    }

    downloadInvoicePdf(lastOrder)
    const message = createWhatsAppInvoiceMessage(lastOrder)
    const phone = getSanitizedPhone()
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer')
    setFeedback({
      type: 'success',
      text: 'Invoice downloaded and WhatsApp message opened.',
    })
  }

  const handleDone = () => {
    if (canSendWhatsApp) {
      setShowDonePrompt(true)
      return
    }

    setShowPreview(false)
    setLastOrder(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl('')
    }
    navigate(ROUTES.home)
  }

  const finalizeAndExit = () => {
    setShowDonePrompt(false)
    setShowPreview(false)
    setLastOrder(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl('')
    }
    navigate(ROUTES.home)
  }

  const handleDoneYesSend = async () => {
    await handleSendWhatsApp()
    finalizeAndExit()
  }

  const handleDoneNoExit = () => {
    finalizeAndExit()
  }

  if (!cartItems.length) {
    return (
      <Motion.div
        className="space-y-4"
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <EmptyState title="Cart is empty" description="Scan products and add quantity to start billing." />
        <Message type={feedback.type} text={feedback.text} />
        {lastOrder ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openInvoicePreview}
              className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              Preview Invoice
            </button>
            <button
              type="button"
              onClick={() => downloadInvoicePdf(lastOrder)}
              className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              Download Last Invoice Again
            </button>
          </div>
        ) : null}

        <AnimatePresence>
          {showPreview && previewUrl ? (
            <InvoicePreviewModal
              previewUrl={previewUrl}
              canSendWhatsApp={canSendWhatsApp}
              onSendWhatsApp={handleSendWhatsApp}
              onDone={handleDone}
              onClose={() => {
                setShowPreview(false)
              }}
            />
          ) : null}
          {showDonePrompt ? (
            <DonePromptModal onYes={handleDoneYesSend} onNo={handleDoneNoExit} />
          ) : null}
        </AnimatePresence>
      </Motion.div>
    )
  }

  return (
    <Motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-4"
    >
      <Panel title="Cart Billing" subtitle="Adjust quantities, apply discount/GST, and generate final invoice.">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextInput
            label="Customer Name"
            name="customerName"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="Customer name"
          />
          <TextInput
            label="WhatsApp Number"
            name="customerPhone"
            value={customerPhone}
            onChange={(event) => setCustomerPhone(event.target.value)}
            placeholder="919876543210"
          />
        </div>

        <div className="mt-5 space-y-3">
          {cartItems.map((item) => {
            const maxStock = Number(stockByBarcode[normalizeBarcode(item.barcode)] || 0)
            return (
              <article key={item.barcode} className="rounded-2xl border border-cyan-100 bg-slate-50 p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold text-slate-900">{item.name}</h3>
                    <p className="text-sm text-slate-600">
                      Available stock: {maxStock} | Unit: ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => changeQuantity(item, 'dec')}
                      className="h-9 w-9 rounded-lg border border-cyan-200 text-lg font-semibold text-cyan-700 hover:bg-cyan-50"
                    >
                      -
                    </button>
                    <div className="min-w-[42px] rounded-lg border border-cyan-100 bg-white px-2 py-1 text-center text-sm font-semibold text-slate-900">
                      {item.quantity}
                    </div>
                    <button
                      type="button"
                      onClick={() => changeQuantity(item, 'inc')}
                      className="h-9 w-9 rounded-lg border border-cyan-200 text-lg font-semibold text-cyan-700 hover:bg-cyan-50"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.barcode)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Line Total: ${(item.quantity * item.price).toFixed(2)}
                </p>
              </article>
            )
          })}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <TextInput
            label="Discount Amount"
            name="discount"
            type="number"
            value={discount}
            onChange={(event) => setDiscount(event.target.value)}
          />
          <TextInput
            label="GST Rate (%)"
            name="gstRate"
            type="number"
            value={gstRate}
            onChange={(event) => setGstRate(event.target.value)}
          />
        </div>

        <div className="mt-5 rounded-2xl border border-cyan-100 bg-cyan-50/50 p-4">
          <p className="text-sm text-slate-700">Subtotal: ${subtotal.toFixed(2)}</p>
          <p className="text-sm text-slate-700">Discount: ${effectiveDiscount.toFixed(2)}</p>
          <p className="text-sm text-slate-700">GST ({parsedGstRate}%): ${gstAmount.toFixed(2)}</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">Final Amount: ${finalTotal.toFixed(2)}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            onClick={() => {
              if (!customerName.trim()) {
                setFeedback({ type: 'error', text: 'Please fill Customer Name before checkout.' })
                return
              }
              setShowConfirm(true)
            }}
          >
            Checkout
          </Button>
          <button
            type="button"
            onClick={() => setFeedback({ type: 'info', text: 'Continue updating cart items.' })}
            className="rounded-2xl border border-cyan-200 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
          >
            Continue Editing
          </button>
        </div>

        <div className="mt-4">
          <Message type={feedback.type} text={feedback.text} />
        </div>

        {lastOrder ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openInvoicePreview}
              className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              Preview Invoice
            </button>
            <button
              type="button"
              onClick={() => downloadInvoicePdf(lastOrder)}
              className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              Download Invoice
            </button>
          </div>
        ) : null}
      </Panel>

      <AnimatePresence>
        {showConfirm ? (
          <ConfirmModal
            finalTotal={finalTotal}
            onCancel={() => setShowConfirm(false)}
            onConfirm={handleCheckoutConfirmed}
          />
        ) : null}
        {showPreview && previewUrl ? (
          <InvoicePreviewModal
            previewUrl={previewUrl}
            canSendWhatsApp={canSendWhatsApp}
            onSendWhatsApp={handleSendWhatsApp}
            onDone={handleDone}
            onClose={() => {
              setShowPreview(false)
            }}
          />
        ) : null}
        {showDonePrompt ? (
          <DonePromptModal onYes={handleDoneYesSend} onNo={handleDoneNoExit} />
        ) : null}
      </AnimatePresence>
    </Motion.div>
  )
}
