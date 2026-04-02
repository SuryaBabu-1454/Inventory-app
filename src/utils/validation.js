export function validateProductInput(input) {
  try {
    const name = input?.name?.trim()
    const barcode = input?.barcode?.trim()
    const category = input?.category?.trim()
    const image = input?.image?.trim() || ''
    const parsedPrice = Number(input?.price)
    const parsedQuantity = Number(input?.quantity)
    const thresholdInput = input?.lowStockThreshold === '' ? 5 : Number(input?.lowStockThreshold)
    const parsedLowStockThreshold = Number(thresholdInput)

    if (!name || !barcode || !category || input?.price === '' || input?.quantity === '') {
      return { isValid: false, message: 'All fields are required.' }
    }

    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      return { isValid: false, message: 'Price must be a valid number greater than 0.' }
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      return { isValid: false, message: 'Quantity must be a whole number (0 or more).' }
    }

    if (!Number.isInteger(parsedLowStockThreshold) || parsedLowStockThreshold < 0) {
      return { isValid: false, message: 'Low stock threshold must be a whole number (0 or more).' }
    }

    return {
      isValid: true,
      sanitizedValue: {
        name,
        barcode,
        category,
        price: parsedPrice,
        quantity: parsedQuantity,
        lowStockThreshold: parsedLowStockThreshold,
        image,
      },
    }
  } catch {
    return { isValid: false, message: 'Unable to validate product data.' }
  }
}
