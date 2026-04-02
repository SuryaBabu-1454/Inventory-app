import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import { useProducts } from '../context/useProducts.js'
import { useCart } from '../context/useCart.js'
import { BarcodeScanner } from '../components/scanner/BarcodeScanner.jsx'
import { Message } from '../components/ui/Message.jsx'
import { Panel } from '../components/ui/Panel.jsx'
import { ROUTES } from '../constants/routes.js'
import { normalizeBarcode } from '../utils/barcode.js'

export function ScanScreen() {
  const { findProductByBarcode } = useProducts()
  const { addToCart, cartItems, setCartItemQuantity } = useCart()
  const reducedMotion = useReducedMotion()
  const [feedback, setFeedback] = useState({
    type: 'info',
    text: 'Scan or type barcode. Product will be auto-added to cart with quantity 1.',
  })
  const [lastAdded, setLastAdded] = useState(null)
  const [recentAdded, setRecentAdded] = useState([])

  const cartMap = useMemo(() => {
    return cartItems.reduce((acc, item) => {
      acc[normalizeBarcode(item.barcode)] = item
      return acc
    }, {})
  }, [cartItems])

  const pushRecent = (product, quantityInCart) => {
    setRecentAdded((prev) => {
      const nextItem = {
        id: `${product.id}-${Date.now()}`,
        name: product.name,
        barcode: product.barcode,
        image: product.image,
        balanceQuantity: product.quantity,
        quantityInCart,
      }
      return [nextItem, ...prev].slice(0, 8)
    })
  }

  const handleDetected = useCallback(
    (barcode, source = 'camera') => {
      try {
        const product = findProductByBarcode(barcode)
        if (!product) {
          setFeedback({
            type: 'error',
            text:
              source === 'manual'
                ? 'Unknown barcode. Please verify and try again.'
                : 'Scanned code not found in products.',
          })
          return
        }

        if (product.quantity <= 0) {
          setFeedback({ type: 'error', text: `${product.name} is out of stock.` })
          return
        }

        const normalized = normalizeBarcode(product.barcode)
        const existingQty = Number(cartMap[normalized]?.quantity || 0)
        const available = Number(product.quantity) - existingQty
        if (available <= 0) {
          setFeedback({ type: 'error', text: `Only ${product.quantity} item(s) available for ${product.name}.` })
          return
        }

        const result = addToCart(product, product.quantity, 1)
        if (!result.success) {
          setFeedback({ type: 'error', text: result.message })
          return
        }

        const quantityInCart = existingQty + 1
        const payload = {
          ...product,
          quantityInCart,
        }
        setLastAdded(payload)
        pushRecent(product, quantityInCart)
        setFeedback({
          type: 'success',
          text: `${product.name} added to cart automatically. Quantity in cart: ${quantityInCart}.`,
        })
      } catch {
        setFeedback({ type: 'error', text: 'Unable to process barcode.' })
      }
    },
    [addToCart, cartMap, findProductByBarcode],
  )

  const adjustLastAddedQuantity = (direction) => {
    if (!lastAdded) {
      return
    }

    const normalized = normalizeBarcode(lastAdded.barcode)
    const currentQty = Number(cartMap[normalized]?.quantity || 0)
    const max = Number(lastAdded.quantity || 0)
    const next = direction === 'inc' ? currentQty + 1 : currentQty - 1
    const result = setCartItemQuantity(lastAdded.barcode, next, max)

    if (!result.success) {
      setFeedback({ type: 'error', text: result.message || 'Unable to update quantity.' })
      return
    }

    const updatedQty = Math.max(0, next)
    setLastAdded((prev) => (prev ? { ...prev, quantityInCart: updatedQty } : prev))
    setFeedback({ type: 'success', text: `Updated quantity in cart: ${updatedQty}.` })
  }

  const activeLast =
    lastAdded && cartMap[normalizeBarcode(lastAdded.barcode)]
      ? { ...lastAdded, quantityInCart: cartMap[normalizeBarcode(lastAdded.barcode)].quantity }
      : lastAdded

  return (
    <Motion.div
      className="space-y-6"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <Panel
        title="Scan Products"
        subtitle="Left: camera/manual scan input. Right: latest auto-added product and recent added list."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <BarcodeScanner onDetected={handleDetected} />
            <Message type={feedback.type} text={feedback.text} />
          </div>

          <div className="space-y-4 rounded-2xl border border-cyan-100 bg-slate-50 p-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Last Added Product</h3>
              {!activeLast ? (
                <p className="mt-2 text-sm text-slate-500">No product added yet. Scan to start.</p>
              ) : (
                <div className="mt-3 space-y-3 rounded-2xl border border-cyan-100 bg-white p-3">
                  <div className="flex items-center gap-3">
                    <img src={activeLast.image} alt={activeLast.name} className="h-16 w-16 rounded-xl object-cover" />
                    <div>
                      <p className="font-semibold text-slate-900">{activeLast.name}</p>
                      <p className="text-xs text-slate-500">Barcode: {activeLast.barcode}</p>
                      <p className="text-xs text-cyan-700">Available stock: {activeLast.quantity}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustLastAddedQuantity('dec')}
                      className="h-9 w-9 rounded-lg border border-cyan-200 text-lg font-semibold text-cyan-700 hover:bg-cyan-50"
                    >
                      -
                    </button>
                    <div className="min-w-[44px] rounded-lg border border-cyan-100 bg-slate-50 px-2 py-1 text-center text-sm font-semibold text-slate-900">
                      {activeLast.quantityInCart || 0}
                    </div>
                    <button
                      type="button"
                      onClick={() => adjustLastAddedQuantity('inc')}
                      className="h-9 w-9 rounded-lg border border-cyan-200 text-lg font-semibold text-cyan-700 hover:bg-cyan-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-800">Recently Added (Latest First)</h4>
              <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
                {recentAdded.length ? (
                  recentAdded.map((item) => (
                    <article key={item.id} className="flex items-center gap-2 rounded-xl border border-cyan-100 bg-white p-2">
                      <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">{item.name}</p>
                        <p className="text-[11px] text-slate-500">
                          Cart Qty: {item.quantityInCart} | Stock: {item.balanceQuantity}
                        </p>
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No recent scan entries yet.</p>
                )}
              </div>
            </div>

            <Link
              to={ROUTES.cart}
              className="inline-flex rounded-2xl border border-cyan-200 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              Go to Cart
            </Link>
          </div>
        </div>
      </Panel>
    </Motion.div>
  )
}
