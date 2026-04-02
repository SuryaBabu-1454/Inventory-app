import { normalizeBarcode } from '../utils/barcode.js'

const PRODUCT_ACTIONS = {
  hydrate: 'products/hydrate',
  add: 'products/add',
  update: 'products/update',
  remove: 'products/remove',
  replaceAll: 'products/replace-all',
  reduceByCart: 'products/reduceByCart',
}

export function productReducer(state, action) {
  switch (action.type) {
    case PRODUCT_ACTIONS.hydrate:
      return Array.isArray(action.payload) ? action.payload : []

    case PRODUCT_ACTIONS.add:
      return [...state, action.payload]

    case PRODUCT_ACTIONS.update:
      return state.map((product) =>
        product.id === action.payload.id ? { ...product, ...action.payload.updates } : product,
      )

    case PRODUCT_ACTIONS.remove:
      return state.filter((product) => product.id !== action.payload)

    case PRODUCT_ACTIONS.replaceAll:
      return Array.isArray(action.payload) ? action.payload : state

    case PRODUCT_ACTIONS.reduceByCart: {
      const cartItems = Array.isArray(action.payload) ? action.payload : []
      if (!cartItems.length) {
        return state
      }

      const quantityMap = cartItems.reduce((acc, item) => {
        const barcode = normalizeBarcode(item?.barcode)
        const quantity = Number(item?.quantity)
        if (!barcode || !Number.isInteger(quantity) || quantity <= 0) {
          return acc
        }
        acc[barcode] = (acc[barcode] || 0) + quantity
        return acc
      }, {})

      return state.map((product) => {
        const used = quantityMap[normalizeBarcode(product.barcode)] || 0
        if (!used) {
          return product
        }
        return {
          ...product,
          quantity: Math.max(0, product.quantity - used),
        }
      })
    }

    default:
      return state
  }
}

export const productActions = PRODUCT_ACTIONS
