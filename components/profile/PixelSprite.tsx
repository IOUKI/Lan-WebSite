import React from 'react'
import type { Sprite } from './seaSprites'

/** Renders a char-bitmap sprite as crisp SVG rects (run-length merged per colour). */
const PixelSprite = ({ sprite, px = 4, style }: { sprite: Sprite; px?: number; style?: React.CSSProperties }) => {
  const w = Math.max(...sprite.rows.map((r) => r.length))
  const h = sprite.rows.length
  const rects: React.ReactNode[] = []
  sprite.rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const color = ch === '.' ? undefined : sprite.colors[ch]
      if (!color) {
        x++
        continue
      }
      const start = x
      while (x < row.length && row[x] === ch) x++
      rects.push(<rect key={`${y}-${start}`} x={start} y={y} width={x - start} height={1} fill={color} />)
    }
  })
  return (
    <svg
      width={w * px}
      height={h * px}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', imageRendering: 'pixelated', ...style }}
    >
      {rects}
    </svg>
  )
}

export default React.memo(PixelSprite)
