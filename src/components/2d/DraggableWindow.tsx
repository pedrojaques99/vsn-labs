'use client'

import { useState, useCallback, useEffect, ReactNode } from 'react'
import { X } from 'lucide-react'

interface DraggableWindowProps {
  title: string
  children: ReactNode
  isOpen: boolean
  onClose: () => void
  defaultPosition?: { x: number; y: number }
  className?: string
}

export default function DraggableWindow({
  title,
  children,
  isOpen,
  onClose,
  defaultPosition = { x: 0, y: 0 },
  className = ''
}: DraggableWindowProps) {
  const [position, setPosition] = useState(defaultPosition)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.parentElement?.getBoundingClientRect()
    if (rect) {
      setIsDragging(true)
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
    }
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      })
    }
  }, [isDragging, dragOffset])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  if (!isOpen) return null

  return (
    <div 
      className={`fixed z-10 glass-theme border-theme-border rounded-lg shadow-2xl ${className}`}
      style={{
        left: position.x === 0 ? '50%' : `${position.x}px`,
        bottom: position.x === 0 ? '2rem' : 'auto',
        top: position.x !== 0 ? `${position.y}px` : 'auto',
        transform: position.x === 0 ? 'translateX(-50%)' : 'none',
        cursor: isDragging ? 'grabbing' : 'default'
      }}
    >
      {/* Title Bar - Draggable */}
      <div 
        className="flex items-center justify-between px-4 py-2 border-b border-theme-border cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
      >
        <h3 className="text-theme font-bold font-mono text-sm">{title}</h3>
        <button
          onClick={onClose}
          className="text-theme-secondary hover:text-theme transition-colors p-1 hover:bg-theme-glass-hover rounded"
          title="Close"
        >
          <X size={14} />
        </button>
      </div>
      
      {/* Content */}
      <div className="p-4">
        {children}
      </div>
    </div>
  )
}

