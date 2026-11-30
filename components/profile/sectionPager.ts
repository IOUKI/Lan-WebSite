/**
 * Shared scroll lock for the /profile homepage. Both the section pager (wheel / keys)
 * and the ScrollDown / BackToTop buttons run their programmatic scrolls through
 * `runLockedScroll`, so a button-triggered smooth scroll also blocks the pager until
 * it has settled. The "current section" is derived from geometry, so it always matches
 * wherever the buttons left the user.
 */

export const SECTION_IDS = ['hero', 'tools', 'projects', 'social'] as const

const COOLDOWN_MS = 500
const MAX_ANIMATION_MS = 1800
const SETTLE_MS = 120

let locked = false
let timers: number[] = []
let cleanupFns: Array<() => void> = []

export const isPagerLocked = () => locked

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const release = () => {
  timers.forEach((t) => window.clearTimeout(t))
  timers = []
  cleanupFns.forEach((fn) => fn())
  cleanupFns = []
  locked = false
}

/** Starts a programmatic scroll and locks the pager until it finishes (+ cooldown). */
export const runLockedScroll = (start: (behavior: ScrollBehavior) => void) => {
  if (typeof window === 'undefined') return
  release()
  locked = true

  const reduce = prefersReducedMotion()
  start(reduce ? 'auto' : 'smooth')

  let done = false
  let settleTimer: number | undefined
  const finish = () => {
    if (done) return
    done = true
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('scrollend', finish)
    // cooldown after the animation so inertia / held keys don't skip a section
    timers.push(window.setTimeout(release, COOLDOWN_MS))
  }
  const onScroll = () => {
    window.clearTimeout(settleTimer)
    settleTimer = window.setTimeout(finish, SETTLE_MS)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('scrollend', finish, { once: true })
  cleanupFns.push(() => {
    done = true
    window.clearTimeout(settleTimer)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('scrollend', finish)
  })
  // If nothing scrolls (already there) or the animation is cancelled, still settle.
  settleTimer = window.setTimeout(finish, reduce ? SETTLE_MS : 300)
  timers.push(window.setTimeout(finish, MAX_ANIMATION_MS))
}

export const scrollToSection = (el: HTMLElement) =>
  runLockedScroll((behavior) => el.scrollIntoView({ behavior, block: 'start' }))

export const scrollToPageTop = () =>
  runLockedScroll((behavior) => window.scrollTo({ top: 0, behavior }))
