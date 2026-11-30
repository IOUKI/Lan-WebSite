import React from 'react'
import Link from 'next/link'

interface ToolboxProps {
  href: string
  title: string
  description: string
}

/** A pixel toolbox: handle, lid, clasp, rivets and a body holding real text. */
const Toolbox = ({ href, title, description }: ToolboxProps) => (
  <Link href={href} className="px-toolbox px-hover">
    <div className="px-toolbox-handle" aria-hidden="true" />
    <div className="px-toolbox-body px-panel">
      <div className="px-toolbox-lid" aria-hidden="true" />
      <div className="px-rivet px-rivet-tl" aria-hidden="true" />
      <div className="px-rivet px-rivet-tr" aria-hidden="true" />
      <div className="px-rivet px-rivet-bl" aria-hidden="true" />
      <div className="px-rivet px-rivet-br" aria-hidden="true" />
      <div className="px-toolbox-clasp" aria-hidden="true" />
      <div className="px-toolbox-text">
        <h3 className="px-toolbox-title">{title}</h3>
        <p className="px-muted">{description}</p>
      </div>
    </div>
  </Link>
)

export default Toolbox
