import { useMemo, useReducer } from 'react'
import { cartActions, cartReducer } from '../reducers/cartReducer.js'
import { CartContext } from './cart-context.js'
import { normalizeBarcode } from '../utils/barcode.js'

export function CartProvider({ children }) {
  const [cartItems, dispatch] = useReducer(cartReducer, [])

  const addToCart = (product, availableStock, quantityToAdd = 1) => {
    try {
      const normalizedBarcode = normalizeBarcode(product?.barcode)
      if (!normalizedBarcode) {
        return { success: false, message: 'Invalid barcode.' }
      }

      const stock = Number(availableStock)
      if (!Number.isInteger(stock) || stock <= 0) {
        return { success: false, message: 'Out of stock.' }
      }

      const existing = cartItems.find(
        (item) => normalizeBarcode(item.barcode) === normalizedBarcode,
      )
      const currentInCart = existing?.quantity || 0
      const incomingQuantity = Number(quantityToAdd)
      if (!Number.isInteger(incomingQuantity) || incomingQuantity <= 0) {
        return { success: false, message: 'Quantity must be at least 1.' }
      }

      if (currentInCart + incomingQuantity > stock) {
        return { success: false, message: 'Out of stock.' }
      }

      for (let index = 0; index < incomingQuantity; index += 1) {
        dispatch({
          type: cartActions.addOrIncrease,
          payload: {
            id: product.id,
            name: product.name,
            price: product.price,
            barcode: product.barcode,
            category: product.category || 'General',
          },
        })
      }
      return { success: true, message: `${product.name} added to cart.` }
    } catch {
      return { success: false, message: 'Unable to add item to cart.' }
    }
  }

  const removeFromCart = (barcode) => {
    try {
      dispatch({ type: cartActions.remove, payload: barcode })
    } catch {
      alert('Unable to remove item from cart.')
    }
  }

  const clearCart = () => {
    try {
      dispatch({ type: cartActions.clear })
    } catch {
      alert('Unable to clear cart right now.')
    }
  }

  const setCartItemQuantity = (barcode, quantity, maxQuantity) => {
    try {
      const parsedQuantity = Number(quantity)
      const parsedMax = Number(maxQuantity)
      if (!Number.isInteger(parsedQuantity)) {
        return { success: false, message: 'Quantity is invalid.' }
      }

      if (parsedQuantity > parsedMax) {
        return { success: false, message: `Only ${parsedMax} item(s) available in stock.` }
      }

      dispatch({
        type: cartActions.setQuantity,
        payload: { barcode, quantity: parsedQuantity },
      })
      return { success: true }
    } catch {
      return { success: false, message: 'Unable to update quantity.' }
    }
  }

  const cartTotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        cartTotal,
        setCartItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
