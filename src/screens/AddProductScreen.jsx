import { useState } from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import { useProducts } from '../context/useProducts.js'
import { Panel } from '../components/ui/Panel.jsx'
import { TextInput } from '../components/ui/TextInput.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Message } from '../components/ui/Message.jsx'

const initialFormState = {
  name: '',
  price: '',
  quantity: '',
  barcode: '',
  category: '',
  lowStockThreshold: '5',
  image: '',
}

export function AddProductScreen() {
  const { addProduct, generateUniqueBarcode, products } = useProducts()
  const [formState, setFormState] = useState(initialFormState)
  const [feedback, setFeedback] = useState({ type: 'info', text: '' })
  const reducedMotion = useReducedMotion()

  const handleChange = (event) => {
    setFormState((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    try {
      const result = addProduct(formState)
      setFeedback({ type: result.success ? 'success' : 'error', text: result.message })

      if (result.success) {
        setFormState(initialFormState)
      }
    } catch {
      setFeedback({ type: 'error', text: 'Something went wrong while adding the product.' })
    }
  }

  const handleGenerateBarcode = () => {
    try {
      const result = generateUniqueBarcode()
      if (!result.success) {
        setFeedback({ type: 'error', text: result.message })
        return
      }

      setFormState((current) => ({ ...current, barcode: result.value }))
      setFeedback({ type: 'success', text: 'Unique barcode generated.' })
    } catch {
      setFeedback({ type: 'error', text: 'Unable to generate barcode.' })
    }
  }

  const handleImageFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setFormState((current) => ({ ...current, image: String(reader.result || '') }))
    }
    reader.readAsDataURL(file)
  }

  return (
    <Motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6"
    >
      <Panel
        title="Add Product"
        subtitle="Upload/capture product image. If not provided, image will auto-generate from product name."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Product Name"
              name="name"
              value={formState.name}
              onChange={handleChange}
              placeholder="Mobile"
              required
            />
            <TextInput
              label="Category"
              name="category"
              value={formState.category}
              onChange={handleChange}
              placeholder="Electronics"
              required
            />

            <div>
              <TextInput
                label="Barcode / QR"
                name="barcode"
                value={formState.barcode}
                onChange={handleChange}
                placeholder="PRD-AB12-KLM789"
                required
              />
              <button
                type="button"
                onClick={handleGenerateBarcode}
                className="mt-2 rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100"
              >
                Generate Barcode
              </button>
            </div>

            <TextInput
              label="Price"
              name="price"
              type="number"
              value={formState.price}
              onChange={handleChange}
              placeholder="250"
              required
            />

            <TextInput
              label="Quantity"
              name="quantity"
              type="number"
              value={formState.quantity}
              onChange={handleChange}
              placeholder="10"
              required
            />

            <TextInput
              label="Low Stock Threshold"
              name="lowStockThreshold"
              type="number"
              value={formState.lowStockThreshold}
              onChange={handleChange}
              placeholder="5"
              required
            />

            <div className="space-y-2 sm:col-span-2">
              <p className="text-sm font-medium text-slate-700">Product Image</p>
              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100">
                  Upload Image
                  <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                </label>
                <label className="cursor-pointer rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100">
                  Capture Image
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                </label>
              </div>

              {formState.image ? (
                <img
                  src={formState.image}
                  alt="Product preview"
                  className="h-32 w-full rounded-2xl border border-cyan-100 object-cover sm:w-72"
                />
              ) : (
                <p className="text-xs text-slate-500">
                  No image selected. App will auto-fetch an image using the product name.
                </p>
              )}
            </div>
          </div>

          <Message type={feedback.type} text={feedback.text} />
          <Button type="submit">Save Product</Button>
        </form>
      </Panel>

      <Panel title="Recently Saved" subtitle="Quick preview of latest products.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...products]
            .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
            .slice(0, 6)
            .map((product) => (
              <article key={product.id} className="rounded-2xl border border-cyan-100 bg-slate-50 p-3">
                <div className="flex items-center gap-3">
                  <img src={product.image} alt={product.name} className="h-12 w-12 rounded-xl object-cover" />
                  <div>
                    <p className="font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">{product.category}</p>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-600">${product.price.toFixed(2)} | Qty: {product.quantity}</p>
              </article>
            ))}
        </div>
      </Panel>
    </Motion.div>
  )
}
