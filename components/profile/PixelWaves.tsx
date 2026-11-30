'use client'

import React, { useEffect, useRef } from 'react'

const CELL = 4 // CSS pixels per art pixel
const FPS = 10
const HORIZON = 0.55 // waves start at this fraction of the height

interface Palette {
  sky: string[]
  waves: string[]
  spark: string
  star: string
}

const DARK: Palette = {
  sky: ['#030816', '#050d26', '#08153a', '#0c1f52', '#122c6c'],
  waves: ['#8fb8ff', '#2f62d6', '#1f449e', '#152f78', '#0d2058', '#081538'],
  spark: '#e8f1ff',
  star: '#c9dcff',
}
const LIGHT: Palette = {
  sky: ['#7fb0f0', '#99c0f4', '#b2d0f7', '#cadff9', '#e0edfc'],
  waves: ['#f2f8ff', '#6cc4f5', '#4aa8ea', '#3a92dc', '#2b7ccb', '#1f66b2'],
  spark: '#ffffff',
  star: '#ffffff',
}
// wave band start, as a fraction of the water depth
const BAND_AT = [0, 0.03, 0.18, 0.38, 0.6, 0.8]
const BAND_AMP = [2.2, 2.2, 2.6, 2.4, 2.8, 2.2]
const BAND_FREQ = [0.07, 0.07, 0.05, 0.09, 0.04, 0.06]
const BAND_SPEED = [0.9, 0.9, -0.7, 1.1, -0.5, 0.6]

/** Full-bleed low-res canvas pixel scene (sky + ocean), upscaled with crisp edges. */
const PixelWaves = ({ className }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement

    let raf = 0
    let last = 0
    let visible = true
    let running = false
    let dark = root.classList.contains('dark')
    let stars: { x: number; y: number }[] = []
    const t0 = performance.now()
    const now = () => (reduce ? 0 : (performance.now() - t0) / 1000)

    const makeStars = () => {
      let s = 12345
      const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
      const n = Math.floor((canvas.width * canvas.height) / 450)
      stars = Array.from({ length: n }, () => ({
        x: Math.floor(rnd() * canvas.width),
        y: Math.floor(rnd() * canvas.height * HORIZON * 0.9),
      }))
    }

    const waveY = (i: number, x: number, t: number, top: number, depth: number) => {
      const base = top + Math.round(BAND_AT[i] * depth)
      return (
        base +
        Math.round(
          Math.sin(x * BAND_FREQ[i] + t * BAND_SPEED[i]) * BAND_AMP[i] +
            Math.sin(x * BAND_FREQ[i] * 2.3 - t * BAND_SPEED[i]) * 0.8,
        )
      )
    }

    const draw = (t: number) => {
      const w = canvas.width
      const h = canvas.height
      const p = dark ? DARK : LIGHT
      const top = Math.floor(h * HORIZON)
      const depth = h - top

      // sky: flat bands with a dithered checker row between them
      const bandH = Math.ceil(top / p.sky.length)
      for (let i = 0; i < p.sky.length; i++) {
        ctx.fillStyle = p.sky[i]
        ctx.fillRect(0, i * bandH, w, bandH)
        if (i > 0) {
          ctx.fillStyle = p.sky[i - 1]
          for (let x = 0; x < w; x += 2) ctx.fillRect(x + (i % 2), i * bandH, 1, 1)
        }
      }
      ctx.fillStyle = p.sky[p.sky.length - 1]
      ctx.fillRect(0, p.sky.length * bandH, w, h)

      if (dark) {
        ctx.fillStyle = p.star
        const tw = Math.floor(t * 1.5)
        stars.forEach((s, i) => {
          if ((i + tw) % 5 !== 0) ctx.fillRect(s.x, s.y, 1, 1)
        })
        // pixel moon
        const mx = Math.floor(w * 0.82)
        const my = Math.floor(top * 0.28)
        ctx.fillStyle = '#e6eeff'
        ctx.fillRect(mx - 2, my - 4, 4, 8)
        ctx.fillRect(mx - 4, my - 2, 8, 4)
        ctx.fillStyle = '#0c1f52'
        ctx.fillRect(mx, my - 3, 3, 3)
      } else {
        // pixel sun
        const sx = Math.floor(w * 0.82)
        const sy = Math.floor(top * 0.28)
        ctx.fillStyle = '#fff3b0'
        ctx.fillRect(sx - 3, sy - 6, 6, 12)
        ctx.fillRect(sx - 6, sy - 3, 12, 6)
        ctx.fillRect(sx - 5, sy - 5, 10, 10)
        // blocky clouds drifting slowly
        ctx.fillStyle = '#f4f9ff'
        for (let c = 0; c < 3; c++) {
          const cw = 16 + c * 4
          const cx = Math.floor(((c * 0.37 * w + t * (1.2 + c * 0.4)) % (w + cw * 2)) - cw)
          const cy = Math.floor(top * (0.18 + c * 0.2))
          ctx.fillRect(cx + 3, cy, cw - 6, 2)
          ctx.fillRect(cx, cy + 2, cw, 2)
          ctx.fillRect(cx + 6, cy - 2, 6, 2)
        }
      }

      // waves
      for (let i = 0; i < p.waves.length; i++) {
        ctx.fillStyle = p.waves[i]
        for (let x = 0; x < w; x++) {
          const y = waveY(i, x, t, top, depth)
          ctx.fillRect(x, y, 1, h - y)
        }
      }
      ctx.fillStyle = p.spark
      for (let x = 2; x < w; x += 9) {
        if (Math.sin(x * 12.9 + Math.floor(t * 2)) > 0.6) ctx.fillRect(x, waveY(0, x, t, top, depth), 2, 1)
      }
    }

    const resize = () => {
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / CELL))
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / CELL))
      makeStars()
      draw(now())
    }

    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop)
      if (ts - last < 1000 / FPS) return
      last = ts
      draw(now())
    }
    const start = () => {
      if (reduce || running || !visible || document.hidden) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)
    const mo = new MutationObserver(() => {
      const d = root.classList.contains('dark')
      if (d !== dark) {
        dark = d
        draw(now())
      }
    })
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)
    start()

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={className} style={{ imageRendering: 'pixelated' }} />
}

export default PixelWaves
