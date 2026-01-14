'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Tooltip from '@/components/2d/Tooltip'

export default function BackButton() {
  const pathname = usePathname()
  
  // Don't show on homepage
  if (pathname === '/') {
    return null
  }

  return (
    <>
      {/* Left side navigation */}
      <div className="fixed top-6 left-6 rounded-md z-50 flex items-center gap-3">
        {/* Home Button with Logo Image */}
        <Tooltip content="Visant Labs Home" position="bottom">
          <Link 
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-theme px-3 py-2 text-sm font-mono flex items-center gap-2 text-theme-secondary hover:text-theme hover:bg-theme-glass-hover hover:border-accent transition-all duration-200"
          >
            <img 
              src="/logo-vsn-labs.png" 
              alt="Visant Labs Logo" 
              className="w-4 h-4 object-contain"
              style={{ display: 'block' }}
            />
          </Link>
        </Tooltip>
      </div>

      {/* Right side donate button */}
      <div className="fixed top-6 right-6 z-50">
        <Tooltip content="Support Visant Labs" position="bottom">
          <Link 
            href="/donate"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2 py-1 text-xs font-mono glass-theme text-theme-secondary hover:text-theme hover:bg-theme-glass-hover hover:border-accent transition-all duration-200"
          >
            ☕ <span>donate</span>
          </Link>
        </Tooltip>
      </div>

    </>
  )
}
