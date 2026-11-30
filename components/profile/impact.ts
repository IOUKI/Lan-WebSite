// Impact effects shared by the slam-in cards: page shake + pixel debris.

export const SHAKE_ROOT_ID = 'px-shake-root'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lastShake = 0

/** Short stepped shake of the profile wrapper; debounced so close impacts don't stack. */
export function shakePage() {
  if (prefersReducedMotion()) return
  const now = performance.now()
  if (now - lastShake < 450) return
  lastShake = now
  const el = document.getElementById(SHAKE_ROOT_ID)
  if (!el || typeof el.animate !== 'function') return
  el.animate(
    [
      { transform: 'translate(0,0)' },
      { transform: 'translate(-6px,4px)' },
      { transform: 'translate(6px,-4px)' },
      { transform: 'translate(-4px,-2px)' },
      { transform: 'translate(4px,2px)' },
      { transform: 'translate(-2px,0)' },
      { transform: 'translate(0,0)' },
    ],
    { duration: 320, easing: 'steps(1, end)' },
  )
}

let layer: HTMLDivElement | null = null

function getLayer() {
  if (layer && layer.isConnected) return layer
  layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden;'
  document.body.appendChild(layer)
  return layer
}

/** Burst square pixel shards along the bottom and both sides of `rect`. */
export function burstDebris(rect: DOMRect, color: string, count = 16) {
  if (prefersReducedMotion()) return
  const host = getLayer()
  for (let i = 0; i < count; i++) {
    const size = Math.random() < 0.4 ? 8 : 4
    const edge = Math.random()
    let x: number
    let y: number
    let dirX: number
    if (edge < 0.6) {
      x = rect.left + Math.random() * rect.width
      y = rect.bottom
      dirX = (Math.random() - 0.5) * 2
    } else if (edge < 0.8) {
      x = rect.left
      y = rect.top + Math.random() * rect.height
      dirX = -Math.random()
    } else {
      x = rect.right
      y = rect.top + Math.random() * rect.height
      dirX = Math.random()
    }
    const p = document.createElement('div')
    p.style.cssText = `position:absolute;left:${Math.round(x)}px;top:${Math.round(y)}px;width:${size}px;height:${size}px;background:${color};`
    host.appendChild(p)
    const dx = dirX * (30 + Math.random() * 60)
    const up = 14 + Math.random() * 36
    const fall = 30 + Math.random() * 60
    const anim = p.animate(
      [
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: `translate(${Math.round(dx * 0.6)}px,${-Math.round(up)}px)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${Math.round(dx)}px,${Math.round(fall)}px)`, opacity: 0 },
      ],
      { duration: 600 + Math.random() * 300, easing: 'steps(8, end)', fill: 'forwards' },
    )
    anim.onfinish = () => p.remove()
  }
}
