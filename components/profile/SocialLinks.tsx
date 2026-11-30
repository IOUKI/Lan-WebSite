import React from 'react'
import PixelIcon from './PixelIcon'
import { EMAIL_ICON, GITHUB_ICON, INSTAGRAM_ICON, LINKEDIN_ICON } from './pixelIcons'

export type SocialKey = 'github' | 'instagram' | 'linkedin' | 'email'

interface SocialItem {
  key: SocialKey
  url: string
  label: string
}

const ICONS: Record<SocialKey, string[]> = {
  github: GITHUB_ICON,
  instagram: INSTAGRAM_ICON,
  linkedin: LINKEDIN_ICON,
  email: EMAIL_ICON,
}

/** Box-less pixel icons with a stepped idle wobble. */
const SocialLinks = ({ links }: { links: SocialItem[] }) => (
  <ul className="flex flex-wrap justify-center gap-x-10 gap-y-6 sm:justify-between">
    {links.map((link, i) => {
      const external = !link.url.startsWith('mailto')
      return (
        <li key={link.key}>
          <a
            href={link.url}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="px-social"
          >
            <span className="px-wobble" style={{ animationDelay: `${i * -0.55}s` }}>
              <PixelIcon rows={ICONS[link.key]} className="px-social-icon" />
            </span>
            <span className="px-social-label">{link.label}</span>
          </a>
        </li>
      )
    })}
  </ul>
)

export default SocialLinks
