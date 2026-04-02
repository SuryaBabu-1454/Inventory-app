import { STORAGE_KEYS } from '../constants/storageKeys.js'

export async function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.products)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    throw new Error(`Failed to load products: ${error?.message || 'unknown error'}`)
  }
}

export async function saveProducts(products) {
  try {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products))
  } catch (error) {
    throw new Error(`Failed to save products: ${error?.message || 'unknown error'}`)
  }
}

export async function loadOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.orders)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    throw new Error(`Failed to load orders: ${error?.message || 'unknown error'}`)
  }
}

export async function saveOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders))
  } catch (error) {
    throw new Error(`Failed to save orders: ${error?.message || 'unknown error'}`)
  }
}

export async function saveBackupSnapshot(snapshot) {
  try {
    localStorage.setItem(STORAGE_KEYS.backup, JSON.stringify(snapshot))
  } catch (error) {
    throw new Error(`Failed to save backup snapshot: ${error?.message || 'unknown error'}`)
  }
}
