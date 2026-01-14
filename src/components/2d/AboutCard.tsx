'use client'

import React from 'react'
import { ExternalLink } from 'lucide-react'

interface AboutCardProps {
  title: string
  subtitle: string
  emoji?: string
  icon?: React.ReactNode // Keep for backward compatibility
  thumbnail?: string
  badge?: string // Feature badge
  showExternalLink?: boolean // Show external link icon
  onClick?: () => void
}

export function AboutCard({ 
  title, 
  subtitle, 
  emoji,
  icon, 
  thumbnail,
  badge,
  showExternalLink,
  onClick 
}: AboutCardProps) {
  return (
    <div
      onClick={onClick}
      className="w-full h-full flex flex-col glass-theme border border-[var(--theme-glass-border)] rounded-lg transition-all duration-200 cursor-pointer group hover:bg-theme-glass-hover hover:border-[var(--theme-accent)]/30"
    >
      {/* Thumbnail/Image area */}
      <div className="w-full h-32 overflow-hidden glass-theme-no-border rounded-t-lg relative">
        {badge && (
          <div className="absolute top-2 right-2 z-10">
            <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent border border-accent/30 glass-theme rounded">
              {badge}
            </span>
          </div>
        )}
        {thumbnail ? (
          <img 
            src={thumbnail} 
            alt={title}
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center glass-theme-no-border">
            {emoji ? (
              <div className="text-4xl group-hover:scale-110 transition-transform">
                {emoji}
              </div>
            ) : icon ? (
              <div className="text-theme-secondary group-hover:text-accent transition-colors">
                {icon}
              </div>
            ) : null}
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-4 bg-transparent">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="text-sm font-medium leading-tight truncate text-theme group-hover:text-theme transition-colors flex-1">
              {title}
            </div>
            {showExternalLink && (
              <ExternalLink size={12} className="flex-shrink-0 text-theme-secondary group-hover:text-accent transition-colors opacity-70 group-hover:opacity-100" />
            )}
          </div>
          <div className="text-xs leading-relaxed text-theme-secondary opacity-80 group-hover:opacity-100 transition-opacity duration-200">
            {subtitle}
          </div>
        </div>
      </div>
    </div>
  )
}
