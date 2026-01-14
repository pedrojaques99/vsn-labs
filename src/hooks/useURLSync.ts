'use client'

import { useState, useEffect, useCallback } from 'react'
import { mixService, type Mix } from '@/lib/supabase'
import { extractMixIdentifier } from '@/lib/utils'

interface UseURLSyncOptions {
  isYouTubeAPILoaded: boolean
  loadMix: (mix: Mix, options?: { incrementPlays?: boolean; autoplay?: boolean }) => Promise<void>
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void
}

// URL sync with mix loading functionality
export const useURLSync = (options?: UseURLSyncOptions) => {
  const [isLoadingFromURL, setIsLoadingFromURL] = useState(false)
  const [hasLoadedFromURL, setHasLoadedFromURL] = useState(false)

  // Load mix from URL parameter
  const loadMixFromURL = useCallback(async () => {
    if (!options || hasLoadedFromURL) return

    try {
      const urlParams = new URLSearchParams(window.location.search)
      const mixParam = urlParams.get('mix')
      const autoplay = urlParams.get('autoplay') === '1'

      if (!mixParam) return

      console.log('🔍 [URL_SYNC] Loading mix from URL:', mixParam)

      // Extract mix identifier (ID or slug)
      const identifier = extractMixIdentifier(window.location.href)
      if (!identifier.type) return

      setIsLoadingFromURL(true)

      // Fetch mix data
      let mixData
      if (identifier.type === 'id' && identifier.id) {
        mixData = await mixService.getMixById(identifier.id)
      } else if (identifier.type === 'slug' && identifier.slug) {
        mixData = await mixService.getMixBySlug(identifier.slug)
      }

      if (mixData && mixData.is_public) {
        console.log('✅ [URL_SYNC] Mix found:', mixData.name)
        
        // Wait for YouTube API to be ready
        if (!options.isYouTubeAPILoaded) {
          console.log('⏳ [URL_SYNC] Waiting for YouTube API...')
          return // Will retry when API is loaded
        }

        // Load the mix with autoplay option
        await options.loadMix(mixData, { incrementPlays: true, autoplay })
        setHasLoadedFromURL(true)
      } else {
        console.log('❌ [URL_SYNC] Mix not found or not public')
        options.showToast('Mix not found or not available', 'error')
      }
    } catch (error) {
      console.error('❌ [URL_SYNC] Error loading mix from URL:', error)
      options.showToast('Error loading mix from link', 'error')
    } finally {
      setIsLoadingFromURL(false)
    }
  }, [options?.isYouTubeAPILoaded, options?.loadMix, options?.showToast, hasLoadedFromURL])

  // Load mix when component mounts and YouTube API is ready
  useEffect(() => {
    if (options?.isYouTubeAPILoaded && !hasLoadedFromURL) {
      loadMixFromURL()
    }
  }, [options?.isYouTubeAPILoaded, hasLoadedFromURL]) // Removed loadMixFromURL from dependencies

  return {
    isLoadingFromURL,
    setIsLoadingFromURL,
    hasLoadedFromURL,
    setHasLoadedFromURL
  }
}

export default useURLSync