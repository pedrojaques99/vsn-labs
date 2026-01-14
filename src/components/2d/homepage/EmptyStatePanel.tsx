'use client'

import React, { useState, useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface EmptyStatePanelProps {
  isDarkMode: boolean
  onClose?: () => void
}

export function EmptyStatePanel({ isDarkMode, onClose }: EmptyStatePanelProps) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (panelRef.current) {
        const rect = panelRef.current.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        
        setMousePos({ x, y })
      }
    }

    const panel = panelRef.current
    if (panel) {
      panel.addEventListener('mousemove', handleMouseMove)
      panel.addEventListener('mouseenter', () => setIsHovered(true))
      panel.addEventListener('mouseleave', () => setIsHovered(false))
      
      return () => {
        panel.removeEventListener('mousemove', handleMouseMove)
        panel.removeEventListener('mouseenter', () => setIsHovered(true))
        panel.removeEventListener('mouseleave', () => setIsHovered(false))
      }
    }
  }, [])

  // Calculate gradient position based on mouse position
  const gradientX = mousePos.x / (panelRef.current?.offsetWidth || 1) * 100
  const gradientY = mousePos.y / (panelRef.current?.offsetHeight || 1) * 100

  return (
    <div
      ref={panelRef}
      className={`border p-12 rounded-lg text-center relative overflow-hidden transition-all duration-300 ${
        isDarkMode 
          ? 'border-gray-600/50 bg-black/30 text-gray-400' 
          : 'border-gray-300/50 bg-white/50 text-gray-600'
      } ${isHovered ? 'scale-[1.01] shadow-lg' : 'scale-100'}`}
      style={{
        background: isHovered
          ? isDarkMode
            ? `radial-gradient(circle 300px at ${gradientX}% ${gradientY}%, rgba(82, 221, 235, 0.05) 0%, rgba(0, 0, 0, 0.3) 70%)`
            : `radial-gradient(circle 300px at ${gradientX}% ${gradientY}%, rgba(82, 221, 235, 0.1) 0%, rgba(255, 255, 255, 0.5) 70%)`
          : undefined
      }}
    >
      {/* Close button */}
      {onClose && (
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded transition-all duration-200 ${
            isDarkMode 
              ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50' 
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
          } hover:scale-110`}
          title="Close"
        >
          <X size={16} />
        </button>
      )}

      {/* Animated cursor effect */}
      {isHovered && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: mousePos.x - 20,
            top: mousePos.y - 20,
            width: 40,
            height: 40,
            transition: 'transform 0.1s ease-out'
          }}
        >
          <div
            className={`w-full h-full rounded-full animate-pulse ${
              isDarkMode
                ? 'bg-cyan-400/20 border border-cyan-400/40'
                : 'bg-cyan-500/20 border border-cyan-500/40'
            }`}
          />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10">
        <div className={`text-lg mb-2 transition-all duration-300 ${isHovered ? 'scale-105' : 'scale-100'}`}>
          Select an item from the navigation tree
        </div>
        <div className={`text-sm opacity-70 transition-all duration-300 ${isHovered ? 'opacity-90' : 'opacity-70'}`}>
          Click on any folder or item in the sidebar to view its contents
        </div>
      </div>
    </div>
  )
}

