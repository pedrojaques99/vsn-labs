'use client'

import { useState, useCallback, useRef } from 'react'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map())

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9)
    
    // Create the toast object
    const newToast: Toast = { id, message, type }
    
    // Add toast to state
    setToasts(prev => [...prev, newToast])
    
    // Set up auto-removal timeout
    const timeout = setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id))
      timeoutsRef.current.delete(id)
    }, 3000) // 3 seconds

    // Store timeout reference
    timeoutsRef.current.set(id, timeout)
  }, [])

  const removeToast = useCallback((id: string) => {
    // Clear timeout if it exists
    const timeout = timeoutsRef.current.get(id)
    if (timeout) {
      clearTimeout(timeout)
      timeoutsRef.current.delete(id)
    }

    // Remove toast from state
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  return {
    toasts,
    showToast,
    removeToast
  }
}

export default useToast

