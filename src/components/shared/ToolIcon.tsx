interface ToolIconProps {
  type: string
  size?: number
}

export const ToolIcon = ({ type, size = 16 }: ToolIconProps) => {
  const commonProps = { width: size, height: size, viewBox: '0 0 32 32', fill: 'currentColor', stroke: 'currentColor', strokeWidth: 1 }
  
  switch (type) {
    case 'vortex':
      return (
        <svg {...commonProps}>
          <path d="M16 4 C8 4, 4 8, 4 16 C4 24, 8 28, 16 28 C24 28, 28 24, 28 16 C28 8, 24 4, 16 4 Z" fill="none" />
          <path d="M16 8 C12 8, 8 12, 8 16 C8 20, 12 24, 16 24 C20 24, 24 20, 24 16 C24 12, 20 8, 16 8 Z" fill="none" />
          <circle cx="16" cy="16" r="4" fill="none" />
          <circle cx="16" cy="16" r="1" />
        </svg>
      )
    case 'grid-paint':
      return (
        <svg {...commonProps}>
          <rect x="6" y="6" width="6" height="6" rx="2" />
          <rect x="14" y="6" width="6" height="6" rx="2" />
          <rect x="22" y="6" width="6" height="6" rx="2" />
          <rect x="6" y="14" width="6" height="6" rx="2" />
          <rect x="22" y="14" width="6" height="6" rx="2" />
          <rect x="6" y="22" width="6" height="6" rx="2" />
          <rect x="14" y="22" width="6" height="6" rx="2" />
          <rect x="22" y="22" width="6" height="6" rx="2" />
          <line x1="12" y1="9" x2="14" y2="9" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="9" x2="22" y2="9" strokeWidth="2" strokeLinecap="round" />
          <line x1="9" y1="12" x2="9" y2="14" strokeWidth="2" strokeLinecap="round" />
          <line x1="25" y1="12" x2="25" y2="14" strokeWidth="2" strokeLinecap="round" />
          <line x1="9" y1="20" x2="9" y2="22" strokeWidth="2" strokeLinecap="round" />
          <line x1="17" y1="20" x2="17" y2="22" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="25" x2="14" y2="25" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="25" x2="22" y2="25" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'youtube':
      return (
        <svg {...commonProps}>
          <rect x="4" y="8" width="24" height="16" rx="2" fill="none" />
          <polygon points="12,12 12,20 18,16" />
          <rect x="20" y="10" width="2" height="4" />
          <rect x="23" y="12" width="2" height="2" />
          <rect x="20" y="18" width="2" height="4" />
          <rect x="23" y="18" width="2" height="2" />
        </svg>
      )
    case 'ellipse-audio':
      return (
        <svg {...commonProps}>
          <ellipse cx="16" cy="16" rx="10" ry="6" fill="none" />
          <ellipse cx="16" cy="16" rx="6" ry="10" fill="none" />
          <circle cx="16" cy="16" r="2" />
          <rect x="22" y="14" width="1" height="4" />
          <rect x="24" y="12" width="1" height="8" />
          <rect x="26" y="10" width="1" height="12" />
        </svg>
      )
    case 'palette':
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="16" r="8" fill="none" />
          <circle cx="16" cy="10" r="2" fill="currentColor" />
          <circle cx="22" cy="14" r="2" fill="currentColor" />
          <circle cx="22" cy="18" r="2" fill="currentColor" />
          <circle cx="16" cy="22" r="2" fill="currentColor" />
          <circle cx="10" cy="18" r="2" fill="currentColor" />
          <circle cx="10" cy="14" r="2" fill="currentColor" />
          <circle cx="16" cy="16" r="1" fill="currentColor" />
        </svg>
      )
    case 'halftone':
      return (
        <svg {...commonProps}>
          <rect x="6" y="6" width="20" height="20" rx="2" fill="none" />
          <circle cx="10" cy="10" r="1.5" />
          <circle cx="16" cy="10" r="1" />
          <circle cx="22" cy="10" r="1.5" />
          <circle cx="10" cy="16" r="1" />
          <circle cx="16" cy="16" r="2" />
          <circle cx="22" cy="16" r="1" />
          <circle cx="10" cy="22" r="1.5" />
          <circle cx="16" cy="22" r="1" />
          <circle cx="22" cy="22" r="1.5" />
        </svg>
      )
    case 'vsn-labs':
      return (
        <svg {...commonProps}>
          <rect x="4" y="4" width="24" height="24" rx="2" fill="none" />
          <rect x="8" y="8" width="6" height="6" rx="1" />
          <rect x="18" y="8" width="6" height="6" rx="1" />
          <rect x="8" y="18" width="6" height="6" rx="1" />
          <rect x="18" y="18" width="6" height="6" rx="1" />
          <circle cx="16" cy="16" r="1" />
          <line x1="11" y1="14" x2="11" y2="18" strokeWidth="1" />
          <line x1="21" y1="14" x2="21" y2="18" strokeWidth="1" />
          <line x1="14" y1="11" x2="18" y2="11" strokeWidth="1" />
          <line x1="14" y1="21" x2="18" y2="21" strokeWidth="1" />
        </svg>
      )
    case 'svg-to-3d':
      return (
        <svg {...commonProps}>
          <rect x="4" y="4" width="24" height="24" rx="2" fill="none" />
          <path d="M10 8 L16 8 L22 12 L16 16 L10 12 Z" fill="none" />
          <path d="M10 12 L10 20 L16 24 L22 20 L22 12" fill="none" />
          <line x1="16" y1="8" x2="16" y2="24" strokeWidth="1" />
          <line x1="10" y1="12" x2="16" y2="16" strokeWidth="1" />
          <line x1="22" y1="12" x2="16" y2="16" strokeWidth="1" />
        </svg>
      )
    case 'team':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="10" r="3" fill="none" />
          <circle cx="20" cy="10" r="3" fill="none" />
          <path d="M6 22 C6 18, 8 16, 12 16 C16 16, 18 18, 18 22" fill="none" />
          <path d="M14 22 C14 18, 16 16, 20 16 C24 16, 26 18, 26 22" fill="none" />
        </svg>
      )
    default:
      return (
        <svg {...commonProps}>
          <rect x="8" y="8" width="16" height="16" rx="2" fill="none" />
          <circle cx="16" cy="16" r="2" />
        </svg>
      )
  }
}
