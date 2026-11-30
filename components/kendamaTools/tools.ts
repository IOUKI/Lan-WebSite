/**
 * Single source of truth for the public kendama tools.
 *
 * To add a new tool: append an entry below with title / href / description / icon
 * and set `addedAt` to today (or the release date) in 'YYYY-MM-DD' format.
 * - The /profile homepage automatically shows the 4 newest tools (by `addedAt`).
 * - The /kendamaTools hub page shows all of them.
 */

export interface KendamaTool {
  title: string
  href: string
  description: string
  /** Bootstrap Icons class: bi-trophy for contest practice tools, bi-controller for games */
  icon: string
  /** ISO date 'YYYY-MM-DD'; used to determine recency */
  addedAt: string
}

export const KENDAMA_TOOLS: KendamaTool[] = [
  { title: 'KWC 2026', href: '/kendamaTools/KWC2026', description: '劍玉世界盃選招、計分與計時練習', icon: 'bi-trophy', addedAt: '2026-08-07' },
  { title: '2026 TKO', href: '/kendamaTools/2026TKO', description: '2026 TKO 指定賽練習', icon: 'bi-trophy', addedAt: '2025-12-24' },
  { title: '2025 South Jam', href: '/kendamaTools/2025SouthJam', description: '2025南方指定賽練習', icon: 'bi-trophy', addedAt: '2025-12-23' },
  { title: '閃電戰', href: '/kendamaTools/blitz', description: '比拚招式熟練度的遊戲玩法！', icon: 'bi-controller', addedAt: '2025-05-02' },
]

/** Tools sorted newest first (ISO dates sort correctly as strings). */
export const getToolsByRecency = (): KendamaTool[] =>
  [...KENDAMA_TOOLS].sort((a, b) => b.addedAt.localeCompare(a.addedAt))

export const getLatestTools = (count = 4): KendamaTool[] => getToolsByRecency().slice(0, count)
