import { ProductProvider } from './ProductContext.jsx'
import { CartProvider } from './CartContext.jsx'
import { OrdersProvider } from './OrdersContext.jsx'

export function AppProvider({ children }) {
  return (
    <OrdersProvider>
      <ProductProvider>
        <CartProvider>{children}</CartProvider>
      </ProductProvider>
    </OrdersProvider>
  )
}
