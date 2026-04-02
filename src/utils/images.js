function unique(list) {
  return [...new Set(list.filter(Boolean))]
}

function normalizeName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function buildModelQueries(productName, category = '') {
  const name = normalizeName(productName)
  const categoryName = normalizeName(category)
  const queries = [name, `${name} ${categoryName}`]

  const iphoneMatch = name.match(/iphone\s*(\d{1,2})\s*(pro max|pro|plus|mini)?/)
  if (iphoneMatch) {
    const model = Number(iphoneMatch[1])
    const suffix = iphoneMatch[2] ? ` ${iphoneMatch[2]}` : ''
    queries.push(`iphone ${model}${suffix}`.trim())
    queries.push(`apple iphone ${model}${suffix}`.trim())
    queries.push(`iphone ${model}`)
    if (model > 1) {
      queries.push(`iphone ${model - 1}`)
    }
    if (model > 2) {
      queries.push(`iphone ${model - 2}`)
    }
    queries.push('apple iphone')
  }

  if (name.includes('airpods')) {
    queries.push('airpods pro')
    queries.push('apple airpods')
    queries.push('wireless earbuds')
  }

  if (name.includes('galaxy')) {
    queries.push(name.replace(/\s+ultra/g, '').trim())
    queries.push('samsung galaxy phone')
  }

  const firstWord = name.split(' ')[0] || 'product'
  queries.push(firstWord)
  queries.push(categoryName || 'product')
  queries.push('product')
  return unique(queries)
}

function buildProviderUrls(query) {
  const unsplashQuery = encodeURIComponent(query)
  const seed = encodeURIComponent(query.replace(/\s+/g, '-'))

  return [
    `https://source.unsplash.com/800x600/?${unsplashQuery}`,
    `https://source.unsplash.com/800x600/?${unsplashQuery},product`,
    `https://source.unsplash.com/800x600/?${unsplashQuery},electronics`,
    `https://picsum.photos/seed/${seed}/800/600`,
  ]
}

export function buildAutoProductImageCandidates(productName, category = '') {
  const modelQueries = buildModelQueries(productName, category)
  return unique(modelQueries.flatMap((query) => buildProviderUrls(query)))
}

export function buildAutoProductImageUrl(productName, category = '') {
  const candidates = buildAutoProductImageCandidates(productName, category)
  return candidates[0] || '/product-placeholder.svg'
}
