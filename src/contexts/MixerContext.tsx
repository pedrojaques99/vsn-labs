'use client'

import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

// Types
export interface MediaPlayer {
  id: string
  url: string
  title: string
  volume: number
  isPlaying: boolean
  isLooping: boolean
  videoId: string
  type: 'youtube' | 'audio'
  fileName?: string
  videoTitle?: string
  playbackRate?: number
  currentTime?: number
  duration?: number
  // Playlist properties
  isPlaylist?: boolean
  playlistId?: string
  playlistTitle?: string
  playlistVideos?: Array<{id: string, title: string}>
  currentPlaylistIndex?: number
}

export interface YouTubePlayer {
  setVolume(volume: number): void
  playVideo(): void
  pauseVideo(): void
  seekTo(seconds: number): void
  getPlayerState(): number
  getCurrentTime(): number

  destroy(): void
}

interface MixerContextType {
  // State
  players: MediaPlayer[]
  isGlobalPlaying: boolean
  globalVolume: number
  isYouTubeAPILoaded: boolean
  visibleSlotCount: number
  
  // Actions
  setPlayers: (players: MediaPlayer[] | ((prev: MediaPlayer[]) => MediaPlayer[])) => void
  setIsGlobalPlaying: (playing: boolean) => void
  setGlobalVolume: (volume: number) => void
  setVisibleSlotCount: (count: number) => void
  toggleGlobalPlay: () => void
  toggleLoop: (playerId: string) => void
  reloadPlayer: (playerId: string) => void
  
  // Auto-save removed
  
  // Refs
  playerRefs: React.MutableRefObject<{ [key: string]: YouTubePlayer }>
  audioRefs: React.MutableRefObject<{ [key: string]: HTMLAudioElement }>
  
  // Utils
  loadYouTubeAPI: () => void
  getActivePlayers: () => MediaPlayer[]
  hasActiveContent: () => boolean
}

const MixerContext = createContext<MixerContextType | undefined>(undefined)

export function MixerProvider({ children }: { children: React.ReactNode }) {
  const getDefaultSlots = (): MediaPlayer[] => [
    { id: 'slot-1', url: '', title: 'Slot 1', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' },
    { id: 'slot-2', url: '', title: 'Slot 2', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' },
    { id: 'slot-3', url: '', title: 'Slot 3', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' },
    { id: 'slot-4', url: '', title: 'Slot 4', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' }
  ]

  const [players, setPlayers] = useState<MediaPlayer[]>(getDefaultSlots)
  const [isGlobalPlaying, setIsGlobalPlaying] = useState(false)
  const [globalVolume, setGlobalVolume] = useState(100)
  const [isYouTubeAPILoaded, setIsYouTubeAPILoaded] = useState(false)
  const [visibleSlotCount, setVisibleSlotCount] = useState(2)
  
  const playerRefs = useRef<{ [key: string]: YouTubePlayer }>({})
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({})

  // Auto-save state removed

  // Auto-save hook
  // Auto-save functionality removed

  // Auto-save functions removed

  // Load YouTube IFrame API with improved error handling
  const loadYouTubeAPI = useCallback(() => {
    if (typeof window === 'undefined') return

    if (window.YT && window.YT.Player) {
      setIsYouTubeAPILoaded(true)
      return
    }

    // Check if script already exists
    if (document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      return
    }

    // Suppress postMessage warnings by overriding console.warn temporarily
    const originalWarn = console.warn
    console.warn = (...args) => {
      const message = args[0]
      if (typeof message === 'string' && (
        (message.includes('postMessage') && message.includes('target origin')) ||
        message.includes('recipient window') ||
        message.includes('DOMWindow')
      )) {
        // Suppress YouTube postMessage warnings
        return
      }
      originalWarn.apply(console, args)
    }

    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    tag.onload = () => {
      // Restore original console.warn after API loads
      setTimeout(() => {
        console.warn = originalWarn
        setIsYouTubeAPILoaded(true)
      }, 1000)
    }
    tag.onerror = () => {
      console.error('Failed to load YouTube IFrame API')
      console.warn = originalWarn
    }

    const firstScriptTag = document.getElementsByTagName('script')[0]
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
  }, [])

  // Get active players (non-empty slots)
  const getActivePlayers = useCallback(() => {
    return players.filter(player => player.url && player.url.trim() !== '')
  }, [players])

  // Check if there's any active content
  const hasActiveContentCheck = useCallback(() => {
    return getActivePlayers().length > 0
  }, [getActivePlayers])

  // Toggle global play/pause
  const toggleGlobalPlay = useCallback(() => {
    setIsGlobalPlaying(prev => !prev)
  }, [])

  // Toggle loop for specific player
  const toggleLoop = useCallback((playerId: string) => {
    setPlayers(prev => prev.map(player => 
      player.id === playerId 
        ? { ...player, isLooping: !player.isLooping }
        : player
    ))
  }, [])

  // Reload specific player
  const reloadPlayer = useCallback((playerId: string) => {
    // This will trigger a re-render of the specific player component
    setPlayers(prev => [...prev])
  }, [])

  // Apply global volume to all players - using refs to avoid depending on players state
  const applyGlobalVolume = useCallback((volume: number) => {
    // Use functional setState to get current players without depending on them
    setPlayers(currentPlayers => {
      currentPlayers.forEach(player => {
        // Skip players without URLs (empty slots)
        if (!player.url || player.url.trim() === '') {
          return
        }
        
        const finalVolume = (player.volume * volume) / 100
        
        // Apply to YouTube player
        if (player.type === 'youtube' && playerRefs.current[player.id]) {
          try {
            if (typeof playerRefs.current[player.id].setVolume === 'function') {
              playerRefs.current[player.id].setVolume(finalVolume)
            }
          } catch (error) {
            // Player not ready yet, ignore silently
          }
        }
        
        // Apply to audio element
        if (player.type === 'audio' && audioRefs.current[player.id]) {
          audioRefs.current[player.id].volume = finalVolume / 100
        }
      })
      
      // Return unchanged to avoid re-render
      return currentPlayers
    })
  }, [playerRefs, audioRefs, setPlayers])

  // Set global volume with immediate application
  const setGlobalVolumeValue = useCallback((volume: number) => {
    setGlobalVolume(volume)
    applyGlobalVolume(volume)
  }, [applyGlobalVolume])

  // Functions to control auto-save
  // Auto-save control functions removed

  // Load YouTube API on mount
  useEffect(() => {
    loadYouTubeAPI()
  }, [loadYouTubeAPI])

  // Apply volume changes when global volume changes
  useEffect(() => {
    applyGlobalVolume(globalVolume)
  }, [globalVolume, applyGlobalVolume])

  // Auto-save functionality removed

  const value: MixerContextType = {
    // State
    players,
    isGlobalPlaying,
    globalVolume,
    isYouTubeAPILoaded,
    visibleSlotCount,
    
    // Actions
    setPlayers,
    setIsGlobalPlaying,
    setGlobalVolume: setGlobalVolumeValue,
    setVisibleSlotCount,
    toggleGlobalPlay,
    toggleLoop,
    reloadPlayer,
    
    // Auto-save removed
    
    // Refs
    playerRefs,
    audioRefs,
    
    // Utils
    loadYouTubeAPI,
    getActivePlayers,
    hasActiveContent: hasActiveContentCheck
  }

  return (
    <MixerContext.Provider value={value}>
      {children}
    </MixerContext.Provider>
  )
}

export function useMixer() {
  const context = useContext(MixerContext)
  if (context === undefined) {
    throw new Error('useMixer must be used within a MixerProvider')
  }
  return context
}