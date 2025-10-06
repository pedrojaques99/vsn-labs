'use client'

import { X } from 'lucide-react'
import { TextButton } from '@/components/shared'

interface AuthDialogProps {
  isOpen: boolean
  onHandleLogin: () => void
  onClose: () => void
}

export default function AuthDialog({
  isOpen,
  onHandleLogin,
  onClose
}: AuthDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="glass-theme-static rounded-sm p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-mono text-[var(--theme-text)]">Login Required</h3>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
        
        <p className="text-[var(--theme-text-secondary)] mb-6">Login to save and like mixes</p>
        <div className="flex gap-2">
          <TextButton
            onClick={onHandleLogin}
            variant="primary"
            size="medium"
            fullWidth
          >
            Login
          </TextButton>
          <TextButton
            onClick={onClose}
            variant="secondary"
            size="medium"
          >
            Cancel
          </TextButton>
        </div>
      </div>
    </div>
  )
}
