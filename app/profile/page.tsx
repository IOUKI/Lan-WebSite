'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import PixelWaves from '@/components/profile/PixelWaves'
import PixelIcon from '@/components/profile/PixelIcon'
import ScrollDown from '@/components/profile/ScrollDown'
import BackToTop from '@/components/profile/BackToTop'
import SectionPager from '@/components/profile/SectionPager'
import SlamCard from '@/components/profile/SlamCard'
import Toolbox from '@/components/profile/Toolbox'
import SocialLinks from '@/components/profile/SocialLinks'
import { GITHUB_USERNAME, SOCIAL_LINKS } from '@/components/profile/socialLinks'
import { SECTION_IDS, scrollToSection } from '@/components/profile/sectionPager'
import { getLatestTools } from '@/components/kendamaTools/tools'
import { FORK_ICON, STAR_ICON } from '@/components/profile/pixelIcons'

interface GitHubUser {
  login: string
  avatar_url: string
  name: string | null
  bio: string | null
  public_repos: number
  followers: number
  following: number
  html_url: string
}

interface GitHubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  topics: string[]
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  Go: '#00ADD8',
  Rust: '#dea584',
  Shell: '#89e051',
}

const LATEST_TOOLS = getLatestTools(4)

const ProfileHomePage = () => {
  const [user, setUser] = useState<GitHubUser | null>(null)
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchGitHub = async () => {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${GITHUB_USERNAME}`),
          fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=4`),
        ])
        if (userRes.ok) setUser(await userRes.json())
        if (reposRes.ok) setRepos(await reposRes.json())
      } catch {
        // silently fail — static fallback will show
      } finally {
        setLoading(false)
      }
    }
    fetchGitHub()
  }, [])

  // Hash navigation (#hero|#tools|#projects|#social): initial load + hashchange.
  useEffect(() => {
    const goToHash = () => {
      const id = window.location.hash.slice(1)
      if (!(SECTION_IDS as readonly string[]).includes(id)) return
      const el = document.getElementById(id)
      if (!el) return
      scrollToSection(el) // helper already uses instant scroll under reduced-motion
    }
    // wait a frame so layout (section heights) is settled before measuring
    const raf = requestAnimationFrame(goToHash)
    window.addEventListener('hashchange', goToHash)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('hashchange', goToHash)
    }
  }, [])

  return (
    <div className="relative">
      {/* Hero Section */}
      <section id="hero" className="px-hero-bleed px-section overflow-hidden">
        <PixelWaves className="px-waves" />
        <div className="px-hero-content">
          <div className="px-avatar px-panel">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.login} />
            ) : (
              <div className="px-skel h-full w-full" />
            )}
          </div>

          <h1 className="px-hero-name mt-7">{user?.name || 'Lan'}</h1>
          <p className="px-hero-bio mt-5 max-w-md" style={{ fontSize: '1rem', lineHeight: 1.6 }}>
            {user?.bio || `@${GITHUB_USERNAME}`}
          </p>

          {user && (
            <div className="mt-8 flex gap-4 sm:gap-6">
              {[
                { n: user.public_repos, l: 'Repos' },
                { n: user.followers, l: 'Followers' },
                { n: user.following, l: 'Following' },
              ].map((s) => (
                <div key={s.l} className="px-stat px-panel">
                  <b>{s.n}</b>
                  <span>{s.l}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <ScrollDown targetId="tools" label="捲動到劍玉工具" />
      </section>

      {/* Kendama Tools Section */}
      <section id="tools" className="px-section">
        <div className="px-section-body">
        <h2 className="px-title">劍玉工具</h2>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {LATEST_TOOLS.map((tool, i) => (
            <SlamCard key={tool.href} from="bottom" delay={i * 0.12}>
              <Toolbox href={tool.href} title={tool.title} description={tool.description} />
            </SlamCard>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link href="/kendamaTools" className="px-btn px-panel px-hover">
            查看全部工具 <span aria-hidden="true">&gt;</span>
          </Link>
        </div>
        </div>
        <ScrollDown targetId="projects" label="捲動到近期專案" />
      </section>

      {/* Projects Section */}
      <section id="projects" className="px-section">
        <div className="px-section-body">
        <h2 className="px-title">近期專案</h2>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-skel" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {repos.map((repo, i) => (
              <SlamCard key={repo.id} from={i % 2 === 0 ? 'left' : 'right'} delay={(i % 2) * 0.08}>
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-card px-panel px-hover"
                >
                  <h3 className="px-card-title">{repo.name}</h3>
                  <p className="px-muted px-card-desc">{repo.description || '沒有描述'}</p>
                  <div className="px-meta">
                    {repo.language && (
                      <span>
                        <i className="px-dot" style={{ backgroundColor: LANGUAGE_COLORS[repo.language] || '#888' }} />
                        {repo.language}
                      </span>
                    )}
                    {repo.stargazers_count > 0 && (
                      <span>
                        <PixelIcon rows={STAR_ICON} /> {repo.stargazers_count}
                      </span>
                    )}
                    {repo.forks_count > 0 && (
                      <span>
                        <PixelIcon rows={FORK_ICON} /> {repo.forks_count}
                      </span>
                    )}
                  </div>
                </a>
              </SlamCard>
            ))}
          </div>
        )}
        </div>
        <ScrollDown targetId="social" label="捲動到社群連結" />
      </section>

      {/* Social Links Section */}
      <section id="social" className="px-section px-section-last">
        <div className="px-section-body">
        <h2 className="px-title">社群連結</h2>
        <SocialLinks links={SOCIAL_LINKS} />
        </div>
      </section>
      <BackToTop />
      <SectionPager />
    </div>
  )
}

export default ProfileHomePage
