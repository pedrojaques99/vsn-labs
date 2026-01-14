'use client'

interface FloatingPanelProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  title: string
  isCollapsed: boolean
  onClose: () => void
  isDarkMode: boolean
  children: React.ReactNode
}

export const FloatingPanel = ({ 
  position, 
  title, 
  isCollapsed, 
  onClose, 
  isDarkMode, 
  children 
}: FloatingPanelProps) => {
  const positionClasses = {
    'top-left': 'top-24 left-8',
    'top-right': 'top-24 right-8',
    'bottom-left': 'bottom-24 left-8',
    'bottom-right': 'bottom-24 right-8'
  }

  const sizeClasses = {
    'top-left': 'w-96 max-w-[calc(100vw-4rem)]',
    'top-right': 'w-80 max-w-[calc(100vw-4rem)]',
    'bottom-left': 'w-80 max-w-[calc(100vw-4rem)]',
    'bottom-right': 'w-80 max-w-[calc(100vw-4rem)]'
  }

  if (isCollapsed) return null

  return (
    <div className={`absolute ${positionClasses[position]} ${sizeClasses[position]} pointer-events-auto`}>
      <div className={`p-6 rounded-lg shadow-xl border transition-all duration-300 ${
        isDarkMode 
          ? 'bg-black/90 border-gray-600/50' 
          : 'bg-white/90 border-gray-300/50'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className={`text-lg font-bold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
            {title}
          </div>
          <button
            onClick={onClose}
            className={`p-1 ${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-800'} transition-colors`}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
