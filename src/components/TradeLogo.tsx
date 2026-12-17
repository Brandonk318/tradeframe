import { useEffect, useState } from 'react'
import { LOGO_PATHS } from '../services/logoSvg'
import { loadUploadedDataUrl } from '../services/mediaStore'
import type { LogoMarkId } from '../types/site'

interface TradeLogoProps {
  mark: LogoMarkId
  customLogoRef?: string
  name: string
  size?: number
}

export function TradeLogo({ mark, customLogoRef, name, size = 20 }: TradeLogoProps) {
  const [loaded, setLoaded] = useState<{ ref: string; url: string }>({ ref: '', url: '' })
  const ref = customLogoRef ?? ''
  const needsIdb = ref.startsWith('idb:')

  useEffect(() => {
    if (!needsIdb) return
    let active = true
    void loadUploadedDataUrl(ref).then((url) => {
      if (active) setLoaded({ ref, url: url ?? '' })
    })
    return () => {
      active = false
    }
  }, [ref, needsIdb])

  const logoUrl =
    ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('data:')
      ? ref
      : needsIdb && loaded.ref === ref
        ? loaded.url
        : ''

  if (logoUrl) {
    return <img className="tf-brand-custom" src={logoUrl} alt={`${name} logo`} />
  }

  const inner = LOGO_PATHS[mark] ?? LOGO_PATHS.grid
  return (
    <span className="tf-brand-mark" aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        dangerouslySetInnerHTML={{ __html: inner }}
      />
    </span>
  )
}
