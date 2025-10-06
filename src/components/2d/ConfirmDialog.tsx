'use client'

import React from 'react'
import { X } from 'lucide-react'
import { TextButton } from '@/components/shared'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info'
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  if (!isOpen) return null

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          icon: '⚠️',
          confirmVariant: 'danger' as const,
          accentColor: 'text-red-400'
        }
      case 'warning':
        return {
          icon: '⚠️',
          confirmVariant: 'warning' as const,
          accentColor: 'text-yellow-400'
        }
      case 'info':
        return {
          icon: 'ℹ️',
          confirmVariant: 'primary' as const,
          accentColor: 'text-blue-400'
        }
      default:
        return {
          icon: '⚠️',
          confirmVariant: 'danger' as const,
          accentColor: 'text-red-400'
        }
    }
  }

  const styles = getVariantStyles()

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="glass-theme-static rounded-sm p-6 max-w-md w-full mx-4 text-center">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{styles.icon}</span>
            <h3 className="text-lg font-mono text-[var(--theme-text)]">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Message */}
        <p className="text-[var(--theme-text-secondary)] mb-6 leading-relaxed">
          {message}
        </p>

        {/* Actions */}
        <div className="flex gap-2">
          <TextButton
            onClick={onConfirm}
            variant={styles.confirmVariant}
            size="medium"
            fullWidth
          >
            {confirmText}
          </TextButton>
          <TextButton
            onClick={onCancel}
            variant="secondary"
            size="medium"
            fullWidth
          >
            {cancelText}
          </TextButton>
        </div>
      </div>
    </div>
  )
}
