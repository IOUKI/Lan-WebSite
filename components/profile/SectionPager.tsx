'use client'

import { useEffect } from 'react'
import { SECTION_IDS, isPagerLocked, scrollToSection } from './sectionPager'

const WHEEL_THRESHOLD = 12
const WHEEL_RESET_MS = 200
const EDGE_TOLERANCE = 4

const DESKTOP_QUERIES = ['(hover: hover) and (pointer: fine)', '(min-width: 768px)']

const isEditable = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  if (!el || !el.tagName) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

const getSections = () =>
  SECTION_IDS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)

/** Index of the section covering the top of the viewport. Footer/seabed count as the last one. */
const currentIndex = (sections: HTMLElement[]) => {
  let idx = 0
  sections.forEach((s, i) => {
    if (s.getBoundingClientRect().top <= EDGE_TOLERANCE) idx = i
  })
  return idx
}

/**
 * Desktop-only fullpage paging for the /profile homepage. Mounted only from the homepage;
 * inert (no listeners, no preventDefault) on touch / coarse-pointer / narrow viewports.
 */
const SectionPager = () => {
  useEffect(() => {
    const mqls = DESKTOP_QUERIES.map((q) => window.matchMedia(q))
    let attached = false
    let acc = 0
    let accTimer: number | undefined

    /** Returns true if the event was handled (caller should preventDefault). */
    const page = (dir: 1 | -1, event: Event): boolean => {
      const sections = getSections()
      if (sections.length === 0) return false
      const i = currentIndex(sections)
      const rect = sections[i].getBoundingClientRect()
      const last = i === sections.length - 1

      let target: HTMLElement | undefined
      if (dir === 1) {
        // Tall section not yet at its bottom, or last screen: normal scroll.
        if (last || rect.bottom > window.innerHeight + EDGE_TOLERANCE) return false
        target = sections[i + 1]
      } else {
        // Not at the section's top edge yet: normal scroll (also covers the footer region).
        if (rect.top < -EDGE_TOLERANCE) return false
        if (i === 0) return false
        target = sections[i - 1]
      }
      if (!target) return false
      event.preventDefault()
      acc = 0
      scrollToSection(target)
      return true
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      if (isPagerLocked()) {
        // Swallow inertia/bursts during a page transition (except where free scroll would apply).
        e.preventDefault()
        return
      }
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1
      const dy = e.deltaY * unit
      if (acc !== 0 && Math.sign(acc) !== Math.sign(dy)) acc = 0
      acc += dy
      window.clearTimeout(accTimer)
      accTimer = window.setTimeout(() => (acc = 0), WHEEL_RESET_MS)
      if (Math.abs(acc) < WHEEL_THRESHOLD) {
        // Wait for threshold; keep the page still meanwhile only if we'd page.
        return
      }
      page(acc > 0 ? 1 : -1, e)
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (isEditable(e.target)) return
      const tag = (e.target as HTMLElement | null)?.tagName
      let dir: 1 | -1 | 0 = 0
      switch (e.key) {
        case 'PageDown':
        case 'ArrowDown':
          dir = e.shiftKey ? 0 : 1
          break
        case 'PageUp':
        case 'ArrowUp':
          dir = e.shiftKey ? 0 : -1
          break
        case ' ':
          // Space activates focused buttons/links; leave those alone.
          if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return
          dir = e.shiftKey ? -1 : 1
          break
        case 'Home':
        case 'End': {
          if (e.shiftKey) return
          const sections = getSections()
          if (!sections.length) return
          e.preventDefault()
          if (isPagerLocked()) return
          scrollToSection(e.key === 'Home' ? sections[0] : sections[sections.length - 1])
          return
        }
        default:
          return
      }
      if (dir === 0) return
      if (isPagerLocked()) {
        e.preventDefault()
        return
      }
      page(dir, e)
    }

    const attach = () => {
      if (attached) return
      attached = true
      window.addEventListener('wheel', onWheel, { passive: false })
      window.addEventListener('keydown', onKey)
    }
    const detach = () => {
      if (!attached) return
      attached = false
      acc = 0
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
    }
    const sync = () => (mqls.every((m) => m.matches) ? attach() : detach())

    sync()
    mqls.forEach((m) => m.addEventListener('change', sync))
    return () => {
      mqls.forEach((m) => m.removeEventListener('change', sync))
      window.clearTimeout(accTimer)
      detach()
    }
  }, [])

  return null
}

export default SectionPager
