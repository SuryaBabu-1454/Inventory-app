import { useMemo, useState } from 'react'
import { buildAutoProductImageCandidates } from '../../utils/images.js'

export function ProductImage({ src = '', name = '', category = '', className = '', alt }) {
  const candidates = useMemo(() => {
    const list = []
    const trimmedSrc = String(src || '').trim()
    if (trimmedSrc) {
      list.push(trimmedSrc)
    }
    list.push(...buildAutoProductImageCandidates(name, category))
    list.push('/product-placeholder.svg')
    return list
  }, [src, name, category])

  const [state, setState] = useState({ key: '', index: 0 })
  const sourceKey = candidates.join('|')
  const index = state.key === sourceKey ? state.index : 0

  return (
    <img
      src={candidates[index] || candidates[candidates.length - 1]}
      alt={alt || name || 'Product image'}
      className={className}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => {
        setState((current) => {
          const currentIndex = current.key === sourceKey ? current.index : 0
          if (currentIndex >= candidates.length - 1) {
            return { key: sourceKey, index: currentIndex }
          }
          return { key: sourceKey, index: currentIndex + 1 }
        })
      }}
    />
  )
}
