'use client'

import React, { useState, useCallback, useEffect, useRef } from 'react'
import { User, LogOut, Home, Coffee, UserCheck, Eye, X, ChevronUp, EyeOff, Trash2, Share2, ListX } from 'lucide-react'
import { mixService, authService, profileService, useAuth, type Mix } from '@/lib/supabase'

interface UserProfile {
  id: string
  name: string
  avatar_url: string | null
  bio: string | null
  twitter_url: string | null
  instagram_url: string | null
  youtube_url: string | null
  website_url: string | null
  created_at: string
  public_mixes_count: number
  total_likes_count: number
}
import { generateShareUrl, generateSlotsUrl } from '@/lib/utils'
import { useURLSync, useValidation, useToast, useMixState, useMixLoader, usePlayerRefs, usePlayerOperations } from '@/hooks'
import { fetchVideoTitle, fetchPlaylistInfo, getDefaultSlots, getGridLayout } from '@/utils/youtubeUtils'
import { useMixer, type MediaPlayer, type YouTubePlayer } from '@/contexts/MixerContext'
import { useTheme } from '@/contexts/ThemeContext'
import { TextButton } from '@/components/shared'
import ThemeToggle from './ThemeToggle'
import Link from 'next/link'

// Import new components
import MasterControlsBar from './MasterControlsBar'
import MixerSlot from './MixerSlot'
import AddSlotButton from './AddSlotButton'
import PresetPanel from './PresetPanel'
import PublicMixesPanel from './PublicMixesPanel'
import SaveMixDialog from './SaveMixDialog'
import AuthDialog from './AuthDialog'
import SlotPresetDialog from './SlotPresetDialog'
import ToastNotification from './ToastNotification'
import ChangelogDialog from './ChangelogDialog'
import SlotSkeleton from './SlotSkeleton'
import AutoplayConsentBanner from './AutoplayConsentBanner'
import ConfirmDialog from './ConfirmDialog'
import MixStructuredData from '../StructuredData'
import AnimatedTitle from './AnimatedTitle'
import MobileBlockDialog from './MobileBlockDialog'
import KeyboardHelpDialog from './KeyboardHelpDialog'
import UserProfileDialog from './UserProfileDialog'
import EditProfileDialog from './EditProfileDialog'
import Tooltip from './Tooltip'

// YouTube API types
interface YouTubePlayerEvent {
  target: {
    setVolume: (volume: number) => void
    playVideo: () => void
    pauseVideo: () => void
    seekTo: (seconds: number) => void
    getPlayerState: () => number
    destroy: () => void
  }
}

interface YouTubeStateChangeEvent {
  data: number
  target: {
    seekTo: (seconds: number) => void
    playVideo: () => void
  }
}


// Utility functions moved to src/utils/youtubeUtils.ts

export default function YouTubeMixer() {
  // Use global mixer context
  const {
    players,
    setPlayers,
    isYouTubeAPILoaded,
    globalVolume,
    setGlobalVolume,
    isGlobalPlaying,
    setIsGlobalPlaying,
    toggleGlobalPlay,
    toggleLoop,
    reloadPlayer,
    playerRefs,
    audioRefs,
    visibleSlotCount,
    setVisibleSlotCount,
  } = useMixer()

  // Use theme context
  const { } = useTheme()

  // Use validation hook
  const { isValidYouTubeUrl, getYouTubeVideoId, isYouTubePlaylist, getYouTubePlaylistId, isApiReady } = useValidation()

  // Use new focused hooks
  const { toasts, showToast, removeToast } = useToast()
  const {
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
    currentMix,
    setCurrentMixFromData,
    loadUserMixes,
    loadPublicMixes
  } = useMixState()
  // Use clearPlayerRefs from hook, but use playerRefs and audioRefs from MixerContext
  const { clearPlayerRefs } = usePlayerRefs()
  
  // Ref for stopAllCurrentPlayers to avoid circular dependency
  const stopAllCurrentPlayersRef = useRef<(() => void) | null>(null)

  // Utility functions moved to src/utils/youtubeUtils.ts

  // Local state
  const [recentUrls, setRecentUrls] = useState<{url: string, title: string}[]>([])
  const [showSuggestions, setShowSuggestions] = useState<{ [key: string]: boolean }>({})
  const [hideAllVideos, setHideAllVideos] = useState(false)
  const [favoritosCollapsed, setFavoritosCollapsed] = useState(false)
  const [exploreCollapsed, setExploreCollapsed] = useState(true)
  const [allPanelsCollapsed, setAllPanelsCollapsed] = useState(false)
  const [gridLayout, setGridLayout] = useState<1 | 2 | 4>(4)
  const [isMobile, setIsMobile] = useState(false)
  const [showMobileWarning, setShowMobileWarning] = useState(false)
  const [hasUserInteracted, setHasUserInteracted] = useState(false)
  const [showAutoplayBlocked, setShowAutoplayBlocked] = useState(false)
  
  // Dialog states
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const [showSlotPresetDialog, setShowSlotPresetDialog] = useState<{ slotId: string; player: MediaPlayer } | null>(null)
  const [showChangelogDialog, setShowChangelogDialog] = useState(false)
  const [showMobileBlockDialog, setShowMobileBlockDialog] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState<{ 
    title: string; 
    message: string; 
    onConfirm: () => void; 
    variant?: 'danger' | 'warning' | 'info' 
  } | null>(null)
  
  // User profile dialog states
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [selectedUserName, setSelectedUserName] = useState<string | null>(null)
  const [profileCache, setProfileCache] = useState<Map<string, { profile: UserProfile | null; mixes: Mix[]; timestamp: number }>>(new Map())
  const [isLoadingProfile, setIsLoadingProfile] = useState(false)
  
  // Edit profile dialog states
  const [showEditProfileDialog, setShowEditProfileDialog] = useState(false)
  const [currentProfile, setCurrentProfile] = useState<{
    name: string | null
    avatar_url: string | null
    bio: string | null
    twitter_url: string | null
    instagram_url: string | null
    youtube_url: string | null
    website_url: string | null
  } | null>(null)
  const [isLoadingProfileEdit, setIsLoadingProfileEdit] = useState(false)
  
  // Current user profile state for header display
  const [currentUserProfile, setCurrentUserProfile] = useState<{
    name: string | null
    avatar_url: string | null
  } | null>(null)
  const [avatarLoadError, setAvatarLoadError] = useState(false)
  
  // Form states
  const [newMixName, setNewMixName] = useState('')
  const [newMixDescription, setNewMixDescription] = useState('')
  const [newMixEmoji, setNewMixEmoji] = useState('💿')
  const [isPublicMix, setIsPublicMix] = useState(true)
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [slotPresetName, setSlotPresetName] = useState('')

  
  // Data states moved to useMixState hook
  const [isInitializing, setIsInitializing] = useState(true)
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false)
  const [showAutoplayConsent, setShowAutoplayConsent] = useState(false)
  
  // Background and panel states
  const [hideAllPanels, setHideAllPanels] = useState(false)
  const [hideSlotsContent, setHideSlotsContent] = useState(false)
  const [backgroundVideoEnabled, setBackgroundVideoEnabled] = useState(true)
  const [isControlsVisible, setIsControlsVisible] = useState(true)
  const [isFullScreen, setIsFullScreen] = useState(false)
  
  // Animation states for slot removal
  const [removingSlotId, setRemovingSlotId] = useState<string | null>(null)
  const [slotsToHide, setSlotsToHide] = useState<string[]>([])
  const [showAddButton, setShowAddButton] = useState(false)
  
  // Control add button visibility based on slot count with smooth transition
  useEffect(() => {
    if (visibleSlotCount < 4) {
      // Show add button immediately when slot count drops below 4
      setShowAddButton(true)
    } else {
      // Hide add button when at max slots
      setShowAddButton(false)
    }
  }, [visibleSlotCount])
  
  // Auth hook
  const { user, loading: authLoading, signOut } = useAuth()

  // Use player operations hook (after state declarations)
  const {
    createYouTubePlayer,
    createPlaylistPlayer,
    updateSlot,
    clearSlot,
    seekTo,
    syncBackgroundPlayer,
    waitForDOMElements
  } = usePlayerOperations({
    players,
    setPlayers,
    playerRefs,
    audioRefs,
    isYouTubeAPILoaded,
    setIsGlobalPlaying,
    backgroundVideoEnabled,
    showToast,
    clearPlayerRefs,
    getYouTubeVideoId,
    getYouTubePlaylistId,
    isYouTubePlaylist,
    isValidYouTubeUrl,
    isApiReady: (apiLoaded: boolean, showToast?: (message: string, type?: 'success' | 'error' | 'info') => void) => isApiReady(isYouTubeAPILoaded, showToast)
  })

  // Use unified mix loader
  const { loadMix } = useMixLoader({
    isYouTubeAPILoaded,
    currentMixId: currentMix.id,
    getDefaultSlots,
    setPlayers,
    setGlobalVolume,
    setIsGlobalPlaying,
    setCurrentMixFromData,
    setVisibleSlotCount,
    stopAllCurrentPlayers: () => stopAllCurrentPlayersRef.current?.(),
    createYouTubePlayer,
    createPlaylistPlayer,
    getYouTubeVideoId,
    audioRefs,
    showToast
  })
  
  // Use URL sync hook with unified loadMix
  const { isLoadingFromURL } = useURLSync({
    isYouTubeAPILoaded,
    loadMix: (mix, options) => loadMix(mix, { incrementPlays: true, ...options }),
    showToast
  })

  // Auto-expand visible slots when active players exceed current visible count
  useEffect(() => {
    const activePlayersCount = players.filter(p => p.url || p.fileName).length
    const desiredVisible = Math.min(4, Math.max(2, activePlayersCount))
    if (desiredVisible > visibleSlotCount) {
      setVisibleSlotCount(desiredVisible)
    }
  }, [players, visibleSlotCount, setVisibleSlotCount])

  // Update current time for all playing videos with background sync
  useEffect(() => {
    const interval = setInterval(() => {
      players.forEach(player => {
        if (player.isPlaying && playerRefs.current[player.id]) {
          if (player.type === 'youtube') {
            const youtubePlayer = playerRefs.current[player.id] as unknown as { getCurrentTime: () => number; getDuration: () => number }
            const currentTime = youtubePlayer.getCurrentTime()
            
            // Update current time
          setPlayers(prev => 
            prev.map(p => 
              p.id === player.id ? { ...p, currentTime } : p
            )
          )
          
            // Fallback: Get duration if not set yet
            if (!player.duration) {
              const duration = youtubePlayer.getDuration()
              if (duration && duration > 0) {
                setPlayers(prev => 
                  prev.map(p => 
                    p.id === player.id ? { ...p, duration } : p
                  )
                )
              }
            }
          }
          // Audio files are handled by timeupdate event listener, no need to update here
        }
      })
    }, 1) // Update every 500ms for responsive timecode

    return () => clearInterval(interval)
  }, [players, setPlayers, syncBackgroundPlayer])

  // Show autoplay blocked message
  const showAutoplayBlockedMessage = useCallback(() => {
    if (!hasUserInteracted) {
      setShowAutoplayBlocked(true)
      setTimeout(() => setShowAutoplayBlocked(false), 5000) // Hide after 5 seconds
    }
  }, [hasUserInteracted])

  // Utility function for auth checks
  const requireAuth = useCallback(() => {
    if (!user) {
      setShowAuthDialog(true)
      return false
    }
    return true
  }, [user])

  // syncBackgroundPlayer moved to usePlayerOperations hook

  // Toast and mix loading functions moved to hooks

  // Stop all current players and pause any playing content - Optimized version
  const stopAllCurrentPlayers = useCallback(() => {
    console.log('🛑 [STOP_ALL_PLAYERS] Stopping all current players')
    
    const playingPlayers = players.filter(player => player.isPlaying)
    if (playingPlayers.length === 0) {
      console.log('🛑 [STOP_ALL_PLAYERS] No players currently playing, skipping pause operations')
      clearPlayerRefs()
      setIsGlobalPlaying(false)
      return
    }
    
    playingPlayers.forEach(player => {
      if (player.type === 'youtube' && playerRefs.current[player.id]) {
        try {
          playerRefs.current[player.id].pauseVideo()
        } catch (error) {
          console.warn(`Error pausing YouTube player ${player.id}:`, error)
        }
      } else if (player.type === 'audio' && audioRefs.current[player.id]) {
        try {
          const audioElement = audioRefs.current[player.id]
          if (audioElement && !audioElement.paused) audioElement.pause()
        } catch (error) {
          console.warn(`Error pausing audio player ${player.id}:`, error)
        }
      }
    })
    
    clearPlayerRefs()
    setIsGlobalPlaying(false)
    console.log(`🛑 [STOP_ALL_PLAYERS] Stopped ${playingPlayers.length} playing players`)
  }, [players, clearPlayerRefs, setIsGlobalPlaying])
  
  // Set ref for useMixLoader
  useEffect(() => {
    stopAllCurrentPlayersRef.current = stopAllCurrentPlayers
  }, [stopAllCurrentPlayers])

  // Get current mix config
  const getCurrentMixConfig = useCallback(() => {
    const activePlayers = players.filter(p => p.url || p.fileName)
    return {
      players: activePlayers.map(p => ({
        id: p.id,
        url: p.url,
        volume: p.volume,
        isLooping: p.isLooping,
        playbackRate: p.playbackRate || 1,
        type: p.type,
        fileName: p.fileName,
        videoId: p.videoId,
        videoTitle: p.videoTitle,
        // Playlist properties
        isPlaylist: p.isPlaylist,
        playlistId: p.playlistId,
        playlistTitle: p.playlistTitle,
        playlistVideos: p.playlistVideos,
        currentPlaylistIndex: p.currentPlaylistIndex
      })),
      globalVolume
    }
  }, [players, globalVolume])

  // Save mix
  const handleSaveMix = useCallback(async () => {
    if (!requireAuth()) return

    if (!newMixName.trim()) {
      showToast('Please enter a name for the mix', 'error')
      return
    }

    const config = getCurrentMixConfig()
    if (config.players.length === 0) {
      showToast('Add at least one video or audio before saving', 'error')
      return
    }

    // Check if there are any MP3 files loaded
    const hasMp3Files = config.players.some(player => player.type === 'audio' && player.fileName)
    if (hasMp3Files) {
      showToast('Cannot save mix with MP3 files. Only YouTube URLs will be saved. Please remove MP3 files before saving.', 'error')
      return
    }

    try {
      setLoadingMixes(true)
      await mixService.saveMix(
        newMixName.trim(), 
        config, 
        isPublicMix,
        newMixDescription.trim() || undefined,
        undefined, // icon
        isAnonymous,
        newMixEmoji && newMixEmoji.trim() ? newMixEmoji.trim() : '💿'
      )
      
      setNewMixName('')
      setNewMixDescription('')
      setNewMixEmoji('💿')
      setIsAnonymous(false)
      setShowSaveDialog(false)
      await loadUserMixes(user)
      showToast('Mix saved successfully! 🎵', 'success')
    } catch (error) {
      console.error('Error saving mix:', error)
      showToast('Error saving mix. Please try again.', 'error')
    } finally {
      setLoadingMixes(false)
    }
  }, [requireAuth, newMixName, newMixDescription, newMixEmoji, isPublicMix, isAnonymous, getCurrentMixConfig, loadUserMixes, showToast])

  // Save slot preset
  const handleSaveSlotPreset = useCallback(async () => {
    if (!requireAuth()) return

    if (!slotPresetName.trim()) {
      showToast('Please enter a name for the preset', 'error')
      return
    }

    if (!showSlotPresetDialog) return

    const { player } = showSlotPresetDialog

    if (!player.url && !player.fileName) {
      showToast('This slot is empty', 'error')
      return
    }

    // Check if this slot has an MP3 file
    if (player.type === 'audio' && player.fileName) {
      showToast('Cannot save MP3 files as presets. Only YouTube URLs can be saved.', 'error')
      return
    }

    try {
      setLoadingMixes(true)
      
      const slotConfig = {
        players: [{
          id: player.id,
          url: player.url,
          volume: player.volume,
          isLooping: player.isLooping,
          type: player.type,
          fileName: player.fileName,
          videoId: player.videoId
        }],
        globalVolume: 100,
        isSlotPreset: true,
        presetCategory: 'user-presets' as const
      }

      await mixService.saveMix(
        slotPresetName.trim(),
        slotConfig,
        false,
        `Preset saved from ${player.videoTitle || player.fileName || player.url}`,
        'Heart' // Default icon for new presets
      )

      setSlotPresetName('')
      setShowSlotPresetDialog(null)
      await loadUserMixes(user)
      showToast(`Slot preset "${slotPresetName.trim()}" saved! 🎵`, 'success')
    } catch (error) {
      console.error('Error saving slot preset:', error)
      showToast('Error saving slot preset. Try again.', 'error')
    } finally {
      setLoadingMixes(false)
    }
  }, [requireAuth, slotPresetName, showSlotPresetDialog, loadUserMixes, showToast])

  // createYouTubePlayer moved to usePlayerOperations hook

  // createPlaylistPlayer moved to usePlayerOperations hook

  // Load user's saved mix (wrapper for unified loader)
  const loadUserMix = useCallback(async (mix: Mix) => {
    // Block on mobile devices
    if (isMobile) {
      setShowMobileBlockDialog(true)
      return
    }
    await loadMix(mix, { incrementPlays: false, autoplay: true })
  }, [loadMix, isMobile])
  
  // Load random mix (replaces all slots)
  const loadRandomMix = useCallback(async () => {
    // Block on mobile devices
    if (isMobile) {
      setShowMobileBlockDialog(true)
      return
    }
    
    try {
      // Ensure YouTube API is loaded before proceeding
      if (!isYouTubeAPILoaded) {
        showToast('Loading YouTube API, please wait...', 'info')
        return
      }

      // Clear everything as if clicking "Clear all slots" (destroys players and resets state)
      console.log('🎲 [RANDOM_MIX] Clearing all slots first')
      clearPlayerRefs()
      setPlayers(getDefaultSlots())
      setIsGlobalPlaying(false)
      setCurrentMixFromData(null)
      
      // Set to 4 slots for random mix
      setVisibleSlotCount(4)
      console.log('🎲 [RANDOM_MIX] Set visible slots to 4')

      // Wait a bit for state to update, then get fresh empty slots
      await new Promise(resolve => setTimeout(resolve, 100))
      const emptyPlayers = getDefaultSlots()
      
      // Combine all available presets
      const weatherPresets = [
        { name: 'Rain', url: 'https://www.youtube.com/watch?v=M-Q2Extc6z8' },
        { name: 'Snow', url: 'https://www.youtube.com/watch?v=WoFKSR6ed2Q&t' },
        { name: 'Birds', url: 'https://www.youtube.com/watch?v=EwgVwlcWn4Y' },
        { name: 'Storm', url: 'https://www.youtube.com/watch?v=FfVaHQXI-TQ&t' },
        { name: 'Vinyl', url: 'https://www.youtube.com/watch?v=DUhdSWsapuA' },
        { name: 'Fire', url: 'https://www.youtube.com/watch?v=mSX3OyW9Rao' },
        { name: 'Makita', url: 'https://www.youtube.com/watch?v=BFl_AvhXsOE&ab' },
        { name: 'Cricket', url: 'https://www.youtube.com/watch?v=3u2FkPfIwBc' },
        { name: 'Radio', url: 'https://www.youtube.com/watch?v=gm7z_27oraI&t' },
        { name: 'Wind', url: 'https://www.youtube.com/watch?v=7uKvdJ8A9lw' }
      ]

      const environmentPresets = [
        { name: 'Oregon', url: 'https://www.youtube.com/watch?v=nZ3wV6Z68Vk' },
        { name: 'Deep', url: 'https://www.youtube.com/watch?v=rmOzpR0AchA&t' },
        { name: 'Swamp', url: 'https://www.youtube.com/watch?v=2pv3g5SVcfc&t' },
        { name: 'Brazil', url: 'https://www.youtube.com/watch?v=9ScVvOI32yE' },
        { name: 'Afternoon', url: 'https://www.youtube.com/watch?v=jtjB_Ucn8_k' },
        { name: 'Desert', url: 'https://www.youtube.com/watch?v=v4M6kLRGGCo' },
        { name: 'Morning', url: 'https://www.youtube.com/watch?v=zGs8ykoH_2Q&' },
        { name: 'Relaxing', url: 'https://www.youtube.com/watch?v=u9a1EQS_9Wo&list=PLVovUzLdR8iNvRVPUEZ5jd0ibKdKlSZab' },
        { name: 'Mount Shrine', url: 'https://www.youtube.com/watch?v=nVRbAL03GIs&t=5973s' },
        { name: 'Cosmic City', url: 'https://youtu.be/7rgG3sboipg' },
        { name: 'Nuketown', url: 'https://youtu.be/JTVtlfKr8qU' }
      ]

      const allPresets = [
        ...weatherPresets,
        ...environmentPresets,
        ...(userMixes?.filter(mix => mix.config.isSlotPreset).map(mix => ({
          name: mix.name,
          url: mix.config.players[0]?.url || ''
        })) || [])
      ]

      if (allPresets.length === 0) {
        showToast('No presets available', 'error')
        return
      }

      // Select exactly 4 random presets
      const selectedPresets = []
      
      for (let i = 0; i < 4; i++) {
        const randomIndex = Math.floor(Math.random() * allPresets.length)
        selectedPresets.push(allPresets[randomIndex])
      }

      // Load selected presets into slots
      console.log('🎲 [RANDOM_MIX] Selected presets:', selectedPresets.map(p => p.name))
      selectedPresets.forEach((preset, index) => {
        if (index < emptyPlayers.length) {
          console.log(`🎲 [RANDOM_MIX] Loading preset ${index + 1}: ${preset.name}`)
          emptyPlayers[index] = {
            ...emptyPlayers[index],
            url: preset.url,
            title: preset.name,
            videoId: getYouTubeVideoId(preset.url) || '',
            type: 'youtube' as const,
            volume: 50,
            isPlaying: false,
            isLooping: false
          }
        }
      })

      // Set new empty baseline before creating players
      console.log('🎲 [RANDOM_MIX] Setting players with loaded presets')
      setPlayers(emptyPlayers)

      // Create YouTube players for loaded content
      setTimeout(() => {
        console.log('🎲 [RANDOM_MIX] Creating YouTube players')
        emptyPlayers.forEach((player, index) => {
          if (player.url && player.type === 'youtube') {
            console.log(`🎲 [RANDOM_MIX] Creating player ${index + 1}: ${player.title}`)
            // Stagger player creation to avoid conflicts - increased delay
            setTimeout(() => {
              createYouTubePlayer(player)
            }, index * 200) // Increased from 100ms to 200ms
          }
        })
        
        // Activate global play state with longer delay for first load
        setTimeout(() => {
          console.log('🎲 [RANDOM_MIX] Activating global play state')
          setIsGlobalPlaying(true)
        }, 1200) // Increased from 800ms to 1200ms
      }, 500) // Increased from 300ms to 500ms

      showToast(`Random mix loaded! 🎲 (4 presets)`, 'success')
    } catch (error) {
      console.error('Error loading random mix:', error)
      showToast('Error loading random mix', 'error')
    // Re-enable auto-save even if there's an error
    }
}, [clearPlayerRefs, getDefaultSlots, setPlayers, setCurrentMixFromData, setVisibleSlotCount, userMixes, showToast, getYouTubeVideoId, createYouTubePlayer, setIsGlobalPlaying, isYouTubeAPILoaded])
  
  // Load public/explore mix (wrapper for unified loader with play count)
  const loadExploreMix = useCallback(async (mix: Mix) => {
    // Block on mobile devices
    if (isMobile) {
      setShowMobileBlockDialog(true)
      return
    }
    await loadMix(mix, { incrementPlays: true, autoplay: true })
  }, [loadMix, isMobile])

  // Save recent URL with title
  const saveRecentUrl = useCallback(async (url: string) => {
    if (!url || !isValidYouTubeUrl(url)) return
    
    let title = ''
    
    if (isYouTubePlaylist(url)) {
      const playlistId = getYouTubePlaylistId(url)
      if (playlistId) {
        const playlistInfo = await fetchPlaylistInfo(playlistId)
        title = `🎵 ${playlistInfo.title}`
      }
    } else {
      const videoId = getYouTubeVideoId(url)
      if (videoId) {
        title = await fetchVideoTitle(videoId)
      }
    }
    
    if (title) {
      setRecentUrls(prev => {
        const filtered = prev.filter(u => u.url !== url)
        const updated = [{url, title}, ...filtered].slice(0, 5)
        localStorage.setItem('youtube-mixer-recent-urls', JSON.stringify(updated))
        return updated
      })
    }
  }, [])

  // updateSlot moved to usePlayerOperations hook

  // Load preset to available slot (simplified)
  const loadPresetToAvailableSlot = useCallback((url: string, shouldLoop: boolean = false) => {
    // Check if URL is already being used
    const videoId = getYouTubeVideoId(url)
    const existingPlayer = players.find(p => 
      p.url === url || (videoId && p.videoId === videoId)
    )
    if (existingPlayer) {
      showToast('This URL is already playing in another slot', 'error')
      return
    }

    const emptySlot = players.find(p => !p.url && !p.fileName)
    if (!emptySlot) {
      showToast('The slots are full.', 'error')
      return
    }

    updateSlot(emptySlot.id, url, shouldLoop)
  }, [players, updateSlot])

  // Toggle preset: if already playing, remove it; otherwise load into an available slot
  const togglePreset = useCallback((url: string) => {
    const videoId = getYouTubeVideoId(url)
    const existingPlayer = players.find(p => 
      p.url === url || (videoId && p.videoId === videoId)
    )
    if (existingPlayer) {
      clearSlot(existingPlayer.id)
      showToast('Preset removed from slot', 'info')
      return
    }
    loadPresetToAvailableSlot(url)
  }, [players, getYouTubeVideoId, clearSlot, loadPresetToAvailableSlot, showToast])

  // Playlist shuffle state
  const [playlistShuffle, setPlaylistShuffle] = useState<{ [key: string]: boolean }>({})

  // Toggle shuffle for specific playlist
  const togglePlaylistShuffle = useCallback((playerId: string) => {
    setPlaylistShuffle(prev => ({
      ...prev,
      [playerId]: !prev[playerId]
    }))
  }, [])

  // Toggle all panels collapse
  const toggleAllPanelsCollapse = useCallback(() => {
    setAllPanelsCollapsed(prev => {
      const newState = !prev
      // When collapsing, also collapse individual panels
      if (newState) {
        setFavoritosCollapsed(true)
        setExploreCollapsed(true)
      }
      return newState
    })
  }, [])


  // Playlist navigation functions
  const handlePlaylistNext = useCallback((playerId: string) => {
    const player = players.find(p => p.id === playerId)
    if (!player || !player.isPlaylist) return

    const youtubePlayer = playerRefs.current[playerId] as {
      playVideoAt?: (index: number) => void
      getPlaylistIndex?: () => number
      getPlaylist?: () => string[]
    }
    if (youtubePlayer && typeof youtubePlayer.playVideoAt === 'function') {
      try {
        const currentIndex = youtubePlayer.getPlaylistIndex ? youtubePlayer.getPlaylistIndex() : 0
        const playlist = youtubePlayer.getPlaylist ? youtubePlayer.getPlaylist() : []
        const isShuffled = playlistShuffle[playerId] || false
        
        let nextIndex: number
        if (isShuffled) {
          // Random selection for shuffle mode
          nextIndex = Math.floor(Math.random() * playlist.length)
          // Avoid playing the same video if possible
          if (playlist.length > 1 && nextIndex === currentIndex) {
            nextIndex = (nextIndex + 1) % playlist.length
          }
        } else {
          // Sequential navigation
          nextIndex = Math.min(currentIndex + 1, playlist.length - 1)
        }
        
        if (nextIndex !== currentIndex) {
          youtubePlayer.playVideoAt(nextIndex)
          const shuffleText = isShuffled ? '🔀 Shuffled' : '⏭️ Next'
          showToast(`${shuffleText} video in playlist`, 'info')
        } else {
          const shuffleText = isShuffled ? '🔀 Shuffled' : '⏭️ Already at last'
          showToast(`${shuffleText} video`, 'info')
        }
      } catch (error) {
        showToast('Playlist navigation error', 'error')
      }
    } else {
      showToast('Playlist navigation not available', 'error')
    }
  }, [players, showToast, playlistShuffle])

  const handlePlaylistPrevious = useCallback((playerId: string) => {
    const player = players.find(p => p.id === playerId)
    if (!player || !player.isPlaylist) return

    const youtubePlayer = playerRefs.current[playerId] as {
      playVideoAt?: (index: number) => void
      getPlaylistIndex?: () => number
      getPlaylist?: () => string[]
    }
    if (youtubePlayer && typeof youtubePlayer.playVideoAt === 'function') {
      try {
        const currentIndex = youtubePlayer.getPlaylistIndex ? youtubePlayer.getPlaylistIndex() : 0
        const playlist = youtubePlayer.getPlaylist ? youtubePlayer.getPlaylist() : []
        const isShuffled = playlistShuffle[playerId] || false
        
        let previousIndex: number
        if (isShuffled) {
          // Random selection for shuffle mode
          previousIndex = Math.floor(Math.random() * playlist.length)
          // Avoid playing the same video if possible
          if (playlist.length > 1 && previousIndex === currentIndex) {
            previousIndex = (previousIndex - 1 + playlist.length) % playlist.length
          }
        } else {
          // Sequential navigation
          previousIndex = Math.max(currentIndex - 1, 0)
        }
        
        if (previousIndex !== currentIndex) {
          youtubePlayer.playVideoAt(previousIndex)
          const shuffleText = isShuffled ? '🔀 Shuffled' : '⏮️ Previous'
          showToast(`${shuffleText} video in playlist`, 'info')
        } else {
          const shuffleText = isShuffled ? '🔀 Shuffled' : '⏮️ Already at first'
          showToast(`${shuffleText} video`, 'info')
        }
      } catch (error) {
        showToast('Playlist navigation error', 'error')
      }
    } else {
      showToast('Playlist navigation not available', 'error')
    }
  }, [players, showToast, playlistShuffle])

  // Load preset to specific slot (for drag and drop) - alias for updateSlot
  const loadPresetToSpecificSlot = updateSlot

  // Fade audio in/out helper
  const fadeAudio = useCallback((audio: HTMLAudioElement, targetVolume: number, duration: number = 500) => {
    const startVolume = audio.volume
    const volumeChange = targetVolume - startVolume
    const startTime = Date.now()

    const fade = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // Use easing function for smoother transition
      const easeInOut = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2
      
      audio.volume = startVolume + (volumeChange * easeInOut)
      
      if (progress < 1) {
        requestAnimationFrame(fade)
      } else {
        // Ensure final volume is exact
        audio.volume = targetVolume
      }
    }
    
    requestAnimationFrame(fade)
  }, [])

  // Toggle play with background sync
  const togglePlay = useCallback((playerId: string) => {
    const currentPlayer = players.find(p => p.id === playerId)
    if (!currentPlayer) return

    if (currentPlayer.type === 'youtube' && playerRefs.current[playerId]) {
      const player = playerRefs.current[playerId]
      if (currentPlayer.isPlaying) {
        player.pauseVideo()
        
        // Sync background player pause for slot 1
        if (playerId === 'slot-1') {
          syncBackgroundPlayer('pauseVideo')
        }
      } else {
        // On mobile, pause other YouTube videos before starting new one
        if (isMobile) {
          players.forEach(p => {
            if (p.id !== playerId && p.type === 'youtube' && p.isPlaying && playerRefs.current[p.id]) {
              playerRefs.current[p.id].pauseVideo()
            }
          })
        }
        player.playVideo()
        
        // Sync background player play for slot 1
        if (playerId === 'slot-1') {
          syncBackgroundPlayer('playVideo')
        }
      }
    } else if (currentPlayer.type === 'audio' && audioRefs.current[playerId]) {
      const audio = audioRefs.current[playerId]
      const targetVolume = (globalVolume / 100) * (currentPlayer.volume / 100)
      
      if (currentPlayer.isPlaying) {
        // Fade out then pause
        fadeAudio(audio, 0, 300)
        setTimeout(() => {
          audio.pause()
        }, 300)
      } else {
        // On mobile, pause other audio files before starting new one
        if (isMobile) {
          players.forEach(p => {
            if (p.id !== playerId && p.type === 'audio' && p.isPlaying && audioRefs.current[p.id]) {
              const otherAudio = audioRefs.current[p.id]
              fadeAudio(otherAudio, 0, 200)
              setTimeout(() => {
                otherAudio.pause()
              }, 200)
            }
          })
        }
        
        // Play then fade in - with better error handling and user interaction check
        if (hasUserInteracted) {
          audio.play().then(() => {
            audio.volume = 0
            fadeAudio(audio, targetVolume, 300)
            // Update player state to reflect playing
            setPlayers(prev => 
              prev.map(p => 
                p.id === playerId ? { ...p, isPlaying: true } : p
              )
            )
          }).catch(error => {
            console.log('Autoplay prevented by browser for audio:', error)
            showAutoplayBlockedMessage()
            // Mark as not playing - user will need to click to start
            setPlayers(prev => 
              prev.map(p => 
                p.id === playerId ? { ...p, isPlaying: false } : p
              )
            )
          })
        } else {
          // No user interaction yet - mark as not playing
          setPlayers(prev => 
            prev.map(p => 
              p.id === playerId ? { ...p, isPlaying: false } : p
            )
          )
        }
      }
    }
  }, [players, globalVolume, fadeAudio, isMobile, backgroundVideoEnabled, hasUserInteracted, showAutoplayBlockedMessage])

  // Global play/pause with fade effects and state validation
  const toggleGlobalPlayWithFade = useCallback(() => {
    // First validate state before proceeding
    
    const activePlayers = players.filter(p => (p.url || p.fileName) && p.type === 'audio')
    
    if (isGlobalPlaying) {
      // Fade out all audio players
      activePlayers.forEach(player => {
        const audio = audioRefs.current[player.id]
        if (audio) {
          fadeAudio(audio, 0, 400)
          setTimeout(() => {
            audio.pause()
          }, 400)
        }
      })
      
      // Pause YouTube players immediately (they don't need fade)
      players.forEach(player => {
        if (player.type === 'youtube' && playerRefs.current[player.id]) {
          try {
            playerRefs.current[player.id].pauseVideo()
          } catch (error) {
            console.warn('Error pausing YouTube player:', error)
          }
        }
      })
    } else {
      // Play all players
      players.forEach(player => {
        if (player.type === 'youtube' && playerRefs.current[player.id]) {
          try {
            playerRefs.current[player.id].playVideo()
          } catch (error) {
            console.warn('Error playing YouTube player:', error)
          }
        } else if (player.type === 'audio' && audioRefs.current[player.id]) {
          const audio = audioRefs.current[player.id]
          const targetVolume = (globalVolume / 100) * (player.volume / 100)
          
          if (hasUserInteracted) {
            audio.play().then(() => {
              audio.volume = 0
              fadeAudio(audio, targetVolume, 400)
              // Update player state to reflect playing
              setPlayers(prev => 
                prev.map(p => 
                  p.id === player.id ? { ...p, isPlaying: true } : p
                )
              )
            }).catch(error => {
              console.log('Autoplay prevented by browser for global play:', error)
              // Mark as not playing - user will need to click to start
              setPlayers(prev => 
                prev.map(p => 
                  p.id === player.id ? { ...p, isPlaying: false } : p
                )
              )
            })
          } else {
            // No user interaction yet - mark as not playing
            setPlayers(prev => 
              prev.map(p => 
                p.id === player.id ? { ...p, isPlaying: false } : p
              )
            )
          }
        }
      })
    }
    
    toggleGlobalPlay()
  }, [players, isGlobalPlaying, globalVolume, fadeAudio, toggleGlobalPlay, hasUserInteracted])

  // Vinyl toggle - controls global play state
  const toggleVinyl = useCallback(() => {
    toggleGlobalPlayWithFade()
  }, [toggleGlobalPlayWithFade])

  // Set volume - update player state and apply immediately
  const setVolume = useCallback((playerId: string, volume: number) => {
    const currentPlayer = players.find(p => p.id === playerId)
    if (!currentPlayer) return

    // Update the player's volume state
    setPlayers(prev => 
      prev.map(p => 
        p.id === playerId ? { ...p, volume } : p
      )
    )

    // Apply volume immediately to the player
    const finalVolume = (volume * globalVolume) / 100
    
    // Apply to YouTube player
    if (currentPlayer.type === 'youtube') {
      const playerRef = playerRefs.current[playerId]
      
      if (playerRef && typeof playerRef.setVolume === 'function') {
        try {
          playerRef.setVolume(finalVolume)
        } catch (error) {
          console.log(`Player ${playerId} not ready for volume change`)
        }
      }
    }
    
    // Apply to audio element
    if (currentPlayer.type === 'audio' && audioRefs.current[playerId]) {
      audioRefs.current[playerId].volume = finalVolume / 100
    }
  }, [players, setPlayers, globalVolume, playerRefs, audioRefs])

  // Set playback rate
  const setPlaybackRate = useCallback((playerId: string, rate: number) => {
    const currentPlayer = players.find(p => p.id === playerId)
    if (!currentPlayer) return

    if (currentPlayer.type === 'youtube' && playerRefs.current[playerId]) {
      const player = playerRefs.current[playerId] as { setPlaybackRate?: (rate: number) => void }
      if (player.setPlaybackRate) {
        player.setPlaybackRate(rate)
      }
    } else if (currentPlayer.type === 'audio' && audioRefs.current[playerId]) {
      audioRefs.current[playerId].playbackRate = rate
    }
    
    setPlayers(prev => 
      prev.map(p => 
        p.id === playerId ? { ...p, playbackRate: rate } : p
      )
    )
  }, [players, setPlayers])

  // seekTo moved to usePlayerOperations hook

  // Reload player - literally close and reopen
  const handleReloadPlayer = useCallback((playerId: string) => {
    const currentPlayer = players.find(p => p.id === playerId)
    if (!currentPlayer) return

    console.log('🔄 [RELOAD_PLAYER] Reloading player:', playerId)

    // Store current player data before clearing
    const playerData = {
      url: currentPlayer.url,
      videoId: currentPlayer.videoId,
      videoTitle: currentPlayer.videoTitle,
      volume: currentPlayer.volume,
      isLooping: currentPlayer.isLooping,
      playbackRate: currentPlayer.playbackRate,
      type: currentPlayer.type,
      fileName: currentPlayer.fileName,
      isPlaylist: currentPlayer.isPlaylist,
      playlistId: currentPlayer.playlistId,
      playlistTitle: currentPlayer.playlistTitle,
      playlistVideos: currentPlayer.playlistVideos,
      currentPlaylistIndex: currentPlayer.currentPlaylistIndex
    }

    // Step 1: Clear the player completely
    clearPlayerRefs(playerId)
    
    // Step 2: Clear DOM element
    const container = document.getElementById(playerId)
    if (container) {
      container.innerHTML = ''
    }

    // Step 3: Reset state temporarily
    setPlayers(prev => 
      prev.map(p => 
        p.id === playerId 
          ? { ...p, isPlaying: false, currentTime: 0 } 
          : p
      )
    )

    // Step 4: Wait for cleanup, then recreate player
    setTimeout(() => {
      if (playerData.type === 'youtube') {
        const updatedPlayer = {
          ...currentPlayer,
          ...playerData,
          isPlaying: false,
          currentTime: 0
        }
        
        if (playerData.isPlaylist) {
          createPlaylistPlayer(updatedPlayer)
        } else {
          createYouTubePlayer(updatedPlayer)
        }
      } else if (playerData.type === 'audio' && playerData.fileName) {
        // For audio files, we need to recreate the audio element
        // This is handled by the file upload logic, so we just trigger a re-render
        setPlayers(prev => 
          prev.map(p => 
            p.id === playerId 
              ? { ...p, isPlaying: true } 
              : p
          )
        )
      }
    }, 300)
  }, [players, clearPlayerRefs, setPlayers, createYouTubePlayer, createPlaylistPlayer])

  // File upload
  const handleFileUpload = useCallback((slotId: string, file: File) => {
    if (!file.type.startsWith('audio/')) {
      showToast('Please select only audio files', 'error')
      return
    }

    const fileName = file.name
    
    // Check if file is already being used in another slot
    const existingPlayer = players.find(p => p.id !== slotId && p.fileName === fileName)
    if (existingPlayer) {
      showToast('This file is already playing in another slot', 'error')
      return
    }

    // Check if the target slot is already occupied (for drag & drop)
    const targetPlayer = players.find(p => p.id === slotId)
    if (targetPlayer && (targetPlayer.url || targetPlayer.fileName)) {
      showToast('This slot is already occupied. Clear it first.', 'error')
      return
    }

    const url = URL.createObjectURL(file)

    clearPlayerRefs(slotId)

    setPlayers(prev => 
      prev.map(p => 
        p.id === slotId ? { 
          ...p, 
          url, 
          videoId: '', 
          type: 'audio', 
          fileName,
          isPlaying: false 
        } : p
      )
    )

    const audio = new Audio(url)
    audio.volume = (players.find(p => p.id === slotId)?.volume || 50) / 100
    audio.crossOrigin = 'anonymous'
    
    // Set duration when metadata loads
    audio.addEventListener('loadedmetadata', () => {
      setPlayers(prev => 
        prev.map(p => 
          p.id === slotId ? { ...p, duration: audio.duration } : p
        )
      )
    })
    
    // Update currentTime periodically for audio files
    audio.addEventListener('timeupdate', () => {
      setPlayers(prev => 
        prev.map(p => 
          p.id === slotId ? { ...p, currentTime: audio.currentTime } : p
        )
      )
    })
    
    audio.addEventListener('ended', () => {
      setPlayers(prev => {
        const currentPlayer = prev.find(p => p.id === slotId)
        if (currentPlayer?.isLooping) {
          audio.currentTime = 0
          audio.play()
          return prev // Keep current state
        } else {
          return prev.map(p => 
            p.id === slotId ? { ...p, isPlaying: false } : p
          )
        }
      })
    })
    audio.addEventListener('play', () => {
      setPlayers(prev => 
        prev.map(p => 
          p.id === slotId ? { ...p, isPlaying: true } : p
        )
      )
    })
    audio.addEventListener('pause', () => {
      setPlayers(prev => 
        prev.map(p => 
          p.id === slotId ? { ...p, isPlaying: false } : p
        )
      )
    })
    audioRefs.current[slotId] = audio

    // Try to autoplay audio files if user has interacted
    if (hasUserInteracted) {
      audio.play().then(() => {
        // Update player state to reflect playing status
        setPlayers(prev => 
          prev.map(p => 
            p.id === slotId ? { ...p, isPlaying: true } : p
          )
        )
      }).catch(error => {
        console.log('Autoplay prevented by browser for file upload:', error)
        // Mark as not playing - user will need to click to start
        setPlayers(prev => 
          prev.map(p => 
            p.id === slotId ? { ...p, isPlaying: false } : p
          )
        )
      })
    } else {
      // No user interaction yet - mark as not playing
      setPlayers(prev => 
        prev.map(p => 
          p.id === slotId ? { ...p, isPlaying: false } : p
        )
      )
    }
  }, [players, showToast, setPlayers, clearPlayerRefs, hasUserInteracted])

  // Handle login
  const handleLogin = useCallback(async () => {
    const isLocalhost = typeof window !== 'undefined' && 
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    
    if (isLocalhost) {
      showToast('🚀 Login with Google is only available in production. Deploy your app to test authentication.', 'info')
      return
    }

    try {
      await authService.signInWithGoogle()
    } catch (error) {
      console.error('Error logging in:', error)
      showToast('Error logging in. Please try again.', 'error')
    }
  }, [showToast])

  // Handle logout
  const handleLogout = useCallback(async () => {
    try {
      await signOut()
      setUserMixes([])
      showToast('Logged out successfully!', 'info')
    } catch (error) {
      console.error('Error logging out:', error)
      showToast('Error logging out', 'error')
    }
  }, [signOut, showToast])

  // Handle share mix
  const handleShareMix = useCallback(async (mix: Mix) => {
    // Use slug if available, otherwise fallback to ID
    const shareUrl = generateShareUrl(
      { id: mix.id, name: mix.name, slug: mix.slug || undefined },
      window.location.origin,
      true
    )
    
    try {
      // Simple clipboard copy
      await navigator.clipboard.writeText(shareUrl)
      showToast('🎵 Mix link copied!', 'success')
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = shareUrl
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      showToast('Link copied to clipboard!', 'success')
    }
  }, [showToast])

  // Handle share current mix (even if not saved)
  const handleShareCurrentMix = useCallback(async () => {
    const activePlayers = players.filter(p => p.url || p.fileName)
    
    if (activePlayers.length === 0) {
      showToast('Add at least one video to share', 'error')
      return
    }

    // Check if there are MP3 files
    const hasMp3Files = activePlayers.some(p => p.type === 'audio' && p.fileName)
    if (hasMp3Files) {
      showToast('Cannot share mix with MP3 files. Only YouTube URLs can be shared.', 'error')
      return
    }

    // Generate URL with current slots
    const shareUrl = generateSlotsUrl(players, window.location.origin)
    
    try {
      await navigator.clipboard.writeText(shareUrl)
      showToast('🔗 Share link copied! Works even without saving.', 'success')
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = shareUrl
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      showToast('Share link copied!', 'success')
    }
  }, [players, showToast])

  // Handle copy mix (JSON format)
  const handleCopyMix = useCallback(async () => {
    const config = getCurrentMixConfig()
    
    if (config.players.length === 0) {
      showToast('No mix to copy. Add some content first.', 'error')
      return
    }

    // Create a compact mix config for copying
    const mixData = {
      name: currentMix.name || 'Custom Mix',
      timestamp: new Date().toISOString(),
      config: {
        players: config.players.map(p => ({
          id: p.id,
          url: p.url,
          volume: p.volume,
          isLooping: p.isLooping,
          type: p.type,
          videoId: p.videoId,
          videoTitle: p.videoTitle,
          // Include playlist data if available
          isPlaylist: p.isPlaylist,
          playlistId: p.playlistId,
          playlistTitle: p.playlistTitle
        })),
        globalVolume: config.globalVolume
      }
    }

    const jsonString = JSON.stringify(mixData, null, 2)
    
    try {
      await navigator.clipboard.writeText(jsonString)
      showToast('📋 Mix copied to clipboard! Paste it anywhere to restore.', 'success')
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = jsonString
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      showToast('Mix copied to clipboard!', 'success')
    }
  }, [getCurrentMixConfig, currentMix.name, showToast])

  // Handle paste mix (JSON format)
  const handlePasteMix = useCallback(async () => {
    try {
      const clipboardText = await navigator.clipboard.readText()
      
      // Try to parse as JSON
      let mixData
      try {
        mixData = JSON.parse(clipboardText)
      } catch {
        showToast('Invalid mix data. Please copy a valid mix first.', 'error')
        return
      }

      // Validate mix data structure
      if (!mixData.config || !Array.isArray(mixData.config.players)) {
        showToast('Invalid mix format. Please copy a valid mix first.', 'error')
        return
      }

      // Ensure YouTube API is loaded
      if (!isYouTubeAPILoaded) {
        showToast('Loading YouTube API, please wait...', 'info')
        return
      }

      // Stop all current players and pause any playing content
      stopAllCurrentPlayers()

      // Reset to empty slots
      const emptyPlayers = getDefaultSlots()
      
      // Set current mix info
      setCurrentMixFromData(null) // Clear since it's a pasted mix

      // Load mix configuration
      mixData.config.players.forEach((savedPlayer: Record<string, unknown>, index: number) => {
        if (index < emptyPlayers.length && savedPlayer.url) {
          emptyPlayers[index] = {
            ...emptyPlayers[index],
            url: savedPlayer.url as string,
            volume: (savedPlayer.volume as number) || 50,
            isLooping: (savedPlayer.isLooping as boolean) || false,
            type: (savedPlayer.type as 'youtube' | 'audio') || 'youtube',
            videoId: (savedPlayer.videoId as string) || (savedPlayer.type === 'youtube' ? getYouTubeVideoId(savedPlayer.url as string) || '' : ''),
            videoTitle: savedPlayer.videoTitle as string,
            // Restore playlist properties
            isPlaylist: (savedPlayer.isPlaylist as boolean) || false,
            playlistId: savedPlayer.playlistId as string,
            playlistTitle: savedPlayer.playlistTitle as string,
            playlistVideos: (savedPlayer.playlistVideos as Array<{id: string, title: string}>) || [],
            currentPlaylistIndex: (savedPlayer.currentPlaylistIndex as number) || 0
          }
        }
      })

      setPlayers(emptyPlayers)
      setGlobalVolume(mixData.config.globalVolume || 50)
      
      // Create YouTube players for loaded content
      setTimeout(() => {
        emptyPlayers.forEach((player, index) => {
          if (player.url && player.type === 'youtube') {
            setTimeout(() => {
              if (player.isPlaylist) {
                createPlaylistPlayer(player)
              } else {
                createYouTubePlayer(player)
              }
            }, index * 200) // Increased from 150ms to 200ms
          }
        })
        
        // Activate global play state
        setTimeout(() => {
          setIsGlobalPlaying(true)
        }, 1200) // Increased from 1000ms to 1200ms
      }, 500) // Increased from 300ms to 500ms

      showToast(`🎵 "${mixData.name}" pasted successfully!`, 'success')
    } catch (error) {
      console.error('Error pasting mix:', error)
      showToast('Error pasting mix. Make sure you copied a valid mix.', 'error')
    }
  }, [isYouTubeAPILoaded, stopAllCurrentPlayers, getDefaultSlots, setPlayers, setGlobalVolume, showToast, createYouTubePlayer, createPlaylistPlayer, setIsGlobalPlaying, getYouTubeVideoId])

  // Handle like mix
  const handleLikeMix = useCallback(async (mixId: string) => {
    if (!requireAuth()) return

    try {
      const isLiked = await mixService.toggleLike(mixId)
      
      setPublicMixes(prev => 
        prev.map(mix => 
          mix.id === mixId 
            ? { 
                ...mix, 
                likes_count: mix.likes_count + (isLiked ? 1 : -1),
                is_liked: isLiked
              }
            : mix
        )
      )
      
      // Update current mix like status if it's the same mix
      if (currentMix.id === mixId) {
        // Find the full mix from publicMixes to update
        const fullMix = publicMixes.find(m => m.id === mixId)
        if (fullMix) {
          setCurrentMixFromData({ ...fullMix, is_liked: isLiked })
        }
      }
      
      // Reload user mixes to show liked mixes in panel
      await loadUserMixes(user)
      
      if (isLiked) {
        showToast('❤️ Mix liked and saved to your panel!', 'success')
      } else {
        showToast('Mix unliked and removed from panel', 'info')
      }
    } catch (error) {
      console.error('Error toggling like:', error)
      showToast('Error liking mix', 'error')
    }
  }, [requireAuth, showToast, loadUserMixes, currentMix, setCurrentMixFromData])
  
  // Handle like current mix (for MasterControlsBar)
  const handleLikeCurrentMix = useCallback(async () => {
    if (!currentMix.id) return
    await handleLikeMix(currentMix.id)
  }, [currentMix.id, handleLikeMix])
  
  
  // Clean URL parameters on page load (but keep slots and mix parameters)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const hasLoginParam = urlParams.has('login')
      
      // Only clean login parameter, preserve mix and autoplay for URL loading
      if (hasLoginParam) {
        const newUrl = new URL(window.location.href)
        newUrl.searchParams.delete('login')
        
        // Update browser URL without triggering navigation
        window.history.replaceState({}, '', newUrl.toString())
      }
    }
  }, [])

  // Clear all slots (including vinyl slot)
  const clearAllSlots = useCallback(() => {
    console.log('🗑️ [CLEAR_ALL_SLOTS] Clearing all slots')
    
    clearPlayerRefs()
    setPlayers(getDefaultSlots())
    setIsGlobalPlaying(false)
    setVisibleSlotCount(2) // Reset to 2 slots
    
    // Clear current mix info
    setCurrentMixFromData(null)
    
    
    // URL sync removed - no automatic URL updates
  }, [clearPlayerRefs, getDefaultSlots, setPlayers, setIsGlobalPlaying, setCurrentMixFromData, setVisibleSlotCount])

  // Handle hiding a slot
  const handleHideSlot = useCallback((slotId: string) => {
    if (visibleSlotCount <= 2) return // Don't allow hiding below 2 slots
    
    // Find the slot index
    const slotIndex = players.findIndex(p => p.id === slotId)
    if (slotIndex === -1) return
    
    // Start exit animation
    setRemovingSlotId(slotId)
    setSlotsToHide(prev => [...prev, slotId])
    
    // Clear the slot content first
    clearSlot(slotId)
    
    // Wait for animation to complete before removing from layout
    setTimeout(() => {
      setVisibleSlotCount(Math.max(2, visibleSlotCount - 1))
      setRemovingSlotId(null)
      setSlotsToHide(prev => prev.filter(id => id !== slotId))
    }, 300) // Match animation duration
    
    showToast('Slot hidden', 'info')
  }, [visibleSlotCount, players, clearSlot, setVisibleSlotCount, showToast])

  // Handle adding a slot
  const handleAddSlot = useCallback(() => {
    if (visibleSlotCount >= 4) return // Don't allow more than 4 slots
    
    // Add slot with smooth entrance animation
    setVisibleSlotCount(Math.min(4, visibleSlotCount + 1))
    showToast('Slot added', 'info')
  }, [visibleSlotCount, setVisibleSlotCount, showToast])


  // Handle delete mix
  const handleDeleteMix = useCallback((mixId: string) => {
    if (!requireAuth()) return
    
    setShowConfirmDialog({
      title: 'Delete Mix',
      message: 'Are you sure you want to delete this mix? This action cannot be undone.',
      variant: 'danger',
      onConfirm: async () => {
        try {
          setLoadingMixes(true)
          await mixService.deleteMix(mixId)
          await loadUserMixes(user)
          showToast('Mix deleted successfully!', 'success')
        } catch (error) {
          console.error('Error deleting mix:', error)
          showToast('Error deleting mix', 'error')
        } finally {
          setLoadingMixes(false)
          setShowConfirmDialog(null)
        }
      }
    })
  }, [requireAuth, loadUserMixes, showToast])

  // Handle rename mix
  const handleRenameMix = useCallback(async (mixId: string, newName: string) => {
    if (!requireAuth()) return
    
    if (!newName.trim()) {
      showToast('Mix name cannot be empty', 'error')
      return
    }

    try {
      setLoadingMixes(true)
      await mixService.updateMix(mixId, { name: newName.trim() })
      await loadUserMixes(user)
      showToast('Mix renamed successfully!', 'success')
    } catch (error) {
      console.error('Error renaming mix:', error)
      showToast('Error renaming mix', 'error')
    } finally {
      setLoadingMixes(false)
    }
  }, [requireAuth, loadUserMixes, showToast])

  // Handle update mix (description, is_public, etc)
  const handleUpdateMix = useCallback(async (mixId: string, updates: { description?: string; is_public?: boolean }) => {
    if (!requireAuth()) return
    
    try {
      setLoadingMixes(true)
      await mixService.updateMix(mixId, updates)
      await loadUserMixes(user)
      
      // Update public mixes if visibility changed
      if (updates.is_public !== undefined) {
        await loadPublicMixes(mixSortBy)
      }
      
      const message = updates.is_public !== undefined 
        ? updates.is_public 
          ? 'Mix is now public!' 
          : 'Mix is now private!'
        : 'Mix updated successfully!'
      
      showToast(message, 'success')
    } catch (error) {
      console.error('Error updating mix:', error)
      showToast('Error updating mix', 'error')
    } finally {
      setLoadingMixes(false)
    }
  }, [requireAuth, user, loadUserMixes, showToast, loadPublicMixes, mixSortBy])

  // Handle update preset category (drag and drop between groups)
  const handleUpdatePresetCategory = useCallback(async (mixId: string, category: 'textures' | 'loops' | 'user-presets') => {
    if (!requireAuth()) return
    
    try {
      setLoadingMixes(true)
      const mix = userMixes.find(m => m.id === mixId)
      if (!mix || !mix.config.isSlotPreset) return
      
      await mixService.updateMix(mixId, {
        config: {
          ...mix.config,
          presetCategory: category
        }
      })
      
      await loadUserMixes(user)
      showToast(`Preset moved to ${category === 'textures' ? 'Textures' : category === 'loops' ? 'Loops' : 'User Presets'}`, 'success')
    } catch (error) {
      console.error('Error updating preset category:', error)
      showToast('Error moving preset', 'error')
    } finally {
      setLoadingMixes(false)
    }
  }, [requireAuth, user, userMixes, loadUserMixes, showToast])

  // Handle update preset icon
  const handleUpdatePresetIcon = useCallback(async (mixId: string, icon: string) => {
    if (!requireAuth()) return
    
    try {
      setLoadingMixes(true)
      await mixService.updateMix(mixId, { icon })
      await loadUserMixes(user)
      showToast('Preset icon updated!', 'success')
    } catch (error) {
      console.error('Error updating preset icon:', error)
      showToast('Error updating preset icon', 'error')
    } finally {
      setLoadingMixes(false)
    }
  }, [requireAuth, user, loadUserMixes, showToast])

  // Handle open user profile
  const handleOpenUserProfile = useCallback(async (userId: string, userName: string) => {
    console.log('👤 [OPEN_PROFILE] Opening profile for:', userName, userId)
    
    // Check if we already have cached data (valid for 5 minutes)
    const cached = profileCache.get(userId)
    const now = Date.now()
    const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes
    
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      console.log('📦 [OPEN_PROFILE] Using cached data')
      // Use cached data - open dialog immediately
      setSelectedUserId(userId)
      setSelectedUserName(userName)
      setShowUserProfile(true)
      return
    }
    
    console.log('⏳ [OPEN_PROFILE] No cache, will load data first')
    // No cache - set loading state, then open dialog
    // The dialog will load data automatically via useEffect
    setIsLoadingProfile(true)
    setSelectedUserId(userId)
    setSelectedUserName(userName)
    
    // Small delay to ensure state is set before opening
    await new Promise(resolve => setTimeout(resolve, 100))
    setShowUserProfile(true)
  }, [profileCache])

  // Handle open edit profile dialog
  const handleOpenEditProfile = useCallback(async () => {
    if (!requireAuth()) return

    try {
      setIsLoadingProfileEdit(true)
      const profile = await profileService.getCurrentProfile()
      setCurrentProfile(profile)
      setShowEditProfileDialog(true)
    } catch (error) {
      console.error('Error loading profile:', error)
      showToast('Error loading profile', 'error')
    } finally {
      setIsLoadingProfileEdit(false)
    }
  }, [requireAuth, showToast])

  // Handle update profile
  const handleUpdateProfile = useCallback(async (profileUpdates: {
    name: string
    avatar_url: string | null
    bio: string | null
    twitter_url: string | null
    instagram_url: string | null
    youtube_url: string | null
    website_url: string | null
  }) => {
    try {
      setIsLoadingProfileEdit(true)
      await profileService.updateProfile({
        name: profileUpdates.name,
        avatar_url: profileUpdates.avatar_url,
        bio: profileUpdates.bio,
        twitter_url: profileUpdates.twitter_url,
        instagram_url: profileUpdates.instagram_url,
        youtube_url: profileUpdates.youtube_url,
        website_url: profileUpdates.website_url
      })
      
      // Update current profile state
      setCurrentProfile({
        name: profileUpdates.name,
        avatar_url: profileUpdates.avatar_url,
        bio: profileUpdates.bio,
        twitter_url: profileUpdates.twitter_url,
        instagram_url: profileUpdates.instagram_url,
        youtube_url: profileUpdates.youtube_url,
        website_url: profileUpdates.website_url
      })
      
      // Update current user profile for header display
      setCurrentUserProfile({
        name: profileUpdates.name,
        avatar_url: profileUpdates.avatar_url
      })
      setAvatarLoadError(false) // Reset error state when profile is updated
      
      // Invalidate profile cache for current user
      if (user) {
        const newCache = new Map(profileCache)
        newCache.delete(user.id)
        setProfileCache(newCache)
      }
      
      showToast('Profile updated successfully! ✨', 'success')
      setShowEditProfileDialog(false)
    } catch (error) {
      console.error('Error updating profile:', error)
      showToast('Error updating profile', 'error')
    } finally {
      setIsLoadingProfileEdit(false)
    }
  }, [user, profileCache, setProfileCache, showToast])

  // Handle open slot preset dialog
  const handleOpenSlotPresetDialog = useCallback((slotId: string) => {
    const player = players.find(p => p.id === slotId)
    if (!player) return

    if (!requireAuth()) return

    if (!player.url && !player.fileName) {
      showToast('This slot is empty', 'error')
      return
    }

    const suggestedName = player.videoTitle || player.fileName || `Slot ${slotId.split('-')[1]}`
    setSlotPresetName(suggestedName.substring(0, 50))
    setShowSlotPresetDialog({ slotId, player })
  }, [players, requireAuth, showToast])

  // Handle autoplay consent
  const handleAutoplayAccept = useCallback(() => {
    setShowAutoplayConsent(false)
    setHasUserInteracted(true)
    showToast('Auto-play ativado! 🎵', 'success')
  }, [showToast])

  const handleAutoplayDismiss = useCallback(() => {
    setShowAutoplayConsent(false)
    setHasUserInteracted(true)
    showToast('Auto-play permanece ativo', 'info')
  }, [showToast])

  // Handle user interaction to enable autoplay
  const handleUserInteraction = useCallback(() => {
    if (!hasUserInteracted) {
      setHasUserInteracted(true)
      setShowAutoplayBlocked(false)
      console.log('🎯 User interaction detected - autoplay enabled')
    }
  }, [hasUserInteracted])

  // Effects
  useEffect(() => {
    if (user) {
        loadUserMixes(user)
        // Load current user profile for header display
        profileService.getCurrentProfile()
          .then(profile => {
            setCurrentUserProfile({
              name: profile.name,
              avatar_url: profile.avatar_url
            })
            setAvatarLoadError(false) // Reset error state when loading new profile
          })
          .catch(error => {
            console.error('Error loading user profile:', error)
            // Set fallback to user metadata if profile fetch fails
            setCurrentUserProfile({
              name: user.user_metadata?.name || null,
              avatar_url: user.user_metadata?.avatar_url || null
            })
            setAvatarLoadError(false) // Reset error state
          })
    } else {
      setUserMixes([])
      setCurrentUserProfile(null)
      setAvatarLoadError(false) // Reset error state on logout
    }
  }, [user, loadUserMixes])

  // Periodic state validation to prevent issues
  useEffect(() => {
    const interval = setInterval(() => {
      // Only validate if there are active players to avoid unnecessary checks
      const hasActivePlayers = players.some(p => p.url || p.fileName)
      if (hasActivePlayers) {
      }
    }, 10000) // Check every 10 seconds

    return () => clearInterval(interval)
  }, [players])

  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      // Wait for YouTube API to load
      if (isYouTubeAPILoaded) {
        setIsInitializing(false)
      }
    }
    
    initializeApp()
  }, [isYouTubeAPILoaded])

  // Check autoplay consent on mount
  useEffect(() => {
    const hasConsented = localStorage.getItem('youtube-mixer-autoplay-consent')
    if (!hasConsented) {
      setShowAutoplayConsent(true)
    }
  }, [])

  // Add user interaction listeners
  useEffect(() => {
    const handleClick = () => handleUserInteraction()
    const handleKeyDown = () => handleUserInteraction()
    const handleTouch = () => handleUserInteraction()

    document.addEventListener('click', handleClick)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('touchstart', handleTouch)

    return () => {
      document.removeEventListener('click', handleClick)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('touchstart', handleTouch)
    }
  }, [handleUserInteraction])

  // Mobile detection
  useEffect(() => {
    const detectMobile = () => {
      const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i
      const isMobileDevice = mobileRegex.test(navigator.userAgent)
      setIsMobile(isMobileDevice)
      
      if (isMobileDevice) {
        // Show warning after a short delay to not be intrusive
        setTimeout(() => {
          setShowMobileWarning(true)
        }, 2000)
      }
    }
    
    detectMobile()
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Prevent shortcuts when typing in inputs
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return
      }

      switch (event.code) {
        case 'Space':
          event.preventDefault()
          toggleGlobalPlayWithFade()
          showToast(isGlobalPlaying ? '⏸️ Paused' : '▶️ Playing', 'info')
          break
        case 'ArrowRight':
          event.preventDefault()
          // Find first active playlist and go to next
          {
            const playlistPlayer = players.find(p => p.isPlaylist && (p.url || p.fileName))
            if (playlistPlayer) {
              handlePlaylistNext(playlistPlayer.id)
            } else {
              showToast('No active playlist found', 'info')
            }
          }
          break
        case 'ArrowLeft':
          event.preventDefault()
          // Find first active playlist and go to previous
          {
            const playlistPlayer = players.find(p => p.isPlaylist && (p.url || p.fileName))
            if (playlistPlayer) {
              handlePlaylistPrevious(playlistPlayer.id)
            } else {
              showToast('No active playlist found', 'info')
            }
          }
          break
        case 'KeyH':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault()
            setHideAllVideos(prev => !prev)
            showToast(hideAllVideos ? '👁️ Videos shown' : '🙈 Videos hidden', 'info')
          }
          break
        case 'KeyL':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault()
            clearAllSlots()
            showToast('🗑️ All slots cleared', 'info')
          }
          break
        case 'KeyS':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault()
            if (user) {
              setShowSaveDialog(true)
            } else {
              setShowAuthDialog(true)
            }
          }
          break
        case 'KeyF':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault()
            setIsFullScreen(prev => !prev)
            showToast(isFullScreen ? '🖥️ Exit Full Screen' : '🖥️ Full Screen', 'info')
          }
          break
        case 'Escape':
          // Exit full screen mode if active
          if (isFullScreen) {
            setIsFullScreen(false)
            showToast('🖥️ Exit Full Screen', 'info')
          }
          // Close any open dialogs
          setShowSaveDialog(false)
          setShowAuthDialog(false)
          setShowSlotPresetDialog(null)
          setShowChangelogDialog(false)
          setShowKeyboardHelp(false)
          setShowConfirmDialog(null)
          break
        case 'F1':
          event.preventDefault()
          setShowKeyboardHelp(prev => !prev)
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [toggleGlobalPlayWithFade, isGlobalPlaying, hideAllVideos, clearAllSlots, user, showToast, players, handlePlaylistNext, handlePlaylistPrevious, isFullScreen])

  // Reload public mixes when user changes to update like status
  useEffect(() => {
    if (publicMixes.length > 0) {
      loadPublicMixes(mixSortBy)
    }
  }, [user, loadPublicMixes, mixSortBy])

  // Load public mixes when explore panel is first expanded
  useEffect(() => {
    if (!exploreCollapsed && publicMixes.length === 0) {
      loadPublicMixes(mixSortBy)
    }
  }, [exploreCollapsed, publicMixes.length, loadPublicMixes, mixSortBy])

  useEffect(() => {
    const saved = localStorage.getItem('youtube-mixer-recent-urls')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        // Handle both old format (string[]) and new format ({url, title}[])
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (typeof parsed[0] === 'string') {
            // Old format - convert to new format
            const converted = parsed.map((url: string) => ({url, title: `Video ${getYouTubeVideoId(url)?.substring(0, 8) || 'Unknown'}...`}))
            setRecentUrls(converted)
          } else {
            // New format
            setRecentUrls(parsed)
          }
        }
      } catch (e) {
        console.error('Error loading recent URLs:', e)
      }
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Only close suggestions if clicking outside of suggestion dropdowns
      const target = e.target as Element
      if (!target.closest('[data-suggestions]')) {
        setShowSuggestions({})
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  useEffect(() => {
    return () => {
      // Cleanup any pending timeouts if needed
      // Toast cleanup is handled by the useToast hook
    }
  }, [toasts])

  // Get slot 1 player for background video
  const slot1Player = players.find(p => p.id === 'slot-1')
  const hasSlot1Content = slot1Player?.url || slot1Player?.fileName

  // Clear background when slot 1 is empty or background is disabled
  useEffect(() => {
    if (!backgroundVideoEnabled || !slot1Player?.videoId || !slot1Player?.url) {
      // Clear background when slot 1 is empty or background is disabled
      const backgroundElement = document.getElementById('background-slot-1')
      if (backgroundElement) {
        backgroundElement.innerHTML = ''
      }
    }
  }, [backgroundVideoEnabled, slot1Player?.videoId, slot1Player?.url])

  // Disable scroll when hide all panels is active
  useEffect(() => {
    if (hideAllPanels) {
      // Disable scroll
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
    } else {
      // Re-enable scroll
      document.body.style.overflow = 'unset'
      document.documentElement.style.overflow = 'unset'
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset'
      document.documentElement.style.overflow = 'unset'
    }
  }, [hideAllPanels])

  return (
    <div className={`min-h-screen bg-theme text-theme font-mono theme-transition relative ${
      isFullScreen ? 'fixed inset-0 z-50 p-0' : 'p-4 pb-20'
    }`}>
      {/* Structured Data for SEO */}
      {currentMix.id && players.some(p => p.url || p.fileName) && (
        <MixStructuredData
          mix={{
            id: currentMix.id,
            name: currentMix.name || 'Custom Mix',
            slug: '', // Will be populated if available
            description: 'A curated mix created with YouTube Mixer',
            is_public: true, // Assume public for shared mixes
            likes_count: 0,
            plays_count: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            profiles: user ? { name: user.user_metadata?.name || 'Anonymous' } : undefined,
            config: {
              players: players.filter(p => p.url || p.fileName).map(p => ({
                url: p.url,
                videoTitle: p.videoTitle || p.fileName,
                type: p.type
              }))
            }
          }}
          baseUrl={typeof window !== 'undefined' ? window.location.origin : 'https://vsn-labs.vercel.app'}
        />
      )}
      {/* Background Video - Slot 1 Mirror */}
      {hasSlot1Content && slot1Player?.type === 'youtube' && backgroundVideoEnabled && (
        <div 
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
          style={{
            background: 'linear-gradient(45deg, rgba(0,0,0,0.6), rgba(0,0,0,0.4))',
            backdropFilter: 'blur(20px)'
          }}
        >
          {/* Clone the slot 1 player as background - Fully disabled interactions */}
          <div 
            id="background-slot-1" 
            className="w-full h-full pointer-events-none select-none"
            style={{
              transform: 'scale(1.2)',
              opacity: 0.25,
              filter: 'blur(2px)',
              objectFit: 'cover',
              pointerEvents: 'none',
              userSelect: 'none',
              WebkitUserSelect: 'none',
              MozUserSelect: 'none',
              msUserSelect: 'none'
            }}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
            onMouseUp={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
            onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
            onTouchStart={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
            onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
          />
        </div>
      )}
      
      <div className={`max-w-6xl mx-auto transition-all duration-300 ${showAutoplayConsent ? 'pt-20' : ''} relative z-10 ${
        hideAllPanels ? 'opacity-0 pointer-events-none' : 'opacity-100'
      } ${
        isFullScreen ? 'h-full flex flex-col' : ''
      }`}>
        {/* Header with Authentication - Hidden in full screen */}
        {!isFullScreen && (
          <div className="flex items-center justify-between mb-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <AnimatedTitle 
                text="[YOUTUBE MIXER]" 
                className="text-xl tracking-wider text-theme opacity-80"
              />
              {hasSlot1Content && (
                <span className="text-xs text-theme-accent opacity-80">
                  🎬
                </span>
              )}
              <Tooltip content="View changelog">
                <button 
                  onClick={() => setShowChangelogDialog(true)}
                  className="text-xs text-theme-secondary hover:text-accent transition-all duration-200 cursor-pointer underline decoration-dotted underline-offset-2 hover:scale-105"
                >
                  v0.2.4
                </button>
              </Tooltip>
            </div>
            <div className="flex items-center gap-2 text-xs text-theme-secondary">
              <span>Press</span>
              <kbd className="px-1.5 py-0.5 glass-theme border-theme rounded text-[8px]">F1</kbd>
              <span>for shortcuts</span>
              <span className="mx-2">•</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Theme Controls */}
            <ThemeToggle />
            
            {user ? (
              <>
                <TextButton
                  onClick={() => setShowSaveDialog(true)}
                  disabled={loadingMixes}
                  icon={<div>💾</div>}
                  variant="success"
                  size="medium"
                >
                  SAVE
                </TextButton>

                <div className="flex items-center gap-2 text-sm">
                  {currentUserProfile?.avatar_url && !avatarLoadError ? (
                    <img
                      src={currentUserProfile.avatar_url}
                      alt={currentUserProfile.name || user.email || 'User'}
                      className="w-6 h-6 rounded-full border border-[var(--theme-glass-border)] flex-shrink-0 object-cover"
                      onError={() => setAvatarLoadError(true)}
                    />
                  ) : (
                    <User size={14} className="text-theme-secondary" />
                  )}
                  <Tooltip content="Click to edit profile">
                    <button
                      onClick={handleOpenEditProfile}
                      className="text-theme max-w-32 truncate hover:text-[var(--theme-accent)] transition-colors cursor-pointer"
                    >
                      {currentUserProfile?.name || user.user_metadata?.name || user.email}
                    </button>
                  </Tooltip>
                  <Tooltip content="Logout">
                    <button
                      onClick={handleLogout}
                      className="text-theme-secondary hover:text-red-400 transition-colors p-1 cursor-pointer"
                    >
                      <LogOut size={14} />
                    </button>
                  </Tooltip>
                </div>
              </>
            ) : (
              <TextButton
                onClick={handleLogin}
                disabled={authLoading}
                icon={<User size={16} />}
                variant="primary"
                size="medium"
              >
                {authLoading ? 'LOADING...' : 'LOGIN'}
              </TextButton>
            )}
          </div>
        </div>
        )}

        {/* Autoplay Consent Banner - Hidden in full screen */}
        {!isFullScreen && showAutoplayConsent && (
          <AutoplayConsentBanner
            onAccept={handleAutoplayAccept}
            onDismiss={handleAutoplayDismiss}
          />
        )}

        {/* Mobile Warning Banner - Hidden in full screen */}
        {!isFullScreen && showMobileWarning && isMobile && (
          <div className="fixed top-4 left-4 right-4 z-40 glass-theme border border-[var(--theme-accent)]/30 rounded-lg p-3 backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <div className="text-[var(--theme-accent)] text-lg">📱</div>
              <div className="flex-1">
                <div className="text-sm text-[var(--theme-text)] font-medium mb-1">
                  Mobile Device Detected
                </div>
                <div className="text-xs text-[var(--theme-text-secondary)] leading-relaxed">
                  Due to mobile browser limitations, only one YouTube video can play at a time. 
                  Use a desktop browser to enjoy the full experience.
                </div>
              </div>
              <Tooltip content="Dismiss">
                <button
                  onClick={() => setShowMobileWarning(false)}
                  className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1"
                >
                  <X size={16} />
                </button>
              </Tooltip>
            </div>
          </div>
        )}

        {/* Autoplay Blocked Banner - Hidden in full screen */}
        {!isFullScreen && showAutoplayBlocked && (
          <div className="fixed top-4 left-4 right-4 z-40 glass-theme border border-yellow-500/30 rounded-lg p-3 backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <div className="text-yellow-500 text-lg">🔇</div>
              <div className="flex-1">
                <div className="text-sm text-[var(--theme-text)] font-medium mb-1">
                  Autoplay Blocked
                </div>
                <div className="text-xs text-[var(--theme-text-secondary)] leading-relaxed">
                  Click anywhere to enable autoplay. This is required by your browser&apos;s autoplay policy.
                </div>
              </div>
              <Tooltip content="Dismiss">
                <button
                  onClick={() => setShowAutoplayBlocked(false)}
                  className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1"
                >
                  <X size={16} />
                </button>
              </Tooltip>
            </div>
          </div>
        )}

        {/* Collapse All Panels Button - Floating - Hidden in full screen */}
        {!isFullScreen && (
          <div className="flex justify-center mb-2">
          <Tooltip content={allPanelsCollapsed ? 'Show all panels' : 'Hide all panels'}>
            <button
              onClick={toggleAllPanelsCollapse}
              className={`group relative px-3 py-2 text-xs text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-all duration-300 font-mono cursor-pointer ${
                allPanelsCollapsed ? 'opacity-30 hover:opacity-100' : 'opacity-30 hover:opacity-100'
              }`}
            >
            {/* Subtle background on hover */}
            <div className="absolute inset-0 bg-[var(--theme-glass-hover)] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            {/* Icon with smooth rotation */}
            <div className="relative flex items-center gap-2">
              <div className={`transform transition-transform duration-300 ${allPanelsCollapsed ? 'rotate-180' : 'rotate-0'}`}>
                <ChevronUp size={14} />
              </div>
              <span className="text-[10px] font-mono tracking-wider">
                {allPanelsCollapsed ? 'SHOW PANELS' : 'HIDE PANELS'}
              </span>
            </div>
            
            {/* Subtle border on hover */}
            <div className="absolute inset-0 rounded-lg border border-[var(--theme-glass-border)]/0 group-hover:border-[var(--theme-glass-border)]/50 transition-colors duration-300"></div>
            </button>
          </Tooltip>
        </div>
        )}

        {/* Public Mixes Panel - Hidden in full screen */}
        {!isFullScreen && (
          <div className={`transition-all duration-500 ease-in-out overflow-hidden ${allPanelsCollapsed ? 'max-h-0 opacity-0' : 'max-h-screen opacity-100'} ${!allPanelsCollapsed ? 'mb-1' : ''}`}>
            {!allPanelsCollapsed && (
              <PublicMixesPanel
                publicMixes={publicMixes}
                publicMixesTotalCount={publicMixesTotalCount}
                loadingMixes={loadingMixes}
                exploreCollapsed={exploreCollapsed}
                mixSortBy={mixSortBy}
                onSetExploreCollapsed={setExploreCollapsed}
                onLoadExploreMix={loadExploreMix}
                onHandleShareMix={handleShareMix}
                onHandleLikeMix={handleLikeMix}
                onLoadPublicMixes={loadPublicMixes}
                onOpenUserProfile={handleOpenUserProfile}
                user={user}
                userMixes={userMixes}
                onLoadMix={loadUserMix}
                onHandleDeleteMix={handleDeleteMix}
                onHandleRenameMix={handleRenameMix}
                onHandleUpdateMix={handleUpdateMix}
                activePlayers={players.map(p => ({ url: p.url, isPlaying: p.isPlaying }))}
                currentMixId={currentMix.id}
              />
            )}
          </div>
        )}


        {/* Preset Panel - Hidden in full screen */}
        {!isFullScreen && (
          <div className={`transition-all duration-500 ease-in-out overflow-hidden ${allPanelsCollapsed ? 'max-h-0 opacity-0' : 'max-h-screen opacity-100'} ${!allPanelsCollapsed ? 'mb-1' : ''}`}>
          {!allPanelsCollapsed && (
            <PresetPanel
              user={user}
              userMixes={userMixes}
              favoritosCollapsed={favoritosCollapsed}
              onSetFavoritosCollapsed={setFavoritosCollapsed}
              onLoadPresetToAvailableSlot={loadPresetToAvailableSlot}
                onTogglePreset={togglePreset}
              onHandleRenameMix={handleRenameMix}
              onHandleDeleteMix={handleDeleteMix}
              onHandleUpdatePresetCategory={handleUpdatePresetCategory}
              onHandleUpdatePresetIcon={handleUpdatePresetIcon}
              onLoadRandomMix={loadRandomMix}
              activePlayers={players.filter(p => p.url || p.fileName).map(p => ({
                url: p.url,
                isPlaying: p.isPlaying
              }))}
            />
          )}
        </div>
        )}

        

        {/* Players Grid - Dynamic columns with collapse */}
        <div className={`relative overflow-hidden transition-all duration-200 ease-out ${
          isFullScreen ? 'fixed inset-0 flex items-center justify-center p-8 z-40' : ''
        } ${hideSlotsContent ? 'max-h-0 opacity-0' : 'max-h-[2000px] opacity-100'}`}>
          <div className={`flex gap-2 transition-all duration-300 ease-out ${
            isFullScreen ? 'w-full max-w-[95vw] h-auto mt-16' : ''
          }`} style={{ 
            flexWrap: 'nowrap', 
            overflowX: 'hidden' // Prevent horizontal scroll during animations
          }}>
            {isInitializing ? (
              // Show skeleton loaders while initializing
              Array.from({ length: visibleSlotCount }).map((_, index) => (
                <SlotSkeleton key={`skeleton-${index}`} gridLayout={gridLayout} />
              ))
            ) : (
              <>
                {/* Render visible slots */}
                {players.slice(0, visibleSlotCount).map((player, index) => {
                  const allSlotsOccupied = players.every(p => p.url || p.fileName)
                  const canHideSlot = visibleSlotCount > 2
                  const hasAddButton = visibleSlotCount < 4
                  const addButtonWidth = 100 // Width must match AddSlotButton width
                  const gapWidth = 8 // gap-2 = 0.5rem = 8px
                  const totalGaps = visibleSlotCount + (hasAddButton ? 1 : 0) - 1
                  const totalGapWidth = totalGaps * gapWidth
                  
                  return (
                    <div
                      key={player.id}
                      className={`flex-1 min-w-0 transition-all duration-300 ease-out ${
                        slotsToHide.includes(player.id) 
                          ? 'opacity-0 overflow-hidden' 
                          : 'opacity-100 animate-in fade-in-0 slide-in-from-left-2'
                      }`}
                      style={{
                        flexBasis: slotsToHide.includes(player.id)
                          ? (visibleSlotCount === 4 ? `${addButtonWidth}px` : '0px') // 4→3: reserve button width; 3→2: collapse fully
                          : hasAddButton
                            ? `calc((100% - ${addButtonWidth}px - ${totalGapWidth}px) / ${visibleSlotCount})`
                            : `calc((100% - ${totalGapWidth}px) / ${visibleSlotCount})`,
                        minWidth: slotsToHide.includes(player.id)
                          ? (visibleSlotCount === 4 ? `${addButtonWidth}px` : '0px')
                          : '200px',
                        animationDelay: slotsToHide.includes(player.id) ? '0ms' : `${index * 50}ms` // Stagger animation for smooth entrance
                      }}
                    >
                      <MixerSlot
                        player={player}
                        hideAllVideos={hideAllVideos}
                        recentUrls={recentUrls}
                        showSuggestions={showSuggestions}
                        onUpdateSlot={updateSlot}
                        onClearSlot={clearSlot}
                        onTogglePlay={togglePlay}
                        onSetVolume={setVolume}
                        onToggleLoop={toggleLoop}
                        onSetPlaybackRate={setPlaybackRate}
                        onSeekTo={seekTo}
                        onReloadPlayer={handleReloadPlayer}
                        onFileUpload={handleFileUpload}
                        onOpenSlotPresetDialog={handleOpenSlotPresetDialog}
                        onSetShowSuggestions={setShowSuggestions}
                        onLoadPresetToSpecificSlot={loadPresetToSpecificSlot}
                        onPlaylistNext={handlePlaylistNext}
                        onPlaylistPrevious={handlePlaylistPrevious}
                        onTogglePlaylistShuffle={togglePlaylistShuffle}
                        playlistShuffle={playlistShuffle[player.id] || false}
                        getYouTubeVideoId={getYouTubeVideoId}
                        audioRefs={audioRefs}
                        playerRefs={playerRefs}
                        allSlotsOccupied={allSlotsOccupied}
                        gridLayout={gridLayout}
                        onHideSlot={handleHideSlot}
                        canHideSlot={canHideSlot}
                      />
                    </div>
                  )
                })}
                
                {/* Add Slot Button - Show when less than 4 slots */}
                {visibleSlotCount < 4 && (
                  <div
                    className={`transition-opacity duration-300 ease-out flex-shrink-0 ${
                      showAddButton 
                        ? 'opacity-100' 
                        : 'opacity-0'
                    }`}
                    style={{
                      width: '100px', // Reduced width for add button
                      minWidth: '100px'
                    }}
                  >
                    <AddSlotButton
                      onAddSlot={handleAddSlot}
                      currentCount={visibleSlotCount}
                      maxCount={4}
                      onLoadPresetToAvailableSlot={loadPresetToAvailableSlot}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      {/* Control Buttons - Moved below slots */}
      {!isFullScreen && (
        <div className="flex justify-center items-center gap-2 mt-3">
          {/* Hide/Show Slots Button */}
          <Tooltip content={hideSlotsContent ? 'Show slots content' : 'Hide slots content'}>
            <button
              onClick={() => setHideSlotsContent(prev => !prev)}
              className={`group relative px-3 py-2 text-xs text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-all duration-150 ease-out font-mono cursor-pointer ${
                hideSlotsContent ? 'opacity-30 hover:opacity-100' : 'opacity-30 hover:opacity-100'
              }`}
            >
            <div className="absolute inset-0 bg-[var(--theme-glass-hover)]/30 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150"></div>
            <div className="relative flex items-center gap-2">
              <div className={`transform transition-transform duration-150 ease-out ${hideSlotsContent ? 'rotate-180' : 'rotate-0'}`}>
                <ChevronUp size={14} />
              </div>
              <span className="text-[10px] font-mono tracking-wider">
                {hideSlotsContent ? 'SHOW SLOTS' : 'HIDE SLOTS'}
              </span>
            </div>
            <div className="absolute inset-0 rounded-lg border border-[var(--theme-glass-border)]/0 group-hover:border-[var(--theme-glass-border)]/50 transition-colors duration-150"></div>
            </button>
          </Tooltip>

          {/* Hide/Show Videos Button (icon only) */}
          <Tooltip content={hideAllVideos ? 'Show videos' : 'Hide videos'}>
            <button
              onClick={() => setHideAllVideos(prev => !prev)}
              className="group relative p-2 text-xs text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-all duration-300 cursor-pointer opacity-30 hover:opacity-100"
            >
            <div className="absolute inset-0 bg-[var(--theme-glass-hover)]/30 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              {hideAllVideos ? <EyeOff size={14} /> : <Eye size={14} />}
            </div>
            <div className="absolute inset-0 rounded-lg border border-[var(--theme-glass-border)]/0 group-hover:border-[var(--theme-glass-border)]/50 transition-colors duration-300"></div>
            </button>
          </Tooltip>

          {/* Clear All Slots Button (icon only) */}
          <Tooltip content="Clear all slots">
            <button
              onClick={clearAllSlots}
              className="group relative p-2 text-xs text-[var(--theme-text-secondary)] hover:text-red-400 transition-all duration-300 cursor-pointer opacity-30 hover:opacity-100"
            >
            <div className="absolute inset-0 bg-[var(--theme-glass-hover)]/30 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <ListX size={14} />
            </div>
            <div className="absolute inset-0 rounded-lg border border-[var(--theme-glass-border)]/0 group-hover:border-red-400/50 transition-colors duration-300"></div>
            </button>
          </Tooltip>
        </div>
      )}

        {/* Center Buttons - Only show when playing - Hidden in full screen */}
        {!isFullScreen && (
          <div className="flex justify-center gap-3 mt-8 mb-10">
            <button
              onClick={() => setShowSaveDialog(true)}
              className="flex items-center gap-2 px-4 py-2 text-white/30 border border-white/20 rounded-sm hover:text-white/90 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-mono text-sm"
            >
              <div className="text-sm">💾</div>
              SAVE THE MIX
            </button>
          </div>
        )}

        {/* Footer - Hidden in full screen */}
        {!isFullScreen && (
        <footer className="p-10 pb-70 border-t border-theme">
          <div className="mb-4">
          <div className="text-center space-y-4">
            <div className="text-sm text-theme">VISANT LABS®</div>
              <div className="text-xs text-theme-secondary mt-2">
                YouTube Mixer - Experimental tool created by <span className="text-accent"><a href="/jaques-profile" target="_blank" rel="noopener noreferrer">Pedro Jaques</a></span>
              </div>
            </div>

            <div className="flex justify-center items-center mt-4 gap-6 text-xs">
              <Tooltip content="Home (New Tab)">
                <Link 
                  href="/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-theme-secondary hover:text-accent transition-colors font-mono cursor-pointer"
                >
                <TextButton
                  onClick={() => {}}
                  icon={<Home size={14} />}
                  variant="secondary"
                  size="medium"
                  className="hover:bg-transparent hover:border-transparent"
                >
                  STUDIO
                </TextButton>
                </Link>
              </Tooltip>
              <Tooltip content="Donate (New Tab)">
                <Link 
                  href="/donate" 
                  target="_blank"
                  rel="noopener noreferrer"
                >
                <TextButton
                  onClick={() => {}}
                  icon={<Coffee size={14} />}
                  variant="primary"
                  size="medium"
                  className="hover:bg-transparent hover:border-transparent hover:text-accent"
                >
                  DONATE
                </TextButton>
                </Link>
              </Tooltip>
              <Tooltip content="Creator Profile (New Tab)">
                <Link 
                  href="/jaques-profile" 
                  target="_blank"
                  rel="noopener noreferrer"
                  type="button"
                  className="flex items-center gap-2 text-theme-secondary hover:text-theme hover:border-theme transition-colors duration-200 font-mono cursor-pointer"
                >
                <TextButton
                  onClick={() => {}}
                  icon={<UserCheck size={14} />}
                  variant="secondary"
                  size="medium"
                  className="hover:bg-transparent hover:border-transparent hover:text-theme"
                >
                  CREATOR
                </TextButton>
                </Link>
              </Tooltip>
            </div>

            <div className="text-center pt-4">
              <div className="text-[10px] text-theme-secondary/60 font-mono mb-4">
                © 2025 VISANT LABS • EXPERIMENTAL TOOLS
              </div>
            </div>
          
          </div>
        </footer>
        )}

        {/* Dialogs */}
        <SaveMixDialog
          isOpen={showSaveDialog}
          newMixName={newMixName}
          newMixDescription={newMixDescription}
          isPublicMix={isPublicMix}
          isAnonymous={isAnonymous}
          loadingMixes={loadingMixes}
          newMixEmoji={newMixEmoji}
          onSetNewMixName={setNewMixName}
          onSetNewMixDescription={setNewMixDescription}
          onSetIsPublicMix={setIsPublicMix}
          onSetIsAnonymous={setIsAnonymous}
          onSetNewMixEmoji={setNewMixEmoji}
          onHandleSaveMix={handleSaveMix}
          onClose={() => {
            setShowSaveDialog(false)
            setNewMixName('')
            setNewMixDescription('')
            setNewMixEmoji('💿')
            setIsAnonymous(false)
          }}
        />

        <AuthDialog
          isOpen={showAuthDialog}
          onHandleLogin={handleLogin}
          onClose={() => setShowAuthDialog(false)}
        />

        <SlotPresetDialog
          isOpen={!!showSlotPresetDialog}
          player={showSlotPresetDialog?.player || null}
          slotPresetName={slotPresetName}
          loadingMixes={loadingMixes}
          onSetSlotPresetName={setSlotPresetName}
          onHandleSaveSlotPreset={handleSaveSlotPreset}
          onClose={() => {
            setShowSlotPresetDialog(null)
            setSlotPresetName('')
          }}
        />

        {/* Toast Notifications */}
        <ToastNotification
          toasts={toasts}
          onRemoveToast={removeToast}
        />

        {/* Changelog Dialog */}
        <ChangelogDialog
          isOpen={showChangelogDialog}
          onClose={() => setShowChangelogDialog(false)}
        />

        {/* Mobile Block Dialog */}
        <MobileBlockDialog
          isOpen={showMobileBlockDialog}
          onClose={() => setShowMobileBlockDialog(false)}
        />

        {/* Confirm Dialog */}
        {showConfirmDialog && (
          <ConfirmDialog
            isOpen={!!showConfirmDialog}
            title={showConfirmDialog.title}
            message={showConfirmDialog.message}
            variant={showConfirmDialog.variant || 'danger'}
            confirmText="Delete"
            cancelText="Cancel"
            onConfirm={showConfirmDialog.onConfirm}
            onCancel={() => setShowConfirmDialog(null)}
          />
        )}


        {/* Keyboard Help Dialog */}
        <KeyboardHelpDialog
          isOpen={showKeyboardHelp}
          onClose={() => setShowKeyboardHelp(false)}
        />

        {/* User Profile Dialog */}
        <UserProfileDialog
          isOpen={showUserProfile}
          userId={selectedUserId}
          userName={selectedUserName}
          onClose={() => {
            setShowUserProfile(false)
            setIsLoadingProfile(false)
          }}
          onLoadMix={loadExploreMix}
          profileCache={profileCache}
          setProfileCache={setProfileCache}
          isLoadingProfile={isLoadingProfile}
          setIsLoadingProfile={setIsLoadingProfile}
        />

        {/* Edit Profile Dialog */}
        <EditProfileDialog
          isOpen={showEditProfileDialog}
          currentProfile={currentProfile}
          loading={isLoadingProfileEdit}
          onHandleSave={handleUpdateProfile}
          onClose={() => {
            setShowEditProfileDialog(false)
            setIsLoadingProfileEdit(false)
          }}
          userMixes={userMixes}
          onLoadMix={loadUserMix}
        />

      </div>

      {/* Master Controls Bar - Always visible */}
      <MasterControlsBar
        isGlobalPlaying={isGlobalPlaying}
        onToggleGlobalPlay={toggleGlobalPlayWithFade}
        hideAllVideos={hideAllVideos}
        onToggleAllVideosVisibility={() => setHideAllVideos(prev => !prev)}
        globalVolume={globalVolume}
        onGlobalVolumeChange={setGlobalVolume}
          onClearAllSlots={clearAllSlots}
          onToggleVinyl={toggleVinyl}
          currentMixName={currentMix.name}
          currentMixCreator={currentMix.creator}
          onLikeMix={currentMix.id ? handleLikeCurrentMix : undefined}
          isMixLiked={currentMix.isLiked}
        onPlaylistNext={handlePlaylistNext}
        onPlaylistPrevious={handlePlaylistPrevious}
        onTogglePlaylistShuffle={togglePlaylistShuffle}
        playlistShuffle={playlistShuffle}
        players={players}
        hideAllPanels={hideAllPanels}
        onToggleAllPanels={() => setHideAllPanels(prev => !prev)}
        backgroundVideoEnabled={backgroundVideoEnabled}
        onToggleBackgroundVideo={() => setBackgroundVideoEnabled(prev => !prev)}
        isControlsVisible={isControlsVisible}
        onToggleControlsVisibility={() => setIsControlsVisible(prev => !prev)}
        isFullScreen={isFullScreen}
        onToggleFullScreen={() => setIsFullScreen(prev => !prev)}
        onCopyMix={handleCopyMix}
        onPasteMix={handlePasteMix}
        hasActiveMix={players.some(p => p.url || p.fileName)}
      />

    </div>
  )
}

