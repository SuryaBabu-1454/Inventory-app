const BARCODE_PREFIX = 'PRD'

export function generateBarcodeValue() {
  const randomBlock = Math.random().toString(36).slice(2, 8).toUpperCase()
  const timeBlock = Date.now().toString(36).slice(-4).toUpperCase()
  return `${BARCODE_PREFIX}-${timeBlock}-${randomBlock}`
}

export function normalizeBarcode(value) {
  return String(value ?? '').trim().toLowerCase()
}
