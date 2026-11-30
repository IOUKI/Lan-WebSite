'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

/** Pixel-art "back to top" button, portalled into the profile footer (sits on the seabed). */
const BackToTop = () => {
  const [host, setHost] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setHost(document.getElementById('px-footer-host'))
  }, [])

  const go = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  if (!host) return null

  return createPortal(
    <button type="button" className="px-scrolldown px-backtop" aria-label="回到頂部" onClick={go}>
      <svg className="px-scrolldown-arrow" viewBox="0 0 12 8" shapeRendering="crispEdges" aria-hidden="true">
        <path
          fill="currentColor"
          d="M0 8h2V6H0zM2 6h2V4H2zM4 4h2V2H4zM6 4h2V2H6zM8 6h2V4H8zM10 8h2V6h-2zM5 2h2V0H5z"
        />
      </svg>
    </button>,
    host,
  )
}

export default BackToTop
