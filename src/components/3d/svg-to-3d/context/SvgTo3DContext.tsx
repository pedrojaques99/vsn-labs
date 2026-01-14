'use client'

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react'
import * as THREE from 'three'

export interface ExtrudeSettings {
  // Geometry settings (require reload)
  depth: number
  bevelEnabled: boolean
  bevelThickness: number
  bevelSize: number
  
  // Material settings (real-time update)
  material: 'basic' | 'metallic' | 'colored' | 'glass' | 'emissive'
  materialColor: string
  metalness: number
  roughness: number
  emissiveIntensity: number
  
  // Transform settings (real-time update)
  scale: number
  scaleX?: number
  scaleY?: number
  scaleZ?: number
  positionX?: number
  positionY?: number
  positionZ?: number
  rotationX?: number
  rotationY?: number
  rotationZ?: number
  
  // Environment settings (real-time update)
  backgroundColor: string
  showGrid: boolean
  showWireframe?: boolean
  showBackground: boolean
  lighting: 'studio' | 'warm' | 'cool' | 'dramatic'
  
  // Image settings (require reload)
  imageQuality?: number // 1-10 scale for PNG voxel density
  imageMode?: 'voxels' | 'solid' // PNG rendering mode
}

interface SvgTo3DState {
  settings: ExtrudeSettings
  debouncedSettings: ExtrudeSettings
  isLoading: boolean
  hasSvg: boolean
  fileName: string
  showQuickStart: boolean
  isApplyingChanges: boolean
}

type SvgTo3DAction = 
  | { type: 'SET_SETTINGS'; payload: Partial<ExtrudeSettings> }
  | { type: 'SET_DEBOUNCED_SETTINGS'; payload: ExtrudeSettings }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_HAS_SVG'; payload: boolean }
  | { type: 'SET_FILE_NAME'; payload: string }
  | { type: 'SET_SHOW_QUICK_START'; payload: boolean }
  | { type: 'SET_APPLYING_CHANGES'; payload: boolean }

const defaultSettings: ExtrudeSettings = {
  depth: 20,
  bevelEnabled: true,
  bevelThickness: 2,
  bevelSize: 1,
  material: 'basic',
  materialColor: '#808080',
  metalness: 0.5,
  roughness: 0.5,
  emissiveIntensity: 0,
  scale: 1,
  backgroundColor: '#1a1a1a',
  showGrid: true,
  showBackground: true,
  lighting: 'studio',
  imageQuality: 5, // Medium quality by default
  imageMode: 'solid' // Solid shape by default for PNG
}

const initialState: SvgTo3DState = {
  settings: defaultSettings,
  debouncedSettings: defaultSettings,
  isLoading: false,
  hasSvg: false,
  fileName: '',
  showQuickStart: true,
  isApplyingChanges: false
}

// Settings that require geometry reload (debounced)
export const GEOMETRY_SETTINGS = [
  'depth',
  'bevelEnabled',
  'bevelThickness',
  'bevelSize',
  'imageQuality',
  'imageMode'
] as const

// Settings that update in real-time (no reload needed)
export const REALTIME_SETTINGS = [
  'material',
  'materialColor',
  'metalness',
  'roughness',
  'emissiveIntensity',
  'scale',
  'scaleX',
  'scaleY',
  'scaleZ',
  'positionX',
  'positionY',
  'positionZ',
  'rotationX',
  'rotationY',
  'rotationZ',
  'backgroundColor',
  'showGrid',
  'showWireframe',
  'showBackground',
  'lighting'
] as const

// Helper to check if settings require geometry reload
export function requiresGeometryReload(
  oldSettings: ExtrudeSettings,
  newSettings: Partial<ExtrudeSettings>
): boolean {
  return GEOMETRY_SETTINGS.some(key => {
    const newValue = newSettings[key]
    return newValue !== undefined && oldSettings[key] !== newValue
  })
}

function svgTo3DReducer(state: SvgTo3DState, action: SvgTo3DAction): SvgTo3DState {
  switch (action.type) {
    case 'SET_SETTINGS':
      // Only update if values actually changed
      const newSettings = { ...state.settings, ...action.payload }
      const settingsChanged = Object.keys(action.payload).some(key => 
        state.settings[key as keyof ExtrudeSettings] !== newSettings[key as keyof ExtrudeSettings]
      )
      
      if (!settingsChanged) {
        return state // No change, return same state
      }
      
      return {
        ...state,
        settings: newSettings
      }
    case 'SET_DEBOUNCED_SETTINGS':
      return {
        ...state,
        debouncedSettings: action.payload
      }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_HAS_SVG':
      return { ...state, hasSvg: action.payload }
    case 'SET_FILE_NAME':
      return { ...state, fileName: action.payload }
    case 'SET_SHOW_QUICK_START':
      return { ...state, showQuickStart: action.payload }
    case 'SET_APPLYING_CHANGES':
      return { ...state, isApplyingChanges: action.payload }
    default:
      return state
  }
}

interface SvgTo3DContextType {
  state: SvgTo3DState
  dispatch: React.Dispatch<SvgTo3DAction>
  setSettings: (settings: Partial<ExtrudeSettings>) => void
  setDebouncedSettings: (settings: ExtrudeSettings) => void
  setLoading: (loading: boolean) => void
  setHasSvg: (hasSvg: boolean) => void
  setFileName: (fileName: string) => void
  setShowQuickStart: (show: boolean) => void
  setApplyingChanges: (applying: boolean) => void
}

const SvgTo3DContext = createContext<SvgTo3DContextType | undefined>(undefined)

export function SvgTo3DProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(svgTo3DReducer, initialState)

  const setSettings = useCallback((settings: Partial<ExtrudeSettings>) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings })
  }, [])

  const setDebouncedSettings = useCallback((settings: ExtrudeSettings) => {
    dispatch({ type: 'SET_DEBOUNCED_SETTINGS', payload: settings })
  }, [])

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading })
  }, [])

  const setHasSvg = useCallback((hasSvg: boolean) => {
    dispatch({ type: 'SET_HAS_SVG', payload: hasSvg })
  }, [])

  const setFileName = useCallback((fileName: string) => {
    dispatch({ type: 'SET_FILE_NAME', payload: fileName })
  }, [])

  const setShowQuickStart = useCallback((show: boolean) => {
    dispatch({ type: 'SET_SHOW_QUICK_START', payload: show })
  }, [])

  const setApplyingChanges = useCallback((applying: boolean) => {
    dispatch({ type: 'SET_APPLYING_CHANGES', payload: applying })
  }, [])

  const value: SvgTo3DContextType = {
    state,
    dispatch,
    setSettings,
    setDebouncedSettings,
    setLoading,
    setHasSvg,
    setFileName,
    setShowQuickStart,
    setApplyingChanges
  }

  return (
    <SvgTo3DContext.Provider value={value}>
      {children}
    </SvgTo3DContext.Provider>
  )
}

export function useSvgTo3D() {
  const context = useContext(SvgTo3DContext)
  if (context === undefined) {
    throw new Error('useSvgTo3D must be used within a SvgTo3DProvider')
  }
  return context
}
