'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { X } from 'lucide-react'
import { useTheme, Theme } from '../../contexts/ThemeContext'
import ToastNotification from './ToastNotification'

interface ThemeControlsProps {
  isOpen: boolean
  onClose: () => void
}

export default function ThemeControls({ isOpen, onClose }: ThemeControlsProps) {
  const { currentTheme, themes, setTheme, setCustomColors, saveThemeToSupabase } = useTheme()
  const [customBackground, setCustomBackground] = useState(currentTheme.colors.background)
  const [customAccent, setCustomAccent] = useState(currentTheme.colors.accent)
  const [isSaving, setIsSaving] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  
  // Toast states
  const [toasts, setToasts] = useState<Array<{
    id: string
    message: string
    type: 'success' | 'error' | 'info'
    timeout?: NodeJS.Timeout
  }>>([])

  // Toast functions
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9)
    const timeout = setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id))
    }, 4000)
    
    setToasts(prev => [...prev, { id, message, type, timeout }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => {
      const toast = prev.find(t => t.id === id)
      if (toast?.timeout) {
        clearTimeout(toast.timeout)
      }
      return prev.filter(t => t.id !== id)
    })
  }, [])

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      toasts.forEach(toast => {
        if (toast.timeout) {
          clearTimeout(toast.timeout)
        }
      })
    }
  }, [toasts])

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  // Apply custom colors immediately when changed and save to user settings
  const handleBackgroundChange = async (color: string) => {
    setCustomBackground(color)
    setCustomColors(color, customAccent)
    // Auto-save theme changes to user settings with a small delay to ensure state is updated
    setTimeout(async () => {
      try {
        await saveThemeToSupabase()
      } catch (error) {
        console.error('Error auto-saving theme:', error)
      }
    }, 100)
  }

  const handleAccentChange = async (color: string) => {
    setCustomAccent(color)
    setCustomColors(customBackground, color)
    // Auto-save theme changes to user settings with a small delay to ensure state is updated
    setTimeout(async () => {
      try {
        await saveThemeToSupabase()
      } catch (error) {
        console.error('Error auto-saving theme:', error)
      }
    }, 100)
  }

  const handleSaveTheme = async () => {
    setIsSaving(true)
    try {
      console.log('🔧 [DEBUG] Manual theme save triggered')
      await saveThemeToSupabase()
      showToast('Theme saved successfully! 🎨', 'success')
    } catch (error) {
      console.error('Error saving theme:', error)
      showToast('Error saving theme. Please try again.', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  // Debug function to check auth status
  const handleDebugAuth = async () => {
    try {
      const { supabase } = await import('../../lib/supabase')
      
      if (!supabase) {
        showToast('Supabase not available', 'error')
        return
      }
      
      const { data: { user }, error } = await supabase.auth.getUser()
      
      console.log('🔧 [DEBUG] Auth status:', {
        hasUser: !!user,
        userId: user?.id,
        userEmail: user?.email,
        error: error
      })
      
      if (user) {
        showToast(`User: ${user.email} (${user.id})`, 'info')
      } else {
        showToast('No user authenticated', 'error')
      }
    } catch (error) {
      console.error('Debug auth error:', error)
      showToast('Debug auth failed', 'error')
    }
  }

  // Sync custom colors with current theme when theme changes
  useEffect(() => {
    setCustomBackground(currentTheme.colors.background)
    setCustomAccent(currentTheme.colors.accent)
  }, [currentTheme.id])

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-lg animate-in fade-in-0"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div 
        ref={modalRef} 
        className="relative w-full max-w-2xl glass-theme rounded-xl shadow-2xl border border-[var(--theme-glass-border)] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-2"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 pt-4 sm:pt-6 pb-3 border-b border-[var(--theme-glass-border)]">
          <div className="flex items-center gap-3">
            <h2 className="text-lg sm:text-xl font-mono font-bold text-theme">Theme Settings</h2>
            <div className="flex items-center gap-1.5 px-2 py-1 glass-theme rounded text-xs">
              <div
                className="w-2.5 h-2.5 rounded-full border border-theme"
                style={{ backgroundColor: currentTheme.colors.background }}
              />
              <div
                className="w-2.5 h-2.5 rounded-full border border-theme"
                style={{ backgroundColor: currentTheme.colors.accent }}
              />
              <span className="text-theme-secondary text-xs ml-1">{currentTheme.name}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-theme-secondary hover:text-theme transition-colors p-1.5 rounded hover:bg-[var(--theme-glass-hover)] cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Theme Presets Section */}
          <div>
            <h3 className="text-theme font-medium mb-3 text-sm font-mono">Presets</h3>
            <div className="grid grid-cols-5 gap-2">
              {themes.map((theme: Theme) => (
                <button
                  key={theme.id}
                  onClick={async () => {
                    setTheme(theme.id)
                    try {
                      await saveThemeToSupabase()
                      showToast(`Theme "${theme.name}" applied! 🎨`, 'success')
                    } catch (error) {
                      console.error('Error auto-saving theme:', error)
                    }
                  }}
                  className={`group relative p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                    currentTheme.id === theme.id
                      ? 'border-accent bg-accent/10 shadow-sm'
                      : 'border-[var(--theme-glass-border)] hover:border-accent/50 hover:bg-[var(--theme-glass-hover)]'
                  }`}
                  title={theme.name}
                >
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <div
                      className="w-3 h-3 rounded-full border border-theme shadow-sm"
                      style={{ backgroundColor: theme.colors.background }}
                    />
                    <div
                      className="w-3 h-3 rounded-full border border-theme shadow-sm"
                      style={{ backgroundColor: theme.colors.accent }}
                    />
                  </div>
                  <div className={`text-xs font-medium truncate text-center transition-colors ${
                    currentTheme.id === theme.id ? 'text-accent' : 'text-theme'
                  }`}>
                    {theme.name}
                  </div>
                  {currentTheme.id === theme.id && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-[var(--theme-glass-border)]" />

          {/* Custom Colors Section */}
          <div>
            <h3 className="text-theme font-medium mb-3 text-sm font-mono">Custom Colors</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Background Color */}
              <div>
                <label className="block text-xs text-theme-secondary mb-2 font-mono">
                  Background
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={customBackground}
                    onChange={(e) => handleBackgroundChange(e.target.value)}
                    className="w-10 h-10 rounded-lg border-2 border-[var(--theme-glass-border)] cursor-pointer hover:border-accent transition-colors flex-shrink-0"
                    title="Select background color"
                  />
                  <input
                    type="text"
                    value={customBackground}
                    onChange={(e) => handleBackgroundChange(e.target.value)}
                    className="flex-1 px-2 py-2 text-xs bg-[var(--theme-glass)] border border-[var(--theme-glass-border)] rounded-lg text-theme placeholder-theme-secondary focus:outline-none focus:border-accent transition-colors font-mono min-w-0"
                    placeholder="#000000"
                    pattern="^#[0-9A-Fa-f]{6}$"
                  />
                </div>
              </div>
              
              {/* Accent Color */}
              <div>
                <label className="block text-xs text-theme-secondary mb-2 font-mono">
                  Accent
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={customAccent}
                    onChange={(e) => handleAccentChange(e.target.value)}
                    className="w-10 h-10 rounded-lg border-2 border-[var(--theme-glass-border)] cursor-pointer hover:border-accent transition-colors flex-shrink-0"
                    title="Select accent color"
                  />
                  <input
                    type="text"
                    value={customAccent}
                    onChange={(e) => handleAccentChange(e.target.value)}
                    className="flex-1 px-2 py-2 text-xs bg-[var(--theme-glass)] border border-[var(--theme-glass-border)] rounded-lg text-theme placeholder-theme-secondary focus:outline-none focus:border-accent transition-colors font-mono min-w-0"
                    placeholder="#06b6d4"
                    pattern="^#[0-9A-Fa-f]{6}$"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Info Banner */}
          <div className="p-3 glass-theme rounded-lg border border-[var(--theme-glass-border)]">
            <div className="flex items-center gap-2 text-xs text-[var(--theme-text-secondary)]">
              <span>💾</span>
              <span>Themes are automatically saved to your account</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-6 py-3 border-t border-[var(--theme-glass-border)] bg-[var(--theme-glass)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveTheme}
              disabled={isSaving}
              className="px-3 py-1.5 text-xs glass-theme border border-[var(--theme-glass-border)] rounded-lg text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] hover:border-[var(--theme-accent)] transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-mono"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={handleDebugAuth}
              className="px-3 py-1.5 text-xs glass-theme border border-[var(--theme-glass-border)] rounded-lg text-[var(--theme-text-secondary)] hover:bg-[var(--theme-glass-hover)] hover:text-theme transition-all duration-200 cursor-pointer font-mono opacity-60 hover:opacity-100"
              title="Debug authentication status"
            >
              🔧
            </button>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs glass-theme border border-[var(--theme-glass-border)] rounded-lg text-theme hover:bg-[var(--theme-glass-hover)] hover:border-accent transition-all duration-200 cursor-pointer font-mono"
          >
            Close
          </button>
        </div>
      </div>
      
      {/* Toast Notifications */}
      <ToastNotification
        toasts={toasts}
        onRemoveToast={removeToast}
      />
    </div>
  )
}