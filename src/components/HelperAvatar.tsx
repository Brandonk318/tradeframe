import { useId } from 'react'
import { type HelperAvatarKind, renderHelperAvatarSvg } from '../services/helperAvatars'

interface HelperAvatarProps {
  kind: HelperAvatarKind
  size?: number
  className?: string
  animated?: boolean
}

export function HelperAvatar({
  kind,
  size = 44,
  className,
  animated = true,
}: HelperAvatarProps) {
  const uid = useId()
  const svg = renderHelperAvatarSvg(kind, size, uid)
  const cls = [
    'tf-av-wrap',
    animated ? 'tf-av-live' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return <span className={cls} dangerouslySetInnerHTML={{ __html: svg }} />
}
