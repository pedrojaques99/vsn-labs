'use client'

import { X } from 'lucide-react'

interface KeyboardHelpDialogProps {
  isOpen: boolean
  onClose: () => void
}

export default function KeyboardHelpDialog({ isOpen, onClose }: KeyboardHelpDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md glass-theme-static rounded-lg shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 glass-theme-static backdrop-blur-sm border-b border-[var(--theme-glass-border)] p-6 flex items-center justify-between">
          <h2 className="text-lg font-mono font-bold text-[var(--theme-text)]">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Play/Pause</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">Space</kbd>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Next Video (Playlist)</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">→</kbd>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Previous Video (Playlist)</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">←</kbd>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Full Screen</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">Ctrl+F</kbd>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Toggle Videos</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">Ctrl+H</kbd>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Clear All</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">Ctrl+L</kbd>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Save Mix</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">Ctrl+S</kbd>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--theme-text)]">Close Dialogs / Exit Full Screen</span>
            <kbd className="px-2 py-1 glass-theme border border-[var(--theme-glass-border)] rounded text-xs font-mono">Esc</kbd>
          </div>
        </div>
        
        {/* Footer */}
        <div className="border-t border-[var(--theme-glass-border)] p-4">
          <p className="text-xs text-[var(--theme-text-secondary)] text-center">
            Press <kbd className="px-1 py-0.5 glass-theme border border-[var(--theme-glass-border)] rounded text-[10px] font-mono">F1</kbd> to toggle this help
          </p>
        </div>
      </div>
    </div>
  )
}

