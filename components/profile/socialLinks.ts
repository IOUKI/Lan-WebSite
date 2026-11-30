import { EMAIL_ICON, GITHUB_ICON, INSTAGRAM_ICON, LINKEDIN_ICON } from './pixelIcons'

export const GITHUB_USERNAME = 'IOUKI'

export type SocialKey = 'github' | 'instagram' | 'linkedin' | 'email'

export interface SocialItem {
  key: SocialKey
  url: string
  label: string
}

export const SOCIAL_LINKS: SocialItem[] = [
  { key: 'github', url: `https://github.com/${GITHUB_USERNAME}`, label: 'GitHub' },
  { key: 'instagram', url: 'https://www.instagram.com/lan_bluendama/', label: 'Instagram' },
  { key: 'linkedin', url: 'https://tw.linkedin.com/in/%E7%A8%8B%E5%87%B1-%E5%BC%B5-9b971a28b', label: 'LinkedIn' },
  { key: 'email', url: 'mailto:quw112233456@gmail.com', label: 'Email' },
]

export const SOCIAL_ICONS: Record<SocialKey, string[]> = {
  github: GITHUB_ICON,
  instagram: INSTAGRAM_ICON,
  linkedin: LINKEDIN_ICON,
  email: EMAIL_ICON,
}
