'use client'

import Tooltip from '../Tooltip'

interface FloatingControlButtonProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  icon: string
  label: string
  isCollapsed: boolean
  onClick: () => void
  isDarkMode: boolean
  isScrolled: boolean
  transitionStep: number
}

export const FloatingControlButton = ({ 
  position, 
  icon, 
  label, 
  isCollapsed, 
  onClick, 
  isDarkMode, 
  isScrolled, 
  transitionStep 
}: FloatingControlButtonProps) => {
  const positionClasses = {
    'top-left': 'top-8 left-8',
    'top-right': 'top-8 right-8',
    'bottom-left': 'bottom-8 left-8',
    'bottom-right': 'bottom-8 right-8'
  }

  return (
    <div className={`absolute ${positionClasses[position]} pointer-events-auto`}>
      <Tooltip content={isCollapsed ? `Show ${label.toLowerCase()}` : `Hide ${label.toLowerCase()}`}>
        <button
          onClick={onClick}
          className={`w-16 h-16 rounded-lg flex items-center justify-center text-2xl transition-all duration-300 hover:scale-110 shadow-lg ${
            isDarkMode 
              ? 'bg-gray-800/80 border border-gray-600/50 hover:bg-gray-700/90 hover:border-gray-500/70' 
              : 'bg-white/80 border border-gray-300/50 hover:bg-white/90 hover:border-gray-400/70'
          } ${!isCollapsed ? (isDarkMode ? 'bg-cyan-400/20 border-cyan-400/50' : 'bg-cyan-600/20 border-cyan-600/50') : ''} ${isScrolled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {icon}
        </button>
      </Tooltip>
    </div>
  )
}
