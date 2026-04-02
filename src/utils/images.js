export function buildAutoProductImageUrl(productName) {
  const query = encodeURIComponent(String(productName || 'product').trim().toLowerCase() || 'product')
  return `https://loremflickr.com/800/600/${query},product`
}

export function buildAutoProductImageCandidates(productName, category = '') {
  const name = String(productName || 'product').trim().toLowerCase()
  const categoryName = String(category || '').trim().toLowerCase()
  const words = name.split(/\s+/).filter(Boolean)
  const firstWord = words[0] || 'product'

  const primary = `${name || 'product'},${categoryName || 'product'}`
  const secondary = `${firstWord},${categoryName || 'product'}`

  return [
    `https://loremflickr.com/800/600/${encodeURIComponent(primary)}`,
    `https://loremflickr.com/800/600/${encodeURIComponent(secondary)}`,
    `https://picsum.photos/seed/${encodeURIComponent(firstWord)}/800/600`,
  ]
}
