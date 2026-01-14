'use client'

import React from 'react'
import { Plus } from 'lucide-react'

interface AddSlotButtonProps {
  onAddSlot: () => void
  currentCount: number
  maxCount: number
  onLoadPresetToAvailableSlot?: (url: string) => void
}

export default function AddSlotButton({ 
  onAddSlot, 
  currentCount, 
  maxCount,
  onLoadPresetToAvailableSlot
}: AddSlotButtonProps) {
  const [isHovered, setIsHovered] = React.useState(false)
  const [isDragOver, setIsDragOver] = React.useState(false)

  // Drag handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const url = e.dataTransfer.getData('text/plain')
    console.log('🎯 [ADD_SLOT_DRAG_DROP] Received URL:', url)
    if (url && onLoadPresetToAvailableSlot) {
      console.log('🎯 [ADD_SLOT_DRAG_DROP] Loading preset to available slot:', url)
      onLoadPresetToAvailableSlot(url)
    }
  }

  return (
    <div 
      className={`relative border rounded-lg glass-theme overflow-hidden transition-all duration-300 h-full min-h-[250px] sm:min-h-[300px] lg:min-h-[350px] flex flex-col p-2 hover:border-[var(--theme-accent)]/40 hover:bg-[var(--theme-accent)]/5 cursor-pointer group ${
        isDragOver 
          ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)]/10 scale-105 shadow-lg shadow-[var(--theme-accent)]/20' 
          : ''
      }`}
      onClick={onAddSlot}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      title={`Add slot (${currentCount}/${maxCount})`}
    >
      {/* Drag Over Indicator */}
      {isDragOver && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--theme-accent)]/20 backdrop-blur-sm rounded-lg animate-in fade-in-0 zoom-in-95 duration-150">
          <div className="text-center animate-in slide-in-from-top-2 fade-in-0 duration-200">
            <div className="text-2xl mb-2 animate-bounce">📥</div>
            <div className="text-[var(--theme-accent)] font-mono text-sm font-bold">
              DROP HERE
            </div>
          </div>
        </div>
      )}

      {/* Empty State CTA - Full height overlay */}
      {!isDragOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-[var(--theme-text-secondary)] min-h-[250px] pt-16">
          <div className="flex items-center gap-2 opacity-80">
            <Plus size={14} className="sm:w-5 sm:h-5 hover:scale-110 hover:text-[var(--theme-accent)] transition-transform duration-200" />
          </div>
          
          <div className={`text-[10px] transition-opacity duration-200 w-[50%] text-center ${isHovered ? 'opacity-70' : 'opacity-0'}`}>
            Add slot
          </div>
        </div>
      )}
    </div>
  )
}
