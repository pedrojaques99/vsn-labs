'use client'

import React, { useState, useEffect } from 'react'
import { X, Play, Volume2 } from 'lucide-react'
import { TextButton } from '@/components/shared'
import Tooltip from './Tooltip'

interface AutoplayConsentBannerProps {
  onAccept: () => void
  onDismiss: () => void
}

export default function AutoplayConsentBanner({ onAccept, onDismiss }: AutoplayConsentBannerProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Check if user has already consented
    const hasConsented = localStorage.getItem('youtube-mixer-autoplay-consent')
    if (!hasConsented) {
      setIsVisible(true)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('youtube-mixer-autoplay-consent', 'true')
    setIsVisible(false)
    onAccept()
  }

  const handleDismiss = () => {
    localStorage.setItem('youtube-mixer-autoplay-consent', 'dismissed')
    setIsVisible(false)
    onDismiss()
  }

  if (!isVisible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-theme/95 backdrop-blur-sm border-b border-theme/20">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Left side - Icon and message */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex items-center gap-2 text-theme-secondary">
              <Play size={16} className="text-accent" />
              <Volume2 size={14} />
            </div>
            
            <div className="text-sm text-theme font-mono">
              <span className="text-accent">Auto-play</span> está ativado para melhor experiência. 
              <span className="text-theme-secondary ml-1">
                Vídeos e áudios iniciarão automaticamente quando carregados.
              </span>
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <TextButton
              onClick={handleAccept}
              variant="primary"
              size="small"
              className="text-xs"
            >
              ENTENDI
            </TextButton>
            
            <Tooltip content="Fechar">
              <button
                onClick={handleDismiss}
                className="text-theme-secondary hover:text-theme transition-colors p-1"
              >
                <X size={16} />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  )
}
