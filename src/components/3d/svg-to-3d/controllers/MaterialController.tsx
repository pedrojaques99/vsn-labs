'use client'

import React, { memo, useCallback, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useSvgTo3D } from '../context/SvgTo3DContext'
import { ControlDropdown } from './ControlDropdown'

interface MaterialControllerProps {
  className?: string
}

export const MaterialController = memo(function MaterialController({ 
  className = '' 
}: MaterialControllerProps) {
  const { state, setSettings } = useSvgTo3D()
  const { settings } = state
  
  // Collapse states for each section
  const [typeCollapsed, setTypeCollapsed] = useState(false)
  const [colorCollapsed, setColorCollapsed] = useState(false)
  const [metallicCollapsed, setMetallicCollapsed] = useState(false)
  const [emissiveCollapsed, setEmissiveCollapsed] = useState(false)

  const handleMaterialChange = useCallback((material: typeof settings.material) => {
    setSettings({ material })
  }, [setSettings])

  const handleColorChange = useCallback((materialColor: string) => {
    setSettings({ materialColor })
  }, [setSettings])

  const handleMetalnessChange = useCallback((metalness: number) => {
    setSettings({ metalness })
  }, [setSettings])

  const handleRoughnessChange = useCallback((roughness: number) => {
    setSettings({ roughness })
  }, [setSettings])

  const handleEmissiveIntensityChange = useCallback((emissiveIntensity: number) => {
    setSettings({ emissiveIntensity })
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
      {/* Material Type Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setTypeCollapsed(!typeCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">TYPE</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                {settings.material.toUpperCase()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {typeCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {typeCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${typeCollapsed ? 'max-h-0 opacity-0' : 'max-h-[300px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3">
            <ControlDropdown
              value={settings.material}
              options={[
                { value: 'basic', label: 'Basic (Matte)' },
                { value: 'metallic', label: 'Metallic' },
                { value: 'colored', label: 'Colored (Shiny)' },
                { value: 'glass', label: 'Glass (Transparent)' },
                { value: 'emissive', label: 'Emissive (Glow)' }
              ]}
              onChange={handleMaterialChange}
            />
          </div>
        </div>
      </div>

      {/* Material Color Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setColorCollapsed(!colorCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">COLOR</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                {settings.materialColor.toUpperCase()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {colorCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {colorCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${colorCollapsed ? 'max-h-0 opacity-0' : 'max-h-[150px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={settings.materialColor}
                onChange={(e) => handleColorChange(e.target.value)}
                className="w-8 h-8 rounded border border-theme-border cursor-pointer"
              />
              <input
                type="text"
                value={settings.materialColor}
                onChange={(e) => handleColorChange(e.target.value)}
                className="flex-1 px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent transition-colors"
                placeholder="#808080"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Metallic Properties Section */}
      {settings.material === 'metallic' && (
        <div className="border border-theme rounded-sm glass-theme overflow-hidden">
          <div 
            className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
            onClick={() => setMetallicCollapsed(!metallicCollapsed)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-mono text-theme tracking-wide">METALLIC</h3>
                <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                  M:{settings.metalness.toFixed(1)} R:{settings.roughness.toFixed(1)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-theme-secondary font-mono">
                  {metallicCollapsed ? 'EXPAND' : 'COLLAPSE'}
                </span>
                {metallicCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
              </div>
            </div>
          </div>

          <div className={`transition-all duration-300 ease-in-out ${metallicCollapsed ? 'max-h-0 opacity-0' : 'max-h-[300px] opacity-100'} overflow-visible`}>
            <div className="px-3 pb-3 space-y-3">
              <div>
                <label className="block text-theme-secondary text-xs mb-1 font-mono">
                  Metalness: {settings.metalness.toFixed(2)}
                </label>
                <div 
                  className={`flex-1 relative flex items-center ${
                    draggingSlider === 'metalness' || hoveredSlider === 'metalness' ? 'z-10' : ''
                  }`}
                  onMouseEnter={() => handleSliderMouseEnter('metalness')}
                  onMouseLeave={() => handleSliderMouseLeave('metalness')}
                >
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={settings.metalness}
                    onChange={(e) => handleMetalnessChange(Number(e.target.value))}
                    onMouseDown={() => handleSliderMouseDown('metalness')}
                    onMouseUp={() => handleSliderMouseUp('metalness')}
                    className={`bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out ${
                      draggingSlider === 'metalness' || hoveredSlider === 'metalness' 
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
                      background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${settings.metalness * 100}%, var(--theme-glass-bg) ${settings.metalness * 100}%, var(--theme-glass-bg) 100%)`
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-theme-secondary text-xs mb-1 font-mono">
                  Roughness: {settings.roughness.toFixed(2)}
                </label>
                <div 
                  className={`flex-1 relative flex items-center ${
                    draggingSlider === 'roughness' || hoveredSlider === 'roughness' ? 'z-10' : ''
                  }`}
                  onMouseEnter={() => handleSliderMouseEnter('roughness')}
                  onMouseLeave={() => handleSliderMouseLeave('roughness')}
                >
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={settings.roughness}
                    onChange={(e) => handleRoughnessChange(Number(e.target.value))}
                    onMouseDown={() => handleSliderMouseDown('roughness')}
                    onMouseUp={() => handleSliderMouseUp('roughness')}
                    className={`bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out ${
                      draggingSlider === 'roughness' || hoveredSlider === 'roughness' 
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
                      background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${settings.roughness * 100}%, var(--theme-glass-bg) ${settings.roughness * 100}%, var(--theme-glass-bg) 100%)`
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Emissive Properties Section */}
      {settings.material === 'emissive' && (
        <div className="border border-theme rounded-sm glass-theme overflow-hidden">
          <div 
            className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
            onClick={() => setEmissiveCollapsed(!emissiveCollapsed)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-mono text-theme tracking-wide">EMISSIVE</h3>
                <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                  {settings.emissiveIntensity.toFixed(1)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-theme-secondary font-mono">
                  {emissiveCollapsed ? 'EXPAND' : 'COLLAPSE'}
                </span>
                {emissiveCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
              </div>
            </div>
          </div>

          <div className={`transition-all duration-300 ease-in-out ${emissiveCollapsed ? 'max-h-0 opacity-0' : 'max-h-[200px] opacity-100'} overflow-visible`}>
            <div className="px-3 pb-3">
              <label className="block text-theme-secondary text-xs mb-1 font-mono">
                Glow Intensity: {settings.emissiveIntensity.toFixed(2)}
              </label>
              <div 
                className={`flex-1 relative flex items-center ${
                  draggingSlider === 'emissive' || hoveredSlider === 'emissive' ? 'z-10' : ''
                }`}
                onMouseEnter={() => handleSliderMouseEnter('emissive')}
                onMouseLeave={() => handleSliderMouseLeave('emissive')}
              >
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={settings.emissiveIntensity}
                  onChange={(e) => handleEmissiveIntensityChange(Number(e.target.value))}
                  onMouseDown={() => handleSliderMouseDown('emissive')}
                  onMouseUp={() => handleSliderMouseUp('emissive')}
                  className={`bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out ${
                    draggingSlider === 'emissive' || hoveredSlider === 'emissive' 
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
                    background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${(settings.emissiveIntensity / 2) * 100}%, var(--theme-glass-bg) ${(settings.emissiveIntensity / 2) * 100}%, var(--theme-glass-bg) 100%)`
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
})
