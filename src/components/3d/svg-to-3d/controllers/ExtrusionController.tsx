'use client'

import React, { memo, useCallback, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useSvgTo3D } from '../context/SvgTo3DContext'

interface ExtrusionControllerProps {
  className?: string
}

export const ExtrusionController = memo(function ExtrusionController({ 
  className = '' 
}: ExtrusionControllerProps) {
  const { state, setSettings } = useSvgTo3D()
  const { settings } = state
  
  // Collapse states
  const [depthCollapsed, setDepthCollapsed] = useState(false)
  const [bevelCollapsed, setBevelCollapsed] = useState(false)
  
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

  const handleDepthChange = useCallback((depth: number) => {
    setSettings({ depth })
  }, [setSettings])

  const handleBevelEnabledChange = useCallback((bevelEnabled: boolean) => {
    setSettings({ bevelEnabled })
  }, [setSettings])

  const handleBevelThicknessChange = useCallback((bevelThickness: number) => {
    setSettings({ bevelThickness })
  }, [setSettings])

  const handleBevelSizeChange = useCallback((bevelSize: number) => {
    setSettings({ bevelSize })
  }, [setSettings])

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Depth Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setDepthCollapsed(!depthCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">DEPTH</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                {settings.depth.toFixed(1)}px
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {depthCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {depthCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${depthCollapsed ? 'max-h-0 opacity-0' : 'max-h-[150px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3">
            <div 
              className={`flex-1 relative flex items-center ${
                draggingSlider === 'depth' || hoveredSlider === 'depth' ? 'z-10' : ''
              }`}
              onMouseEnter={() => handleSliderMouseEnter('depth')}
              onMouseLeave={() => handleSliderMouseLeave('depth')}
            >
              <input
                type="range"
                min="1"
                max="200"
                step="1"
                value={settings.depth}
                onChange={(e) => handleDepthChange(Number(e.target.value))}
                onMouseDown={() => handleSliderMouseDown('depth')}
                onMouseUp={() => handleSliderMouseUp('depth')}
                className={`bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out ${
                  draggingSlider === 'depth' || hoveredSlider === 'depth' 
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
                  background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${(settings.depth / 200) * 100}%, var(--theme-glass-bg) ${(settings.depth / 200) * 100}%, var(--theme-glass-bg) 100%)`
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bevel Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setBevelCollapsed(!bevelCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">BEVEL</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                {settings.bevelEnabled ? 'ON' : 'OFF'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {bevelCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {bevelCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${bevelCollapsed ? 'max-h-0 opacity-0' : 'max-h-[400px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3 space-y-3">
            {/* Bevel Toggle */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="bevel-enabled"
                checked={settings.bevelEnabled}
                onChange={(e) => handleBevelEnabledChange(e.target.checked)}
                className="w-4 h-4 accent-accent cursor-pointer"
              />
              <label htmlFor="bevel-enabled" className="text-theme-secondary text-xs font-mono cursor-pointer">
                Enable Bevel
              </label>
            </div>

            {settings.bevelEnabled && (
              <>
                {/* Bevel Thickness */}
                <div>
                  <label className="block text-theme-secondary text-xs mb-1 font-mono">
                    Thickness: {settings.bevelThickness.toFixed(1)}px
                  </label>
                  <div 
                    className={`flex-1 relative flex items-center ${
                      draggingSlider === 'bevelThickness' || hoveredSlider === 'bevelThickness' ? 'z-10' : ''
                    }`}
                    onMouseEnter={() => handleSliderMouseEnter('bevelThickness')}
                    onMouseLeave={() => handleSliderMouseLeave('bevelThickness')}
                  >
                    <input
                      type="range"
                      min="0"
                      max="20"
                      step="0.5"
                      value={settings.bevelThickness}
                      onChange={(e) => handleBevelThicknessChange(Number(e.target.value))}
                      onMouseDown={() => handleSliderMouseDown('bevelThickness')}
                      onMouseUp={() => handleSliderMouseUp('bevelThickness')}
                      className={`bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out ${
                        draggingSlider === 'bevelThickness' || hoveredSlider === 'bevelThickness' 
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
                        background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${(settings.bevelThickness / 20) * 100}%, var(--theme-glass-bg) ${(settings.bevelThickness / 20) * 100}%, var(--theme-glass-bg) 100%)`
                      }}
                    />
                  </div>
                </div>

                {/* Bevel Size */}
                <div>
                  <label className="block text-theme-secondary text-xs mb-1 font-mono">
                    Size: {settings.bevelSize.toFixed(1)}px
                  </label>
                  <div 
                    className={`flex-1 relative flex items-center ${
                      draggingSlider === 'bevelSize' || hoveredSlider === 'bevelSize' ? 'z-10' : ''
                    }`}
                    onMouseEnter={() => handleSliderMouseEnter('bevelSize')}
                    onMouseLeave={() => handleSliderMouseLeave('bevelSize')}
                  >
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={settings.bevelSize}
                      onChange={(e) => handleBevelSizeChange(Number(e.target.value))}
                      onMouseDown={() => handleSliderMouseDown('bevelSize')}
                      onMouseUp={() => handleSliderMouseUp('bevelSize')}
                      className={`bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out ${
                        draggingSlider === 'bevelSize' || hoveredSlider === 'bevelSize' 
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
                        background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${(settings.bevelSize / 10) * 100}%, var(--theme-glass-bg) ${(settings.bevelSize / 10) * 100}%, var(--theme-glass-bg) 100%)`
                      }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

