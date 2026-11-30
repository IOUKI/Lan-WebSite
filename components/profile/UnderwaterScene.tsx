'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import PixelSprite from './PixelSprite'
import {
  BUTTERFLYFISH, CLOWNFISH, CONCH, CRAB, DOLPHIN, JELLYFISH, LANTERNFISH, MORAY_EEL, OCTOPUS,
  SCALLOP, SEA_TURTLE, SQUID, STARFISH, YELLOW_TANG, makeKelp, type Sprite,
} from './seaSprites'

const CELL = 4
const SAND_ROWS = 28 // seabed canvas height in art pixels (112px)

type Motion = 'cross' | 'drift'
interface Creature {
  id: string
  sprite: Sprite
  xv: number // resting x, in vw (also the still-frame position)
  top?: string
  bottom?: string
  motion: Motion
  dur: number // seconds per full cycle
  steps: number
  bob?: 'bob' | 'pulse'
  enter: string // entrance offset before first sighting
  glow?: string
  delay?: number
}

// Day-active species (light mode)
const DAY: Creature[] = [
  { id: 'dolphin', sprite: DOLPHIN, xv: 62, top: '4%', motion: 'cross', dur: 34, steps: 170, bob: 'bob', enter: '-40vw' },
  { id: 'clownfish', sprite: CLOWNFISH, xv: 18, top: '19%', motion: 'drift', dur: 14, steps: 28, bob: 'bob', enter: '40vw' },
  { id: 'tang', sprite: YELLOW_TANG, xv: 55, top: '33%', motion: 'cross', dur: 38, steps: 190, bob: 'bob', enter: '40vw' },
  { id: 'butterflyfish', sprite: BUTTERFLYFISH, xv: 30, top: '47%', motion: 'drift', dur: 16, steps: 32, bob: 'bob', enter: '-40vw' },
  { id: 'turtle', sprite: SEA_TURTLE, xv: 40, top: '62%', motion: 'cross', dur: 60, steps: 240, bob: 'bob', enter: '-40vw' },
]

// Night-active species (dark mode)
const NIGHT: Creature[] = [
  { id: 'jellyfish', sprite: JELLYFISH, xv: 74, top: '7%', motion: 'drift', dur: 22, steps: 22, bob: 'pulse', enter: '30vw', glow: '#a98bff' },
  { id: 'lanternfish', sprite: LANTERNFISH, xv: 40, top: '22%', motion: 'cross', dur: 36, steps: 180, bob: 'bob', enter: '-40vw', glow: '#7fffe8' },
  { id: 'squid', sprite: SQUID, xv: 25, top: '38%', motion: 'cross', dur: 28, steps: 140, bob: 'bob', enter: '40vw', glow: '#ff7a9c', delay: 2 },
  { id: 'moray', sprite: MORAY_EEL, xv: 55, top: '56%', motion: 'cross', dur: 56, steps: 224, bob: 'bob', enter: '-40vw' },
  { id: 'octopus', sprite: OCTOPUS, xv: 20, bottom: '150px', motion: 'drift', dur: 26, steps: 26, bob: 'bob', enter: '-30vw' },
]

// Plankton / bubble clusters: [x vw, y %]
const MOTE_ZONES: [number, number][] = [[12, 14], [70, 30], [30, 52], [80, 74]]
const MOTES = [[0, 0, 0], [46, 38, 0.7], [92, 12, 1.4], [30, 80, 2.1], [70, 62, 0.4], [18, 110, 1.1]] as const

const KELP_AT: [number, number][] = [[3, 12], [11, 18], [21, 10], [36, 20], [49, 12], [61, 18], [73, 10], [84, 20], [93, 14]]

function hex(c: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]
}
function mix(a: string, b: string, t: number): string {
  const [x, y] = [hex(a), hex(b)]
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`
}
/** Stepped (banded) vertical depth gradient; first colour must equal the hero's last wave band. */
function depthGradient(dark: boolean): string {
  const [a, b, c] = dark ? ['#081538', '#040b20', '#010208'] : ['#1f66b2', '#0f3a78', '#061633']
  const N = 20
  const stops: string[] = []
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1)
    const col = t < 0.5 ? mix(a, b, t * 2) : mix(b, c, (t - 0.5) * 2)
    stops.push(`${col} ${((i / N) * 100).toFixed(2)}% ${(((i + 1) / N) * 100).toFixed(2)}%`)
  }
  return `linear-gradient(to bottom, ${stops.join(', ')})`
}

function drawSeabed(canvas: HTMLCanvasElement, dark: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / CELL))
  canvas.height = SAND_ROWS
  const pal = dark
    ? { hi: '#7f90b3', a: '#5d6d94', b: '#47557c', c: '#33406a', spk1: '#98a8cc', spk2: '#2a3558' }
    : { hi: '#fff0b8', a: '#f3d48c', b: '#dcb870', c: '#bf9456', spk1: '#fff8d8', spk2: '#a97c3c' }
  for (let x = 0; x < canvas.width; x++) {
    const top = 6 + Math.round(Math.sin(x * 0.05) * 1.5 + Math.sin(x * 0.17) * 0.8)
    for (let y = top; y < SAND_ROWS; y++) {
      const d = y - top
      ctx.fillStyle = d < 1 ? pal.hi : d < 9 ? pal.a : d < 17 ? pal.b : pal.c
      ctx.fillRect(x, y, 1, 1)
      const h = (x * 73856093) ^ (y * 19349663)
      if (d > 1 && (h & 31) === 0) {
        ctx.fillStyle = (h & 32) === 0 ? pal.spk1 : pal.spk2
        ctx.fillRect(x, y, 1, 1)
      }
    }
  }
}

const UnderwaterScene = () => {
  const sceneRef = useRef<HTMLDivElement>(null)
  const sandRef = useRef<HTMLCanvasElement>(null)
  const [dark, setDark] = useState(false)
  const pathname = usePathname()

  // theme (same MutationObserver pattern as PixelWaves)
  useEffect(() => {
    const root = document.documentElement
    const sync = () => setDark(root.classList.contains('dark'))
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])

  // start the water right under the hero (or at the top on pages without one)
  useEffect(() => {
    const scene = sceneRef.current
    const host = scene?.parentElement
    if (!scene || !host) return
    const hero = host.querySelector<HTMLElement>('.px-hero-bleed')
    const place = () => {
      const top = hero ? hero.getBoundingClientRect().bottom - host.getBoundingClientRect().top : 0
      scene.style.top = `${Math.max(0, Math.round(top))}px`
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(host)
    if (hero) ro.observe(hero)
    return () => ro.disconnect()
  }, [pathname])

  // seabed canvas: static, redrawn on resize / theme
  useEffect(() => {
    const canvas = sandRef.current
    if (!canvas) return
    const redraw = () => drawSeabed(canvas, dark)
    redraw()
    const ro = new ResizeObserver(redraw)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [dark])

  // reveal / pause by visibility
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const el = e.target as HTMLElement
          el.classList.toggle('vis', e.isIntersecting)
          if (e.isIntersecting) el.classList.add('seen')
        })
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    scene.querySelectorAll('.px-obs').forEach((el) => io.observe(el))
    const onVis = () => scene.classList.toggle('px-hidden', document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [dark])

  const creatures = dark ? NIGHT : DAY
  const kelp = useMemo(() => KELP_AT.map(([, h]) => makeKelp(h, dark)), [dark])
  const v = (o: Record<string, string | number | undefined>) => o as React.CSSProperties

  return (
    <div ref={sceneRef} className={`px-scene ${dark ? 'px-night' : 'px-day'}`} aria-hidden="true">
      <div className="px-scene-water" style={{ background: depthGradient(dark) }} />
      {!dark && <div className="px-rays" />}

      {MOTE_ZONES.map(([x, y], zi) => (
        <div key={`${dark}-z${zi}`} className="px-motes px-obs" style={v({ left: `${x}%`, top: `${y}%` })}>
          {MOTES.map(([mx, my, d], i) => (
            <i key={i} className="px-mote" style={v({ left: mx, top: my, animationDelay: `${d + zi * 0.3}s` })} />
          ))}
        </div>
      ))}

      {creatures.map((c) => (
        <div
          key={`${dark}-${c.id}`}
          className="px-cr px-obs"
          style={v({ '--xv': c.xv, '--enter': c.enter, top: c.top, bottom: c.bottom })}
        >
          <div className="px-cr-in">
            <div
              className={`px-cr-anim px-${c.motion}`}
              style={v({ '--dur': `${c.dur}s`, '--steps': c.steps, '--dl': `${c.delay ?? 0}s` })}
            >
              <div className={c.bob === 'pulse' ? 'px-pulse' : 'px-bob'}>
                <PixelSprite sprite={c.sprite} style={c.glow ? { filter: `drop-shadow(0 0 6px ${c.glow})` } : undefined} />
              </div>
            </div>
          </div>
        </div>
      ))}

      <div className="px-seabed">
        <canvas ref={sandRef} className="px-sand" />
        <div className="px-sb-items px-obs">
          {KELP_AT.map(([x], i) => (
            <div key={`${dark}-k${i}`} className="px-sb px-kelp" style={v({ '--xv': x, bottom: 78, animationDelay: `${(i % 4) * -0.5}s` })}>
              <PixelSprite sprite={kelp[i]} />
            </div>
          ))}
          <div className="px-sb" style={v({ '--xv': 17, bottom: 60 })}><PixelSprite sprite={SCALLOP} /></div>
          <div className="px-sb" style={v({ '--xv': 44, bottom: 58 })}><PixelSprite sprite={CONCH} /></div>
          <div className="px-sb" style={v({ '--xv': 67, bottom: 60 })}><PixelSprite sprite={STARFISH} /></div>
          <div className="px-sb" style={v({ '--xv': 88, bottom: 58 })}><PixelSprite sprite={SCALLOP} /></div>
          <div className="px-sb px-scuttle" style={v({ '--xv': 8, '--dur': '11s', bottom: 58 })}>
            <div className="px-crab-leg"><PixelSprite sprite={CRAB} /></div>
          </div>
          <div className="px-sb px-scuttle" style={v({ '--xv': 56, '--dur': '15s', '--dl': '-7s', bottom: 46 })}>
            <div className="px-crab-leg"><PixelSprite sprite={CRAB} /></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UnderwaterScene
