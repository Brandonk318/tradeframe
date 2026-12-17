import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback } from 'react'
import type { SitePhoto } from '../types/site'
import { PictureAsset } from './PictureAsset'

interface FilmstripGalleryProps {
  items: { photo: SitePhoto; ratio: string; tag: string }[]
}

export function FilmstripGallery({ items }: FilmstripGalleryProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', loop: true, dragFree: true })

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  return (
    <div className="tf-embla">
      <div className="tf-embla-vp" ref={emblaRef}>
        <div className="tf-embla-track">
          {items.map((item, idx) => (
            <figure className="tf-embla-slide" key={`${item.photo.ref}-${idx}`} style={{ aspectRatio: item.ratio }}>
              <PictureAsset photoRef={item.photo.ref} alt={item.photo.alt} />
              <figcaption className="tf-embla-cap">{item.tag}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="tf-embla-nav">
        <button type="button" className="tf-icon-btn" onClick={scrollPrev} aria-label="Previous photo">
          <ChevronLeft size={18} />
        </button>
        <button type="button" className="tf-icon-btn" onClick={scrollNext} aria-label="Next photo">
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
