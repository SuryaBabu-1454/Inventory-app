import { useEffect, useMemo, useReducer, useState } from 'react'
import { OrdersContext } from './orders-context.js'
import { loadOrders, saveOrders } from '../utils/storage.js'
import { orderActions, orderReducer } from '../reducers/orderReducer.js'

export function OrdersProvider({ children }) {
  const [orders, dispatch] = useReducer(orderReducer, [])
  const [isLoadingOrders, setIsLoadingOrders] = useState(true)

  useEffect(() => {
    let isMounted = true

    const initializeOrders = async () => {
      try {
        const storedOrders = await loadOrders()
        if (isMounted) {
          dispatch({ type: orderActions.hydrate, payload: storedOrders })
        }
      } catch (error) {
        alert(error.message || 'Unable to load order history.')
      } finally {
        if (isMounted) {
          setIsLoadingOrders(false)
        }
      }
    }

    initializeOrders()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (isLoadingOrders) {
      return
    }

    const syncOrders = async () => {
      try {
        await saveOrders(orders)
      } catch (error) {
        alert(error.message || 'Unable to save order history.')
      }
    }

    syncOrders()
  }, [orders, isLoadingOrders])

  const createOrder = (payload) => {
    try {
      const items = Array.isArray(payload?.items) ? payload.items : []
      if (!items.length) {
        return { success: false, message: 'Cannot create order for empty cart.' }
      }

      const total = Number(payload?.total)
      if (Number.isNaN(total) || total <= 0) {
        return { success: false, message: 'Order total is invalid.' }
      }

      const nextOrder = {
        id: crypto.randomUUID(),
        customerName: String(payload?.customerName || '').trim(),
        customerPhone: String(payload?.customerPhone || '').trim(),
        items: items.map((item) => ({
          name: item.name,
          barcode: item.barcode,
          quantity: Number(item.quantity),
          price: Number(item.price),
          category: item.category || 'General',
        })),
        subtotal: Number(payload?.subtotal || total),
        discount: Number(payload?.discount || 0),
        gstRate: Number(payload?.gstRate || 0),
        gstAmount: Number(payload?.gstAmount || 0),
        finalTotal: Number(payload?.finalTotal || total),
        total: Number(payload?.finalTotal || total),
        createdAt: new Date().toISOString(),
      }

      dispatch({ type: orderActions.add, payload: nextOrder })
      return { success: true, order: nextOrder }
    } catch {
      return { success: false, message: 'Unable to save order.' }
    }
  }

  const replaceOrders = (nextOrders) => {
    const normalized = Array.isArray(nextOrders)
      ? nextOrders.map((order) => ({
          ...order,
          id: order.id || crypto.randomUUID(),
          customerName: String(order.customerName || '').trim(),
          customerPhone: String(order.customerPhone || '').trim(),
          items: Array.isArray(order.items) ? order.items : [],
          total: Number(order.total || 0),
          createdAt: order.createdAt || new Date().toISOString(),
        }))
      : []
    dispatch({ type: orderActions.replaceAll, payload: normalized })
  }

  const todaySalesTotal = useMemo(() => {
    const today = new Date().toDateString()
    return orders.reduce((sum, order) => {
      if (new Date(order.createdAt).toDateString() !== today) {
        return sum
      }
      return sum + Number(order.total || 0)
    }, 0)
  }, [orders])

  return (
    <OrdersContext.Provider
      value={{
        orders,
        createOrder,
        replaceOrders,
        isLoadingOrders,
        todaySalesTotal,
      }}
    >
      {children}
    </OrdersContext.Provider>
  )
}
