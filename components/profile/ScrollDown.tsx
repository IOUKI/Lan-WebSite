'use client'

import React from 'react'

interface ScrollDownProps {
  targetId: string
  label: string
}

/** Pixel-art "scroll to next section" button. */
const ScrollDown = ({ targetId, label }: ScrollDownProps) => {
  const go = () => {
    const el = document.getElementById(targetId)
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <button type="button" className="px-scrolldown" aria-label={label} onClick={go}>
      <svg className="px-scrolldown-arrow" viewBox="0 0 12 8" shapeRendering="crispEdges" aria-hidden="true">
        <path
          fill="currentColor"
          d="M0 0h2v2H0zM2 2h2v2H2zM4 4h2v2H4zM6 4h2v2H6zM8 2h2v2H8zM10 0h2v2h-2zM5 6h2v2H5z"
        />
      </svg>
    </button>
  )
}

export default ScrollDown
