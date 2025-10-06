'use client'

import { useState, useCallback } from 'react'
import { mixService, type Mix } from '@/lib/supabase'

interface CurrentMixState {
  name: string
  id: string
  creator: string
  isLiked: boolean
}

export const useMixState = () => {
  // Mix data states
  const [userMixes, setUserMixes] = useState<Mix[]>([])
  const [publicMixes, setPublicMixes] = useState<Mix[]>([])
  const [publicMixesTotalCount, setPublicMixesTotalCount] = useState(0)
  const [loadingMixes, setLoadingMixes] = useState(false)
  const [mixSortBy, setMixSortBy] = useState<'recent' | 'likes' | 'plays'>('recent')
  
  // Current mix state - consolidated
  const [currentMix, setCurrentMix] = useState<CurrentMixState>({
    name: '',
    id: '',
    creator: '',
    isLiked: false
  })

  // Load user mixes
  const loadUserMixes = useCallback(async (user: { id: string } | null) => {
    if (!user) {
      setUserMixes([])
      return
    }
    
    try {
      setLoadingMixes(true)
      const mixes = await mixService.getUserMixes()
      setUserMixes(mixes)
    } catch (error) {
      console.error('Error loading user mixes:', error)
    } finally {
      setLoadingMixes(false)
    }
  }, [])

  // Load public mixes
  const loadPublicMixes = useCallback(async (sortBy: 'recent' | 'likes' | 'plays' = 'recent', showToast?: (message: string, type?: 'success' | 'error' | 'info') => void) => {
    try {
      setLoadingMixes(true)
      setMixSortBy(sortBy) // Update the sort state
      const result = await mixService.getPublicMixes(50, sortBy)
      setPublicMixes(result.mixes)
      setPublicMixesTotalCount(result.totalCount)
    } catch (error) {
      console.error('Error loading public mixes:', error)
      showToast?.('Error loading public mixes', 'error')
    } finally {
      setLoadingMixes(false)
    }
  }, [])

  // Atomic setter for current mix
  const setCurrentMixFromData = useCallback((mix: Mix | null) => {
    if (!mix) {
      setCurrentMix({ name: '', id: '', creator: '', isLiked: false })
      return
    }
    setCurrentMix({
      name: mix.name,
      id: mix.id,
      creator: mix.profiles?.name || 'Unknown',
      isLiked: mix.is_liked || false
    })
  }, [])

  return {
    // State
    userMixes,
    setUserMixes,
    publicMixes,
    setPublicMixes,
    publicMixesTotalCount,
    setPublicMixesTotalCount,
    loadingMixes,
    setLoadingMixes,
    mixSortBy,
    setMixSortBy,
    
    // Current mix - atomic
    currentMix,
    setCurrentMixFromData,
    
    // Actions
    loadUserMixes,
    loadPublicMixes
  }
}

export default useMixState
