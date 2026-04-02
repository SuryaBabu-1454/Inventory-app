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
    return list
  }, [src, name, category])

  const [index, setIndex] = useState(0)

  return (
    <img
      src={candidates[index] || candidates[candidates.length - 1]}
      alt={alt || name || 'Product image'}
      className={className}
      onError={() => {
        setIndex((current) => {
          if (current >= candidates.length - 1) {
            return current
          }
          return current + 1
        })
      }}
    />
  )
}
