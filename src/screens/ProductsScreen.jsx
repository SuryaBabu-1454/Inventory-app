import { useMemo, useState } from 'react'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useProducts } from '../context/useProducts.js'
import { Panel } from '../components/ui/Panel.jsx'
import { TextInput } from '../components/ui/TextInput.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Message } from '../components/ui/Message.jsx'
import { ProductImage } from '../components/ui/ProductImage.jsx'
import { exportProductsExcel, exportProductsPdf } from '../utils/export.js'

const initialEditState = {
  name: '',
  barcode: '',
  category: '',
  price: '',
  quantity: '',
  lowStockThreshold: '',
  image: '',
}

function getBadgeMeta(product) {
  if (product.quantity <= 0) {
    return { label: 'Out of Stock', className: 'bg-slate-200 text-slate-700 border-slate-300' }
  }
  if (product.quantity <= (product.lowStockThreshold ?? 5)) {
    return { label: 'Low Stock', className: 'bg-red-100 text-red-700 border-red-200' }
  }
  return { label: 'In Stock', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
}

function ProductModal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
      <Motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        className="w-full max-w-2xl rounded-3xl border border-cyan-100 bg-white p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-cyan-100 px-2 py-1 text-xs font-semibold text-cyan-700 hover:bg-cyan-50"
          >
            Close
          </button>
        </div>
        {children}
      </Motion.div>
    </div>
  )
}

export function ProductsScreen() {
  const { products, updateProduct, removeProduct } = useProducts()
  const reducedMotion = useReducedMotion()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [feedback, setFeedback] = useState({ type: 'info', text: '' })
  const [editingProduct, setEditingProduct] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editState, setEditState] = useState(initialEditState)

  const categories = useMemo(
    () => Array.from(new Set(products.map((product) => product.category || 'General'))).sort(),
    [products],
  )

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return products.filter((product) => {
      const qty = Number(product.quantity || 0)
      const threshold = Number(product.lowStockThreshold ?? 5)
      const price = Number(product.price || 0)
      const matchesQuery = normalizedQuery ? product.name.toLowerCase().includes(normalizedQuery) : true
      const matchesCategory =
        categoryFilter === 'all' ? true : (product.category || 'General') === categoryFilter
      const matchesFilter =
        filter === 'all'
          ? true
          : filter === 'low-stock'
            ? qty <= threshold
            : filter === 'high-stock'
              ? qty > threshold
              : filter === 'low-price'
                ? price < 500
                : filter === 'high-price'
                  ? price >= 500
                  : true

      return matchesQuery && matchesCategory && matchesFilter
    })
  }, [products, query, categoryFilter, filter])

  const handleEditStart = (product) => {
    setEditingProduct(product)
    setEditState({
      name: product.name,
      barcode: product.barcode,
      category: product.category || 'General',
      price: String(product.price),
      quantity: String(product.quantity),
      lowStockThreshold: String(product.lowStockThreshold ?? 5),
      image: product.image || '',
    })
  }

  const handleEditSave = (event) => {
    event.preventDefault()
    if (!editingProduct) {
      return
    }

    const result = updateProduct(editingProduct.id, editState)
    setFeedback({ type: result.success ? 'success' : 'error', text: result.message })
    if (result.success) {
      setEditingProduct(null)
      setEditState(initialEditState)
    }
  }

  const handleEditImageFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setEditState((prev) => ({ ...prev, image: String(reader.result || '') }))
    }
    reader.readAsDataURL(file)
  }

  const handleDeleteConfirm = () => {
    if (!deleteTarget) {
      return
    }

    const result = removeProduct(deleteTarget.id)
    setFeedback({ type: result.success ? 'success' : 'error', text: result.message })
    setDeleteTarget(null)
  }

  return (
    <Motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6"
    >
      <Panel title="Products" subtitle="Search, filter, update, remove, and export your inventory.">
        <div className="grid gap-3 md:grid-cols-4">
          <TextInput
            label="Search by Product Name"
            name="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search product..."
          />
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Filter</span>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="w-full rounded-2xl border border-cyan-100 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200/70"
            >
              <option value="all">All</option>
              <option value="low-stock">Low stock</option>
              <option value="high-stock">High stock</option>
              <option value="low-price">Low price</option>
              <option value="high-price">High price</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full rounded-2xl border border-cyan-100 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200/70"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2 self-end">
            <button
              type="button"
              onClick={() => exportProductsExcel(products)}
              className="rounded-xl border border-cyan-200 px-3 py-3 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              Excel
            </button>
            <button
              type="button"
              onClick={() => exportProductsPdf(products)}
              className="rounded-xl border border-cyan-200 px-3 py-3 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              PDF
            </button>
          </div>
        </div>

        <div className="mt-4">
          <Message type={feedback.type} text={feedback.text} />
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {filteredProducts.map((product) => {
          const badge = getBadgeMeta(product)
          return (
            <article
              key={product.id}
              className="overflow-hidden rounded-3xl border border-cyan-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-cyan-100"
            >
              <div className="relative">
                <ProductImage
                  src={product.image}
                  name={product.name}
                  category={product.category}
                  alt={product.name}
                  className="h-40 w-full object-cover"
                />
                <span
                  className={`absolute bottom-2 right-2 rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-sm ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
              <div className="space-y-2 p-4">
                <div className="space-y-1">
                  <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-slate-900 md:text-base">
                    {product.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Barcode:</span> {product.barcode}
                </p>
                <p className="text-xs text-slate-600">Category: {product.category || 'General'}</p>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">Price:</span>{' '}
                  ${Number(product.price).toFixed(2)}{' '}
                  <span className="mx-2 text-slate-400">|</span>
                  <span className="font-semibold text-slate-700">Qty:</span> {product.quantity}
                </p>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleEditStart(product)}
                    className="rounded-xl border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50"
                  >
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(product)}
                    className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {!filteredProducts.length ? (
        <Panel title="No products match your filters">
          <p className="text-sm text-slate-500">Try changing search or filter options.</p>
        </Panel>
      ) : null}

      <AnimatePresence>
        {editingProduct ? (
          <ProductModal title="Update Product" onClose={() => setEditingProduct(null)}>
            <form onSubmit={handleEditSave} className="grid gap-3 md:grid-cols-2">
              <TextInput
                label="Product Name"
                name="name"
                value={editState.name}
                onChange={(event) => setEditState((prev) => ({ ...prev, name: event.target.value }))}
                required
              />
              <TextInput
                label="Barcode"
                name="barcode"
                value={editState.barcode}
                onChange={(event) => setEditState((prev) => ({ ...prev, barcode: event.target.value }))}
                required
              />
              <TextInput
                label="Category"
                name="category"
                value={editState.category}
                onChange={(event) => setEditState((prev) => ({ ...prev, category: event.target.value }))}
                required
              />
              <TextInput
                label="Price"
                name="price"
                type="number"
                value={editState.price}
                onChange={(event) => setEditState((prev) => ({ ...prev, price: event.target.value }))}
                required
              />
              <TextInput
                label="Quantity"
                name="quantity"
                type="number"
                value={editState.quantity}
                onChange={(event) => setEditState((prev) => ({ ...prev, quantity: event.target.value }))}
                required
              />
              <TextInput
                label="Low Stock Threshold"
                name="lowStockThreshold"
                type="number"
                value={editState.lowStockThreshold}
                onChange={(event) =>
                  setEditState((prev) => ({ ...prev, lowStockThreshold: event.target.value }))
                }
                required
              />
              <div className="md:col-span-2">
                <div className="flex flex-wrap gap-2">
                  <label className="cursor-pointer rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100">
                    Upload Image
                    <input type="file" accept="image/*" onChange={handleEditImageFile} className="hidden" />
                  </label>
                  <label className="cursor-pointer rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100">
                    Capture Image
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleEditImageFile}
                      className="hidden"
                    />
                  </label>
                </div>
                {editState.image ? (
                  <img
                    src={editState.image}
                    alt="Product preview"
                    className="mt-2 h-32 w-44 rounded-xl border border-cyan-100 object-cover"
                  />
                ) : null}
              </div>
              <div className="mt-1 flex gap-2 md:col-span-2">
                <Button type="submit">Save Update</Button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-2xl border border-cyan-200 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </ProductModal>
        ) : null}

        {deleteTarget ? (
          <ProductModal title="Confirm Remove" onClose={() => setDeleteTarget(null)}>
            <p className="text-sm text-slate-600">
              Are you sure you want to remove <span className="font-semibold text-slate-900">{deleteTarget.name}</span>? This action is permanent.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
              >
                Confirm Remove
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-2xl border border-cyan-200 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
              >
                Cancel
              </button>
            </div>
          </ProductModal>
        ) : null}
      </AnimatePresence>
    </Motion.div>
  )
}
