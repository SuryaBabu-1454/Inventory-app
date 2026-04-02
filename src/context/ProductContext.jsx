import { useEffect, useReducer, useState } from 'react'
import { productActions, productReducer } from '../reducers/productReducer.js'
import { loadProducts, saveProducts } from '../utils/storage.js'
import { validateProductInput } from '../utils/validation.js'
import { ProductContext } from './product-context.js'
import { generateBarcodeValue, normalizeBarcode } from '../utils/barcode.js'
import { SAMPLE_PRODUCTS } from '../constants/sampleProducts.js'
import { buildAutoProductImageUrl } from '../utils/images.js'

export function ProductProvider({ children }) {
  const [products, dispatch] = useReducer(productReducer, [])
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)

  useEffect(() => {
    let isMounted = true

    const initializeProducts = async () => {
      try {
        const storedProducts = await loadProducts()
        const hydratedProducts = Array.isArray(storedProducts) ? storedProducts : []

        const withShape = hydratedProducts.map((product) => ({
          ...product,
          category: product.category || 'General',
          lowStockThreshold:
            Number.isInteger(product.lowStockThreshold) && product.lowStockThreshold >= 0
              ? product.lowStockThreshold
              : 5,
          image: product.image || buildAutoProductImageUrl(product.name),
        }))

        const mergedWithSamples = [...withShape]
        const existingBarcodes = new Set(
          mergedWithSamples.map((product) => normalizeBarcode(product.barcode)),
        )
        SAMPLE_PRODUCTS.forEach((sample) => {
          const barcode = normalizeBarcode(sample.barcode)
          if (!existingBarcodes.has(barcode)) {
            mergedWithSamples.push(sample)
            existingBarcodes.add(barcode)
          }
        })

        const fallbackProducts = mergedWithSamples.length ? mergedWithSamples : SAMPLE_PRODUCTS
        if (isMounted) {
          dispatch({ type: productActions.hydrate, payload: fallbackProducts })
        }
      } catch (error) {
        alert(error.message || 'Unable to load inventory data.')
      } finally {
        if (isMounted) {
          setIsLoadingProducts(false)
        }
      }
    }

    initializeProducts()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (isLoadingProducts) {
      return
    }

    const syncProducts = async () => {
      try {
        await saveProducts(products)
      } catch (error) {
        alert(error.message || 'Unable to save inventory data.')
      }
    }

    syncProducts()
  }, [products, isLoadingProducts])

  const addProduct = (rawInput) => {
    try {
      const payloadWithImage = {
        ...rawInput,
        image: rawInput?.image?.trim() || buildAutoProductImageUrl(rawInput?.name, rawInput?.category),
      }
      const validation = validateProductInput(payloadWithImage)

      if (!validation.isValid) {
        return { success: false, message: validation.message }
      }

      const duplicate = products.some(
        (product) => normalizeBarcode(product.barcode) === normalizeBarcode(validation.sanitizedValue.barcode),
      )

      if (duplicate) {
        return { success: false, message: 'Barcode already exists. Please use a unique barcode.' }
      }

      dispatch({
        type: productActions.add,
        payload: {
          id: crypto.randomUUID(),
          ...validation.sanitizedValue,
          createdAt: new Date().toISOString(),
        },
      })

      return { success: true, message: 'Product added successfully.' }
    } catch {
      return { success: false, message: 'Unable to add product right now.' }
    }
  }

  const updateProduct = (productId, rawInput) => {
    try {
      const payloadWithImage = {
        ...rawInput,
        image: rawInput?.image?.trim() || buildAutoProductImageUrl(rawInput?.name, rawInput?.category),
      }
      const validation = validateProductInput(payloadWithImage)
      if (!validation.isValid) {
        return { success: false, message: validation.message }
      }

      const duplicate = products.some(
        (product) =>
          product.id !== productId &&
          normalizeBarcode(product.barcode) === normalizeBarcode(validation.sanitizedValue.barcode),
      )
      if (duplicate) {
        return { success: false, message: 'Barcode already exists. Please use a unique barcode.' }
      }

      dispatch({
        type: productActions.update,
        payload: {
          id: productId,
          updates: {
            ...validation.sanitizedValue,
            updatedAt: new Date().toISOString(),
          },
        },
      })
      return { success: true, message: 'Product updated successfully.' }
    } catch {
      return { success: false, message: 'Unable to update product right now.' }
    }
  }

  const removeProduct = (productId) => {
    try {
      dispatch({ type: productActions.remove, payload: productId })
      return { success: true, message: 'Product removed successfully.' }
    } catch {
      return { success: false, message: 'Unable to remove product right now.' }
    }
  }

  const findProductByBarcode = (barcode) => {
    try {
      const normalizedBarcode = normalizeBarcode(barcode)
      if (!normalizedBarcode) {
        return null
      }

      return products.find(
        (product) => normalizeBarcode(product.barcode) === normalizedBarcode,
      )
    } catch {
      return null
    }
  }

  const barcodeExists = (barcode) => {
    try {
      const normalizedBarcode = normalizeBarcode(barcode)
      if (!normalizedBarcode) {
        return false
      }

      return products.some(
        (product) => normalizeBarcode(product.barcode) === normalizedBarcode,
      )
    } catch {
      return false
    }
  }

  const generateUniqueBarcode = () => {
    try {
      let candidate = generateBarcodeValue()
      while (barcodeExists(candidate)) {
        candidate = generateBarcodeValue()
      }
      return { success: true, value: candidate }
    } catch {
      return { success: false, message: 'Unable to generate barcode right now.' }
    }
  }

  const reduceProductQuantities = (cartItems) => {
    try {
      if (!Array.isArray(cartItems) || !cartItems.length) {
        return { success: false, message: 'Cart is empty.' }
      }

      const requestMap = cartItems.reduce((acc, item) => {
        const barcode = normalizeBarcode(item?.barcode)
        const quantity = Number(item?.quantity)
        if (!barcode || !Number.isInteger(quantity) || quantity <= 0) {
          return acc
        }
        acc[barcode] = (acc[barcode] || 0) + quantity
        return acc
      }, {})

      const invalidCodes = Object.keys(requestMap).filter(
        (code) => !products.some((product) => normalizeBarcode(product.barcode) === code),
      )
      if (invalidCodes.length) {
        return { success: false, message: 'Cart contains unknown barcode entries.' }
      }

      const outOfStock = products.some((product) => {
        const barcode = normalizeBarcode(product.barcode)
        const requested = requestMap[barcode] || 0
        return requested > product.quantity
      })
      if (outOfStock) {
        return { success: false, message: 'One or more products exceed available stock.' }
      }

      dispatch({
        type: productActions.reduceByCart,
        payload: cartItems,
      })
      return { success: true }
    } catch {
      return { success: false, message: 'Unable to update stock quantities.' }
    }
  }

  const replaceProducts = (nextProducts) => {
    try {
      const normalized = Array.isArray(nextProducts)
        ? nextProducts.map((product) => ({
            ...product,
            id: product.id || crypto.randomUUID(),
            category: product.category || 'General',
            lowStockThreshold:
              Number.isInteger(product.lowStockThreshold) && product.lowStockThreshold >= 0
                ? product.lowStockThreshold
                : 5,
            image: product.image || buildAutoProductImageUrl(product.name, product.category),
          }))
        : []
      dispatch({ type: productActions.replaceAll, payload: normalized })
      return { success: true }
    } catch {
      return { success: false, message: 'Unable to import backup products.' }
    }
  }

  return (
    <ProductContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        removeProduct,
        replaceProducts,
        barcodeExists,
        generateUniqueBarcode,
        findProductByBarcode,
        reduceProductQuantities,
        isLoadingProducts,
      }}
    >
      {children}
    </ProductContext.Provider>
  )
}
