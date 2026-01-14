'use client'

import React, { memo, useCallback, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useSvgTo3D } from '../context/SvgTo3DContext'

interface TransformControllerProps {
  className?: string
  onResetTransform?: () => void
}

export const TransformController = memo(function TransformController({ 
  className = '',
  onResetTransform
}: TransformControllerProps) {
  const { state, setSettings } = useSvgTo3D()
  const { settings } = state
  
  // Collapse states
  const [positionCollapsed, setPositionCollapsed] = useState(false)
  const [rotationCollapsed, setRotationCollapsed] = useState(false)
  const [scaleCollapsed, setScaleCollapsed] = useState(false)

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Position Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setPositionCollapsed(!positionCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">POSITION</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                X:{(settings.positionX || 0).toFixed(1)} Y:{(settings.positionY || 0).toFixed(1)} Z:{(settings.positionZ || 0).toFixed(1)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {positionCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {positionCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${positionCollapsed ? 'max-h-0 opacity-0' : 'max-h-[200px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-theme-secondary text-xs mb-1">X</label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.positionX || 0}
                  onChange={(e) => setSettings({ positionX: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-theme-secondary text-xs mb-1">Y</label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.positionY || 0}
                  onChange={(e) => setSettings({ positionY: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-theme-secondary text-xs mb-1">Z</label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.positionZ || 0}
                  onChange={(e) => setSettings({ positionZ: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rotation Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setRotationCollapsed(!rotationCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">ROTATION</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                X:{(settings.rotationX || 0).toFixed(0)}° Y:{(settings.rotationY || 0).toFixed(0)}° Z:{(settings.rotationZ || 0).toFixed(0)}°
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {rotationCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {rotationCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${rotationCollapsed ? 'max-h-0 opacity-0' : 'max-h-[200px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-theme-secondary text-xs mb-1">X</label>
                <input
                  type="number"
                  step="1"
                  value={settings.rotationX || 0}
                  onChange={(e) => setSettings({ rotationX: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-theme-secondary text-xs mb-1">Y</label>
                <input
                  type="number"
                  step="1"
                  value={settings.rotationY || 0}
                  onChange={(e) => setSettings({ rotationY: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-theme-secondary text-xs mb-1">Z</label>
                <input
                  type="number"
                  step="1"
                  value={settings.rotationZ || 0}
                  onChange={(e) => setSettings({ rotationZ: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scale Section */}
      <div className="border border-theme rounded-sm glass-theme overflow-hidden">
        <div 
          className="p-3 cursor-pointer hover:bg-theme-glass-hover transition-colors"
          onClick={() => setScaleCollapsed(!scaleCollapsed)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-mono text-theme tracking-wide">SCALE</h3>
              <div className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                {settings.scale.toFixed(2)}x
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {scaleCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {scaleCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-300 ease-in-out ${scaleCollapsed ? 'max-h-0 opacity-0' : 'max-h-[300px] opacity-100'} overflow-visible`}>
          <div className="px-3 pb-3 space-y-3">
            {/* Uniform Scale */}
            <div>
              <label className="block text-theme-secondary text-xs mb-1 font-mono">
                Uniform: {settings.scale.toFixed(2)}x
              </label>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={settings.scale}
                onChange={(e) => setSettings({ scale: Number(e.target.value) })}
                className="w-full h-2 bg-theme-glass-bg rounded-lg appearance-none cursor-pointer accent-accent"
              />
            </div>
            
            {/* Individual Scale */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-theme-secondary text-xs mb-1">X</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="5"
                  value={settings.scaleX || 1}
                  onChange={(e) => setSettings({ scaleX: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-theme-secondary text-xs mb-1">Y</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="5"
                  value={settings.scaleY || 1}
                  onChange={(e) => setSettings({ scaleY: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-theme-secondary text-xs mb-1">Z</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="5"
                  value={settings.scaleZ || 1}
                  onChange={(e) => setSettings({ scaleZ: Number(e.target.value) })}
                  className="w-full px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Button */}
      {onResetTransform && (
        <button
          onClick={onResetTransform}
          className="w-full px-3 py-2 glass-theme text-theme text-xs font-mono hover:bg-theme-glass-hover transition-colors rounded-lg"
        >
          Reset Transform
        </button>
      )}
    </div>
  )
})

