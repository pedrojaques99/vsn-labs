'use client'

import { X, Smartphone } from 'lucide-react'
import { TextButton } from '@/components/shared'
import Tooltip from './Tooltip'

interface MobileBlockDialogProps {
  isOpen: boolean
  onClose: () => void
}

export default function MobileBlockDialog({ isOpen, onClose }: MobileBlockDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-theme-static rounded-sm p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Smartphone size={24} className="text-[var(--theme-accent)]" />
            <h3 className="text-lg font-mono text-[var(--theme-text)]">Mobile Limitation</h3>
          </div>
          <Tooltip content="Close">
            <button
              onClick={onClose}
              className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            >
              <X size={18} />
            </button>
          </Tooltip>
        </div>
        
        {/* Content */}
        <div className="space-y-4">
          <div className="p-4 glass-theme rounded-sm border border-[var(--theme-glass-border)]">
            <p className="text-sm text-[var(--theme-text)] leading-relaxed">
              <strong className="text-[var(--theme-accent)]">YouTube Mixer is not available on mobile devices.</strong>
            </p>
          </div>

          <div className="text-sm text-[var(--theme-text-secondary)] space-y-2">
            <p>
              Due to <strong>mobile browser limitations</strong>, only one YouTube video can play at a time on mobile devices.
            </p>
            <p>
              This prevents the core functionality of the mixer from working properly.
            </p>
          </div>

          <div className="border-t border-[var(--theme-glass-border)] pt-4">
            <p className="text-xs text-[var(--theme-text-secondary)] mb-3">
              💡 <strong>Solution:</strong>
            </p>
            <ul className="text-xs text-[var(--theme-text-secondary)] space-y-2 ml-4">
              <li>• Use a <strong>desktop browser</strong> for the full experience</li>
              <li>• Access from a <strong>laptop or computer</strong></li>
              <li>• Supported browsers: Chrome, Firefox, Safari, Edge</li>
            </ul>
          </div>
        </div>
        
        {/* Button */}
        <div className="mt-6">
          <TextButton
            onClick={onClose}
            variant="primary"
            size="medium"
            fullWidth
          >
            I Understand
          </TextButton>
        </div>
      </div>
    </div>
  )
}

