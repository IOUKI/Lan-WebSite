import React from 'react'

interface PixelIconProps {
  rows: string[]
  className?: string
}

/** Renders a '#'/'.' bitmap as crisp SVG rects using currentColor. */
const PixelIcon = ({ rows, className }: PixelIconProps) => {
  const h = rows.length
  const w = rows[0].length
  const rects: React.ReactNode[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      if (row[x] === '#') {
        const start = x
        while (x < row.length && row[x] === '#') x++
        rects.push(<rect key={`${y}-${start}`} x={start} y={y} width={x - start} height={1} />)
      } else x++
    }
  })
  return (
    <svg
      className={className}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      style={{ imageRendering: 'pixelated' }}
    >
      {rects}
    </svg>
  )
}

export default PixelIcon
