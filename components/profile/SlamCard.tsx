'use client'

import React, { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { burstDebris, shakePage } from './impact'

export type SlamFrom = 'left' | 'right' | 'bottom'

interface SlamCardProps {
  from: SlamFrom
  delay?: number
  className?: string
  children: React.ReactNode
}

const STEPS = 10
// accelerating, quantised so the movement reads as stepped pixels
const slamEase = (t: number) => Math.round(t * t * t * STEPS) / STEPS

const hiddenFor = (from: SlamFrom) =>
  from === 'left' ? { x: '-110vw', y: 0 } : from === 'right' ? { x: '110vw', y: 0 } : { x: 0, y: 320 }

/** Flies in from a side/bottom once near viewport centre, then shakes + bursts debris on impact. */
const SlamCard = ({ from, delay = 0, className, children }: SlamCardProps) => {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const fired = useRef(false)
  const reduce = useReducedMotion()
  // Observe the untransformed wrapper: the moving card starts outside the viewport.
  const inView = useInView(outer, { once: true, margin: '0px 0px -40% 0px' })

  const onLand = () => {
    if (!inView || fired.current || reduce) return
    fired.current = true
    const el = inner.current
    if (!el) return
    const color = getComputedStyle(el).getPropertyValue('--px-debris').trim() || '#2a4a96'
    burstDebris(el.getBoundingClientRect(), color)
    shakePage()
  }

  return (
    <div ref={outer} className={className}>
      <motion.div
        ref={inner}
        initial={reduce ? false : hiddenFor(from)}
        animate={inView || reduce ? { x: 0, y: 0 } : undefined}
        transition={{ duration: reduce ? 0 : from === 'bottom' ? 0.5 : 0.45, delay: reduce ? 0 : delay, ease: slamEase }}
        onAnimationComplete={onLand}
      >
        {children}
      </motion.div>
    </div>
  )
}

export default SlamCard
