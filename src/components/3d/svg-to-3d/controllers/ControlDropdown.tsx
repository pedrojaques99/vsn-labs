'use client'

import React, { useState, useRef, useEffect } from 'react'

export interface DropdownOption<T = string> {
  value: T
  label: string
}

interface ControlDropdownProps<T = string> {
  value: T
  options: DropdownOption<T>[]
  onChange: (value: T) => void
  className?: string
}

export function ControlDropdown<T extends string = string>({ 
  value, 
  options, 
  onChange,
  className = ''
}: ControlDropdownProps<T>) {
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  
  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false)
      }
    }
    
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMenu])

  const selectedOption = options.find(opt => opt.value === value)

  return (
    <div className={`relative ${className}`} ref={menuRef}>
      <button
        onClick={(e) => {
          e.stopPropagation()
          setShowMenu(!showMenu)
        }}
        className="w-full px-3 py-2 glass-theme text-theme text-xs font-mono focus:outline-none focus:border-accent transition-colors rounded-lg text-left flex items-center justify-between hover:bg-theme-glass-hover"
      >
        <span>{selectedOption?.label || 'Select...'}</span>
        <svg 
          className={`w-4 h-4 transition-transform duration-200 ${showMenu ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {showMenu && (
        <>
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowMenu(false)}
          />
          
          {/* Dropdown menu */}
          <div className="absolute top-full left-0 right-0 mt-1 w-full border border-theme-border rounded-lg shadow-lg z-50 backdrop-blur-md bg-black/90">
            <div className="p-1">
              {options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onChange(option.value)
                    setShowMenu(false)
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs text-theme hover:bg-theme-glass-hover rounded transition-colors ${
                    value === option.value ? 'bg-theme-glass-hover' : ''
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full ${
                    value === option.value ? 'bg-accent' : 'bg-theme-border'
                  }`} />
                  <span>{option.label}</span>
                  {value === option.value && (
                    <svg className="w-3 h-3 text-accent ml-auto" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}







