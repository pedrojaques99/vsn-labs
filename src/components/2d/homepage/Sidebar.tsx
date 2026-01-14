'use client'

import React from 'react'
import { ExternalLink } from 'lucide-react'

interface Tool {
  name: string
  desc: string
  link: string
  icon: string
}

interface TeamMember {
  name: string
  role: string
  profile: string
  status: string
  avatar: string
}

interface NavStates {
  tools: boolean
  team: boolean
  contact: boolean
  works: boolean
  about: boolean
}

interface SidebarProps {
  navStates: NavStates
  selectedSection: string | null
  tools: Tool[]
  teamMembers: TeamMember[]
  onToggleFolder: (folderType: 'tools' | 'team' | 'about' | 'contact' | 'works') => void
  onSelectSection: (section: 'tools' | 'team' | 'about' | 'contact' | 'works') => void
  onDeselectSection: () => void
}

export function Sidebar({
  navStates,
  selectedSection,
  tools,
  teamMembers,
  onToggleFolder,
  onSelectSection,
  onDeselectSection
}: SidebarProps) {
  const handleSectionClick = (section: 'tools' | 'team' | 'about' | 'contact' | 'works') => {
    if (selectedSection === section) {
      // If clicking on an open section, toggle only the folder state (keep content panel open)
      if (section === 'tools' || section === 'team') {
        onToggleFolder(section)
      }
    } else {
      onSelectSection(section)
    }
  }

  return (
    <div className="w-full md:w-64 flex-shrink-0 glass-theme border border-[var(--theme-glass-border)] rounded-lg">
      {/* Header - Windows Explorer style */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[var(--theme-glass-border)] glass-theme">
        <div className="text-xs font-bold text-theme-secondary">
          VISANT STUDIO
        </div>
      </div>

      <div className="p-3">
        {/* Navigation Items */}
        <div className="space-y-1 mt-2">
          {/* Tools Folder */}
          <div>
            <div
              onClick={() => {
                onToggleFolder('tools')
                onSelectSection('tools')
              }}
              className={`group relative flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded text-sm transition-all duration-200 ease-out ${
                selectedSection === 'tools'
                  ? 'glass-theme bg-[var(--theme-glass-hover)] text-theme'
                  : 'text-theme-secondary hover:bg-theme-glass-hover hover:text-theme hover:translate-x-1'
              }`}
            >
              <div className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-r transition-all duration-200 ${
                selectedSection === 'tools' ? 'bg-accent' : 'bg-transparent group-hover:bg-accent/50'
              }`} />
              <button
                type="button"
                className="text-xs w-4 h-4 flex items-center justify-center select-none focus:outline-none text-theme-secondary group-hover:text-theme transition-all duration-200 group-hover:scale-110"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleFolder('tools')
                }}
              >
                {navStates.tools ? '−' : '+'}
              </button>
              <span className="transition-all duration-200">🛠️ Tools</span>
              <span className="ml-auto text-xs text-theme-secondary group-hover:text-theme/70 transition-colors duration-200">({tools.length})</span>
            </div>
            {navStates.tools && (
              <div className="ml-8 space-y-0.5">
                {tools.map((tool, index) => (
                  <a 
                    key={index}
                    href={tool.link}
                    target={tool.link.startsWith('http') ? '_blank' : '_self'}
                    rel={tool.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group/item relative flex items-center justify-between px-2 py-1.5 cursor-pointer rounded text-sm transition-all duration-200 ease-out text-theme-secondary hover:bg-theme-glass-hover hover:text-theme hover:translate-x-0.5"
                    onClick={(e) => {
                      e.stopPropagation()
                    }}
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-r bg-transparent group-hover/item:bg-accent/30 transition-all duration-200" />
                    <span className="pl-2 text-xs transition-all duration-200">{tool.name}</span>
                    <ExternalLink size={12} className="text-theme-secondary group-hover/item:text-accent opacity-0 group-hover/item:opacity-100 transition-all duration-200 translate-x-2 group-hover/item:translate-x-0" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Team Folder */}
          <div>
            <div
              onClick={() => {
                onToggleFolder('team')
                onSelectSection('team')
              }}
              className={`group relative flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded text-sm transition-all duration-200 ease-out ${
                selectedSection === 'team'
                  ? 'glass-theme bg-[var(--theme-glass-hover)] text-theme'
                  : 'text-theme-secondary hover:bg-theme-glass-hover hover:text-theme hover:translate-x-1'
              }`}
            >
              <div className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-r transition-all duration-200 ${
                selectedSection === 'team' ? 'bg-accent' : 'bg-transparent group-hover:bg-accent/50'
              }`} />
              <button
                type="button"
                className="text-xs w-4 h-4 flex items-center justify-center select-none focus:outline-none text-theme-secondary group-hover:text-theme transition-all duration-200 group-hover:scale-110"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleFolder('team')
                }}
              >
                {navStates.team ? '−' : '+'}
              </button>
              <span className="transition-all duration-200">👥 Team</span>
              <span className="ml-auto text-xs text-theme-secondary group-hover:text-theme/70 transition-colors duration-200">({teamMembers.length})</span>
            </div>
          </div>

          {/* About - Independent */}
          <div 
            onClick={() => handleSectionClick('about')}
            className={`group relative flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded text-sm transition-all duration-200 ease-out ${
              selectedSection === 'about'
                ? 'glass-theme bg-[var(--theme-glass-hover)] text-theme'
                : 'text-theme-secondary hover:bg-theme-glass-hover hover:text-theme hover:translate-x-1'
            }`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-r transition-all duration-200 ${
              selectedSection === 'about' ? 'bg-accent' : 'bg-transparent group-hover:bg-accent/50'
            }`} />
            <span className="text-xs w-4 text-center text-theme-secondary group-hover:text-theme transition-all duration-200">•</span>
            <span className="transition-all duration-200">ℹ️ About</span>
          </div>

          {/* Portfolio/Works */}
          <div 
            onClick={() => handleSectionClick('works')}
            className={`group relative flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded text-sm transition-all duration-200 ease-out ${
              selectedSection === 'works'
                ? 'glass-theme bg-[var(--theme-glass-hover)] text-theme'
                : 'text-theme-secondary hover:bg-theme-glass-hover hover:text-theme hover:translate-x-1'
            }`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-r transition-all duration-200 ${
              selectedSection === 'works' ? 'bg-accent' : 'bg-transparent group-hover:bg-accent/50'
            }`} />
            <span className="text-xs w-4 text-center text-theme-secondary group-hover:text-theme transition-all duration-200">•</span>
            <span className="transition-all duration-200">🎨 Portfolio</span>
          </div>
        </div>
      </div>
    </div>
  )
}

