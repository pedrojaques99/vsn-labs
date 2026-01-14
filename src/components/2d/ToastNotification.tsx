'use client'

import { X } from 'lucide-react'
import Tooltip from './Tooltip'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
  timeout?: NodeJS.Timeout
}

interface ToastNotificationProps {
  toasts: Toast[]
  onRemoveToast: (id: string) => void
}

export default function ToastNotification({ toasts, onRemoveToast }: ToastNotificationProps) {
  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            max-w-sm p-4 rounded-lg shadow-lg backdrop-blur-sm border transform transition-all duration-300 ease-in-out cursor-pointer
            bg-[var(--theme-glass)] border-[var(--theme-glass-border)] text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)]
            ${toast.type === 'success' ? 'border-green-400/40 hover:border-green-400/60' : ''}
            ${toast.type === 'error' ? 'border-red-400/40 hover:border-red-400/60' : ''}
            ${toast.type === 'info' ? 'border-[var(--theme-accent)]/40 hover:border-[var(--theme-accent)]/60' : ''}
            animate-in slide-in-from-right-full fade-in
          `}
          onClick={() => onRemoveToast(toast.id)}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {toast.type === 'success' && (
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              )}
              {toast.type === 'error' && (
                <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></div>
              )}
              {toast.type === 'info' && (
                <div className="w-2 h-2 rounded-full bg-[var(--theme-accent)] animate-pulse"></div>
              )}
              <span className="text-sm font-mono leading-relaxed">{toast.message}</span>
            </div>
            <Tooltip content="Dismiss notification">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onRemoveToast(toast.id)
                }}
                className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors flex-shrink-0 p-1 rounded hover:bg-[var(--theme-glass-hover)]"
              >
                <X size={14} />
              </button>
            </Tooltip>
          </div>
        </div>
      ))}
    </div>
  )
}
