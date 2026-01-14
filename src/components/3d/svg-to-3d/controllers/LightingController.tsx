'use client'

import React, { memo, useCallback, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useSvgTo3D } from '../context/SvgTo3DContext'
import { LightingPreset } from '../lighting/LightingManager'
import { ControlDropdown } from './ControlDropdown'

interface LightingControllerProps {
  className?: string
}

export const LightingController = memo(function LightingController({ 
  className = '' 
}: LightingControllerProps) {
  const { state, setSettings } = useSvgTo3D()
  const { settings } = state

  // Collapse state
  const [lightingCollapsed, setLightingCollapsed] = useState(false)

  const handleLightingChange = useCallback((lighting: LightingPreset) => {
    setSettings({ lighting })
  }, [setSettings])

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Lighting Style Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setLightingCollapsed(!lightingCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">LIGHTING</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                {settings.lighting.toUpperCase()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {lightingCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {lightingCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${lightingCollapsed ? 'max-h-0 opacity-0' : 'max-h-[300px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3">
            <ControlDropdown
              value={settings.lighting}
              options={[
                { value: 'studio', label: 'Studio (Neutral)' },
                { value: 'warm', label: 'Warm (Orange)' },
                { value: 'cool', label: 'Cool (Blue)' },
                { value: 'dramatic', label: 'Dramatic (High Contrast)' }
              ]}
              onChange={handleLightingChange}
            />
          </div>
        </div>
      </div>
    </div>
  )
})
