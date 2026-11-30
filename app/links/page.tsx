'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import PixelIcon from '@/components/profile/PixelIcon'
import PixelWaves from '@/components/profile/PixelWaves'
import ThemeSwitcher from '@/components/ThemeSwitcher'
import { GITHUB_USERNAME, SOCIAL_ICONS, SOCIAL_LINKS } from '@/components/profile/socialLinks'

const btnClass = 'px-panel px-hover flex w-full min-h-[3.5rem] items-center gap-4 px-5 py-4 text-lg'

const LinksPage = () => {
  const [avatar, setAvatar] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => { if (!cancelled && u?.avatar_url) setAvatar(u.avatar_url) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden">
      <PixelWaves className="px-waves" />
      <div className="absolute right-4 top-4 z-10"><ThemeSwitcher /></div>
      <main className="relative z-10 mx-auto flex w-full max-w-sm flex-col items-center px-5 pb-16 pt-14">
        <div className="px-avatar px-panel" style={{ width: '6rem', height: '6rem' }}>
          {avatar ? <img src={avatar} alt="Lan" /> : <div className="px-skel h-full w-full" />}
        </div>
        <h1 className="px-hero-name mt-6 text-3xl">Lan</h1>
        <p className="px-hero-bio mt-4 text-center" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>劍玉 × 程式</p>

        <ul className="mt-10 flex w-full flex-col gap-6">
          <li>
            <Link href="/profile#tools" className={btnClass}>
              <span aria-hidden="true">▶</span>
              <span>劍玉工具</span>
            </Link>
          </li>
          {SOCIAL_LINKS.map((link) => {
            const external = !link.url.startsWith('mailto')
            return (
              <li key={link.key}>
                <a
                  href={link.url}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className={btnClass}
                >
                  <PixelIcon rows={SOCIAL_ICONS[link.key]} className="size-8 shrink-0" />
                  <span>{link.label}</span>
                </a>
              </li>
            )
          })}
        </ul>

        <Link href="/profile" className="px-hero-bio mt-12 px-4 py-2 text-sm">首頁</Link>
      </main>
    </div>
  )
}

export default LinksPage
