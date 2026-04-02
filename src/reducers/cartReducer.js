import { normalizeBarcode } from '../utils/barcode.js'

const CART_ACTIONS = {
  addOrIncrease: 'cart/add-or-increase',
  setQuantity: 'cart/set-quantity',
  remove: 'cart/remove',
  clear: 'cart/clear',
}

export function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.addOrIncrease: {
      const incomingProduct = action.payload
      const barcode = normalizeBarcode(incomingProduct?.barcode)
      if (!barcode) {
        return state
      }

      const existingItem = state.find((item) => normalizeBarcode(item.barcode) === barcode)

      if (!existingItem) {
        return [...state, { ...incomingProduct, quantity: 1 }]
      }

      return state.map((item) =>
        normalizeBarcode(item.barcode) === barcode
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      )
    }

    case CART_ACTIONS.remove:
      return state.filter(
        (item) => normalizeBarcode(item.barcode) !== normalizeBarcode(action.payload),
      )

    case CART_ACTIONS.setQuantity:
      return state
        .map((item) =>
          normalizeBarcode(item.barcode) === normalizeBarcode(action.payload.barcode)
            ? { ...item, quantity: action.payload.quantity }
            : item,
        )
        .filter((item) => item.quantity > 0)

    case CART_ACTIONS.clear:
      return []

    default:
      return state
  }
}

export const cartActions = CART_ACTIONS
