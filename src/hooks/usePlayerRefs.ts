'use client'

import { useRef, useCallback } from 'react'
import { YouTubePlayer } from '@/contexts/MixerContext'

export const usePlayerRefs = () => {
  const playerRefs = useRef<Record<string, YouTubePlayer>>({})
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({})

  const clearPlayerRefs = useCallback((slotId?: string) => {
    if (slotId) {
      // Special handling for slot 1 - clear background FIRST to avoid conflicts
      if (slotId === 'slot-1') {
        try {
          // Clear background player reference FIRST
          const backgroundPlayerRef = playerRefs.current['background-slot-1' as keyof typeof playerRefs.current] as YouTubePlayer | undefined
          if (backgroundPlayerRef) {
            try {
              // First try to pause the background player
              if (typeof backgroundPlayerRef.pauseVideo === 'function') {
                backgroundPlayerRef.pauseVideo()
              }
              // Destroy background player immediately
              if (typeof backgroundPlayerRef.destroy === 'function') {
                backgroundPlayerRef.destroy()
              }
            } catch (error) {
              console.log('Background player cleanup error:', error)
            }
            delete playerRefs.current['background-slot-1' as keyof typeof playerRefs.current]
          }
          
          // Clear background DOM element immediately
          const backgroundElement = document.getElementById('background-slot-1')
          if (backgroundElement) {
            backgroundElement.innerHTML = ''
          }
          
          // Add a small delay to ensure cleanup is complete before proceeding
          setTimeout(() => {
            console.log('Background player cleanup completed for slot-1')
          }, 50)
        } catch (error) {
          console.log('Error clearing slot 1 background:', error)
        }
      }
      
      // Clear specific slot AFTER background cleanup
      if (playerRefs.current[slotId]) {
        try {
          playerRefs.current[slotId].destroy()
        } catch (error) {
          console.log('Player already destroyed or not ready:', error)
        }
        delete playerRefs.current[slotId]
      }
      if (audioRefs.current[slotId]) {
        try {
          audioRefs.current[slotId].pause()
          audioRefs.current[slotId].currentTime = 0
        } catch (error) {
          console.log('Audio element error:', error)
        }
        delete audioRefs.current[slotId]
      }
    } else {
      // Clear all slots - Optimized batch operations
      const playerEntries = Object.entries(playerRefs.current)
      const audioEntries = Object.entries(audioRefs.current)
      
      // Batch destroy YouTube players
      if (playerEntries.length > 0) {
        playerEntries.forEach(([id, player]) => {
          try {
            if (player && typeof player.destroy === 'function') {
              player.destroy()
            }
          } catch (error) {
            console.warn(`Player ${id} destroy error:`, error)
          }
        })
      }
      
      // Batch pause and reset audio elements
      if (audioEntries.length > 0) {
        audioEntries.forEach(([id, audio]) => {
          try {
            if (audio && !audio.paused) {
              audio.pause()
              audio.currentTime = 0
            }
          } catch (error) {
            console.warn(`Audio ${id} error:`, error)
          }
        })
      }
      
      // Clear references in one operation
      playerRefs.current = {}
      audioRefs.current = {}
      
      // Clear background elements only if they exist
      const backgroundElement = document.getElementById('background-slot-1')
      if (backgroundElement && backgroundElement.innerHTML) {
        backgroundElement.innerHTML = ''
      }
      
      console.log(`🧹 [CLEAR_REFS] Cleared ${playerEntries.length} players and ${audioEntries.length} audio elements`)
    }
  }, [playerRefs, audioRefs])

  return {
    playerRefs,
    audioRefs,
    clearPlayerRefs
  }
}

export default usePlayerRefs

