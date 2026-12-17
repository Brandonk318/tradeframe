import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'

interface TiltStageProps {
  children: ReactNode
  className?: string
  enabled?: boolean
  maxTilt?: number
  glare?: boolean
}

export function TiltStage({
  children,
  className = '',
  enabled = true,
  maxTilt = 5.5,
  glare = true,
}: TiltStageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType === 'touch') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / Math.max(1, rect.width)
    const py = (e.clientY - rect.top) / Math.max(1, rect.height)
    const rx = ((0.5 - py) * maxTilt * 2).toFixed(2)
    const ry = ((px - 0.5) * maxTilt * 2).toFixed(2)
    const gx = `${Math.round(px * 100)}%`
    const gy = `${Math.round(py * 100)}%`
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${rx}deg`)
      el.style.setProperty('--ry', `${ry}deg`)
      el.style.setProperty('--gx', gx)
      el.style.setProperty('--gy', gy)
      el.style.setProperty('--glare-o', glare ? '1' : '0')
    })
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--glare-o', '0')
  }

  return (
    <div
      ref={ref}
      className={`tf-tilt-stage ${enabled ? 'tf-tilt-on' : ''} ${className}`.trim()}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="tf-tilt-inner">
        {children}
        {enabled && glare ? <span className="tf-tilt-glare" aria-hidden="true" /> : null}
      </div>
    </div>
  )
}

interface ScrollReveal3DProps {
  children: ReactNode
  className?: string
  enabled?: boolean
  delayMs?: number
}

export function ScrollReveal3D({
  children,
  className = '',
  enabled = true,
  delayMs = 0,
}: ScrollReveal3DProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(!enabled)

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(id)
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [enabled])

  const shown = !enabled || visible

  return (
    <div
      ref={ref}
      className={`tf-reveal-3d ${shown ? 'tf-reveal-in' : ''} ${className}`.trim()}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  )
}
