import React from 'react'
import localFont from 'next/font/local'
import '../profile/pixel.css'

const pixelFont = localFont({
  src: '../profile/fonts/Cubic_11.woff2',
  variable: '--font-pixel',
  display: 'swap',
})

export const metadata = { title: 'Lan | 連結' }

export default function LinksLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${pixelFont.variable} profile-pixel`} style={{ fontFamily: 'var(--font-pixel), ui-monospace, monospace' }}>
      {children}
    </div>
  )
}
