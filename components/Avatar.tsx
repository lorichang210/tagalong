'use client'

import { nameToColor } from '@/lib/utils'

interface Props {
  name: string
  size?: number
}

export default function Avatar({ name, size = 28 }: Props) {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const bg = nameToColor(name)

  return (
    <div
      className="avatar"
      style={{ '--av-size': `${size}px`, background: bg } as React.CSSProperties}
      title={name}
      aria-label={name}
    >
      {initials}
    </div>
  )
}
