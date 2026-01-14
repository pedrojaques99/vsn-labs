'use client'

import React, { memo, useCallback, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useSvgTo3D } from '../context/SvgTo3DContext'
import { ControlDropdown } from './ControlDropdown'

interface PNGModeControllerProps {
  className?: string
}

export const PNGModeController = memo(function PNGModeController({ 
  className = '' 
}: PNGModeControllerProps) {
  const { state, setSettings } = useSvgTo3D()
  const { settings } = state
  
  // Collapse state
  const [collapsed, setCollapsed] = useState(false)

  const handleModeChange = useCallback((imageMode: typeof settings.imageMode) => {
    setSettings({ imageMode })
  }, [setSettings])

  const handleQualityChange = useCallback((imageQuality: number) => {
    setSettings({ imageQuality })
  }, [setSettings])

  // Slider state for hover effects
  const [hoveredSlider, setHoveredSlider] = useState<string | null>(null)
  const [draggingSlider, setDraggingSlider] = useState<string | null>(null)

  const handleSliderMouseEnter = (sliderId: string) => {
    setHoveredSlider(sliderId)
  }

  const handleSliderMouseLeave = (sliderId: string) => {
    setHoveredSlider(null)
    setDraggingSlider(null)
  }

  const handleSliderMouseDown = (sliderId: string) => {
    setDraggingSlider(sliderId)
  }

  const handleSliderMouseUp = (sliderId: string) => {
    setDraggingSlider(null)
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {/* PNG Mode Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setCollapsed(!collapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">PNG MODE</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                {settings.imageMode?.toUpperCase() || 'SOLID'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {collapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {collapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${collapsed ? 'max-h-0 opacity-0' : 'max-h-[300px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3 space-y-3">
            {/* Mode Selection */}
            <div>
              <label className="block text-theme-secondary text-xs mb-2 font-mono">Rendering Mode</label>
              <ControlDropdown
                value={settings.imageMode || 'solid'}
                options={[
                  { value: 'solid', label: 'Solid Shape' },
                  { value: 'voxels', label: 'Voxel Grid' }
                ]}
                onChange={handleModeChange}
              />
            </div>

            {/* Quality Slider (only for voxels) */}
            {settings.imageMode === 'voxels' && (
              <div>
                <label className="block text-theme-secondary text-xs mb-1 font-mono">
                  Voxel Quality: {settings.imageQuality || 5}/10
                </label>
                <div 
                  className={`flex-1 relative flex items-center ${
                    draggingSlider === 'quality' || hoveredSlider === 'quality' ? 'z-10' : ''
                  }`}
                  onMouseEnter={() => handleSliderMouseEnter('quality')}
                  onMouseLeave={() => handleSliderMouseLeave('quality')}
                >
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={settings.imageQuality || 5}
                    onChange={(e) => handleQualityChange(Number(e.target.value))}
                    onMouseDown={() => handleSliderMouseDown('quality')}
                    onMouseUp={() => handleSliderMouseUp('quality')}
                    className={`bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out ${
                      draggingSlider === 'quality' || hoveredSlider === 'quality' 
                        ? 'h-1.5 w-full shadow-lg shadow-[var(--theme-accent)]/20 cursor-ew-resize' 
                        : 'h-1 w-full cursor-pointer'
                    }
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-1
                    [&::-webkit-slider-thumb]:h-4
                    [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                    [&::-webkit-slider-thumb]:border
                    [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-webkit-slider-thumb]:transition-all
                    [&::-webkit-slider-thumb]:duration-200
                    [&::-webkit-slider-thumb]:hover:w-2
                    [&::-webkit-slider-thumb]:hover:h-5
                    [&::-moz-range-thumb]:w-3
                    [&::-moz-range-thumb]:h-4
                    [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                    [&::-moz-range-thumb]:border-none
                    [&::-moz-range-thumb]:cursor-pointer`}
                    style={{
                      background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((settings.imageQuality || 5) / 10) * 100}%, var(--theme-glass-bg) ${((settings.imageQuality || 5) / 10) * 100}%, var(--theme-glass-bg) 100%)`
                    }}
                  />
                </div>
                <p className="text-xs text-theme-secondary mt-1 font-mono">
                  {settings.imageQuality && settings.imageQuality <= 3 ? '⚡ Fast (Low detail)' : 
                   settings.imageQuality && settings.imageQuality >= 8 ? '🐌 Slow (High detail)' :
                   '⚖️ Balanced'}
                </p>
              </div>
            )}

            {/* Info text */}
            <div className="text-xs text-theme-secondary font-mono leading-relaxed">
              {settings.imageMode === 'solid' ? (
                <>
                  <strong>Solid Shape:</strong> Creates a smooth 3D shape from the image silhouette. Best for logos and simple graphics.
                </>
              ) : (
                <>
                  <strong>Voxel Grid:</strong> Creates a pixelated 3D effect with individual cubes. Best for retro/pixel art style.
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

