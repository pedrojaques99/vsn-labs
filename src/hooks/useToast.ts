'use client'

import { useState, useCallback, useEffect } from 'react'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
  timeout?: NodeJS.Timeout
}

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9)
    const timeout = setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id))
    }, 3000) // 3 seconds

    setToasts(prev => [...prev, { id, message, type, timeout }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => {
      const toast = prev.find(t => t.id === id)
      if (toast?.timeout) {
        clearTimeout(toast.timeout)
      }
      return prev.filter(toast => toast.id !== id)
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

  return {
    toasts,
    showToast,
    removeToast
  }
}

export default useToast

