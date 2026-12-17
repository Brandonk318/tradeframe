import { useEffect, useState } from 'react'
import { MEDIA_CATALOG } from '../data/mediaCatalog'
import { loadUploadedDataUrl } from '../services/mediaStore'

interface PictureAssetProps {
  photoRef: string
  alt: string
  className?: string
  eager?: boolean
  objectPosition?: string
}

export function PictureAsset({
  photoRef,
  alt,
  className,
  eager = false,
  objectPosition,
}: PictureAssetProps) {
  const [loaded, setLoaded] = useState<{ ref: string; url: string }>({ ref: '', url: '' })
  const entry = photoRef ? MEDIA_CATALOG[photoRef] : undefined
  const pos = objectPosition ?? entry?.objectPosition ?? '50% 50%'
  const needsIdb = Boolean(photoRef) && !entry && photoRef.startsWith('idb:')

  useEffect(() => {
    if (!needsIdb) return
    let active = true
    void loadUploadedDataUrl(photoRef).then((url) => {
      if (active) setLoaded({ ref: photoRef, url: url ?? '' })
    })
    return () => {
      active = false
    }
  }, [photoRef, needsIdb])

  const resolvedUrl = needsIdb && loaded.ref === photoRef ? loaded.url : photoRef.startsWith('data:') ? photoRef : ''

  if (entry) {
    return (
      <picture className={className ? `tf-pic ${className}` : 'tf-pic'}>
        {entry.hasAvif ? <source srcSet={`./media/p/${entry.id}.avif`} type="image/avif" /> : null}
        <source srcSet={`./media/p/${entry.id}.webp`} type="image/webp" />
        <img
          src={`./media/p/${entry.id}.jpg`}
          alt={alt || entry.alt}
          width={entry.width}
          height={entry.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectPosition: pos }}
        />
      </picture>
    )
  }

  const direct =
    photoRef.startsWith('http://') || photoRef.startsWith('https://') || photoRef.startsWith('./')
      ? photoRef
      : resolvedUrl

  if (direct) {
    return (
      <img
        className={className ? `tf-pic-img ${className}` : 'tf-pic-img'}
        src={direct}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={{ objectPosition: pos }}
      />
    )
  }

  return (
    <div className={className ? `tf-pic-empty ${className}` : 'tf-pic-empty'} role="img" aria-label={alt}>
      <span>Upload photo</span>
    </div>
  )
}
