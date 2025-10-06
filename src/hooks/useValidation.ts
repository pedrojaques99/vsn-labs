'use client'

import { useCallback } from 'react'

// Custom hook for common validations
export const useValidation = () => {
  // Validate YouTube URL
  const isValidYouTubeUrl = useCallback((url: string): boolean => {
    const youtubePatterns = [
      /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/,
      /^https?:\/\/youtube\.com\/embed\/.+/,
      /^https?:\/\/youtube\.com\/v\/.+/,
      /^https?:\/\/youtube\.com\/watch\?.*v=.+/,
      /^https?:\/\/youtube\.com\/playlist\?list=.+/
    ]
    
    return youtubePatterns.some(pattern => pattern.test(url))
  }, [])

  // Extract YouTube video ID
  const getYouTubeVideoId = useCallback((url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    return (match && match[2].length === 11) ? match[2] : null
  }, [])

  // Check if URL is a playlist
  const isYouTubePlaylist = useCallback((url: string): boolean => {
    const playlistPatterns = [
      /youtube\.com\/playlist\?list=/,
      /youtube\.com\/watch\?.*list=/,
      /youtu\.be\/.*\?list=/,
      /youtube\.com\/embed\/videoseries\?list=/
    ]
    
    return playlistPatterns.some(pattern => pattern.test(url))
  }, [])

  // Extract playlist ID
  const getYouTubePlaylistId = useCallback((url: string): string | null => {
    const playlistMatch = url.match(/[?&]list=([^#&?]*)/)
    return playlistMatch ? playlistMatch[1] : null
  }, [])

  // Validate if API is ready
  const isApiReady = useCallback((apiLoaded: boolean, showToast?: (message: string, type?: 'success' | 'error' | 'info') => void): boolean => {
    if (!apiLoaded) {
      showToast?.('Loading YouTube API, please wait...', 'info')
      return false
    }
    return true
  }, [])

  return {
    isValidYouTubeUrl,
    getYouTubeVideoId,
    isYouTubePlaylist,
    getYouTubePlaylistId,
    isApiReady
  }
}

export default useValidation
