import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
}

export const IconSearch = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.2 4.2" />
  </svg>
)

export const IconHeart = ({ filled, ...p }: P & { filled?: boolean }) => (
  <svg {...base} {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20.2s-7.2-4.4-9.1-8.7C1.5 8.2 3.4 4.8 6.9 4.5c2-.2 3.7.9 5.1 2.6 1.4-1.7 3.1-2.8 5.1-2.6 3.5.3 5.4 3.7 4 7-1.9 4.3-9.1 8.7-9.1 8.7z" />
  </svg>
)

export const IconShare = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="M8.3 10.8l7.4-4.1M8.3 13.2l7.4 4.1" />
  </svg>
)

export const IconDownload = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 4v11m0 0l-4.2-4.2M12 15l4.2-4.2M4.5 19.5h15" />
  </svg>
)

export const IconClose = (p: P) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

export const IconZoomIn = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M11 8.3v5.4M8.3 11h5.4M16 16l4.2 4.2" />
  </svg>
)

export const IconZoomOut = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M8.3 11h5.4M16 16l4.2 4.2" />
  </svg>
)

export const IconReset = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9" />
  </svg>
)

export const IconFlip = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 8.5h13.5l-3.2-3.2M20 15.5H6.5l3.2 3.2" />
  </svg>
)

export const IconCopy = (p: P) => (
  <svg {...base} {...p}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
    <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
  </svg>
)

export const IconCheck = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

export const IconChevronLeft = (p: P) => (
  <svg {...base} {...p}>
    <path d="M14.5 6l-6 6 6 6" />
  </svg>
)

export const IconChevronRight = (p: P) => (
  <svg {...base} {...p}>
    <path d="M9.5 6l6 6-6 6" />
  </svg>
)

export const IconArrowUp = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 19V5m0 0l-5 5m5-5l5 5" />
  </svg>
)

export const IconPlay = (p: P) => (
  <svg {...base} {...p}>
    <polygon points="8,5.5 18.5,12 8,18.5" />
  </svg>
)

export const IconContact = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 6.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-8l-4.5 3v-3H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z" />
    <circle cx="9" cy="12" r="1" fill="currentColor" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
    <circle cx="15" cy="12" r="1" fill="currentColor" />
  </svg>
)

export const IconGithub = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.04 1.53 1.04.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
  </svg>
)

export const IconQq = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 3.5c-3.6 0-6 2.7-6 6.4v1.4c-.9.9-1.8 2.6-1.5 3.9.2.8.9.8 1.6.1.5 1.6 1.8 2.8 3.5 3.3-.9.4-1.6.9-1.6 1.5 0 .7 1.7 1 4 .8 2.3.2 4-.1 4-.8 0-.6-.7-1.1-1.6-1.5 1.7-.5 3-1.7 3.5-3.3.7.7 1.4.7 1.6-.1.3-1.3-.6-3-1.5-3.9V9.9c0-3.7-2.4-6.4-6-6.4z" />
  </svg>
)

export const IconDouyin = (p: P) => (
  <svg {...base} {...p}>
    <path d="M14 4v10.2a3.8 3.8 0 1 1-3-3.7M14 4c.7 2.4 2.5 4.1 5 4.4" />
  </svg>
)

export const IconMail = (p: P) => (
  <svg {...base} {...p}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
    <path d="M4.5 7l7.5 5.5L19.5 7" />
  </svg>
)

export const IconExternal = (p: P) => (
  <svg {...base} {...p}>
    <path d="M14 5h5v5M19 5l-8.5 8.5M19 13.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6.5A1.5 1.5 0 0 1 6 5h4.5" />
  </svg>
)
