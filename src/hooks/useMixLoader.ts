'use client'

import { useCallback } from 'react'
import { type Mix, mixService } from '@/lib/supabase'
import { type MediaPlayer } from '@/contexts/MixerContext'

interface UseMixLoaderProps {
  isYouTubeAPILoaded: boolean
  currentMixId: string
  getDefaultSlots: () => MediaPlayer[]
  setPlayers: (players: MediaPlayer[] | ((prev: MediaPlayer[]) => MediaPlayer[])) => void
  setGlobalVolume: (volume: number) => void
  setIsGlobalPlaying: (playing: boolean) => void
  setCurrentMixFromData: (mix: Mix | null) => void
  stopAllCurrentPlayers: () => void
  createYouTubePlayer: (player: MediaPlayer) => void
  createPlaylistPlayer: (player: MediaPlayer) => void
  getYouTubeVideoId: (url: string) => string | null
  audioRefs: React.MutableRefObject<Record<string, HTMLAudioElement>>
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void
}

export const useMixLoader = (props: UseMixLoaderProps) => {
  const {
    isYouTubeAPILoaded,
    currentMixId,
    getDefaultSlots,
    setPlayers,
    setGlobalVolume,
    setIsGlobalPlaying,
    setCurrentMixFromData,
    stopAllCurrentPlayers,
    createYouTubePlayer,
    createPlaylistPlayer,
    getYouTubeVideoId,
    audioRefs,
    showToast
  } = props

  const loadMix = useCallback(async (
    mix: Mix,
    options: { incrementPlays?: boolean } = {}
  ) => {
    try {
      if (!isYouTubeAPILoaded) {
        showToast('Loading YouTube API, please wait...', 'info')
        return
      }

      if (currentMixId === mix.id) {
        showToast(`"${mix.name}" is already loaded!`, 'info')
        return
      }

      console.log('🔄 [LOAD_MIX] Starting to load mix:', mix.name)

      // Step 1: Stop all current players and clear refs
      stopAllCurrentPlayers()
      
      // Step 2: Immediately clear the state with empty players
      const emptyPlayers = getDefaultSlots()
      setPlayers(emptyPlayers)
      console.log('🧹 [LOAD_MIX] Cleared all slots to empty state')
      
      // Step 3: Wait for cleanup to complete and state to update
      await new Promise(resolve => setTimeout(resolve, 200))

      // Step 4: Atomic update mix metadata
      setCurrentMixFromData(mix)

      // Step 5: Increment play count for public mixes
      if (options.incrementPlays && mix.is_public) {
        mixService.incrementPlays(mix.id).catch(console.log)
      }

      // Step 6: Prepare new players configuration
      const isSlotPreset = mix.config.isSlotPreset && mix.config.players.length === 1
      const newPlayers = [...emptyPlayers] // Create a fresh copy
      
      const mapPlayer = (savedPlayer: Partial<MediaPlayer>, basePlayer: MediaPlayer) => ({
        ...basePlayer, // Start with the base empty player
        url: savedPlayer.url || '',
        title: savedPlayer.title || savedPlayer.videoTitle || basePlayer.title,
        volume: savedPlayer.volume ?? 50,
        isPlaying: false, // Will be set to true after players are created
        isLooping: savedPlayer.isLooping ?? false,
        type: savedPlayer.type || 'youtube',
        fileName: savedPlayer.fileName,
        videoId: savedPlayer.videoId || (savedPlayer.type === 'youtube' && savedPlayer.url ? getYouTubeVideoId(savedPlayer.url) || '' : ''),
        videoTitle: savedPlayer.videoTitle,
        isPlaylist: savedPlayer.isPlaylist || false,
        playlistId: savedPlayer.playlistId,
        playlistTitle: savedPlayer.playlistTitle,
        playlistVideos: savedPlayer.playlistVideos || [],
        currentPlaylistIndex: savedPlayer.currentPlaylistIndex || 0
      } as MediaPlayer)

      if (isSlotPreset) {
        const idx = newPlayers.findIndex(p => !p.url && !p.fileName)
        const targetIdx = idx >= 0 ? idx : 0
        newPlayers[targetIdx] = mapPlayer(mix.config.players[0], newPlayers[targetIdx])
      } else {
        mix.config.players.forEach((savedPlayer, index) => {
          if (index < newPlayers.length) {
            newPlayers[index] = mapPlayer(savedPlayer, newPlayers[index])
          }
        })
      }

      // Step 7: Update state with new players
      setPlayers(newPlayers)
      setGlobalVolume(mix.config.globalVolume || 50)
      console.log('✅ [LOAD_MIX] Set new players configuration')

      // Step 8: Create YouTube players with proper timing
      setTimeout(() => {
        console.log('🎬 [LOAD_MIX] Creating YouTube players...')
        newPlayers.forEach((player, index) => {
          if (player.url && player.type === 'youtube') {
            setTimeout(() => {
              console.log(`🎥 [LOAD_MIX] Creating player for ${player.id}`)
              player.isPlaylist ? createPlaylistPlayer(player) : createYouTubePlayer(player)
            }, index * 200) // Increased delay between players
          }
        })
        
        // Step 9: Start playing after all players are created
        setTimeout(() => {
          console.log('▶️ [LOAD_MIX] Starting playback')
          setIsGlobalPlaying(true)
          newPlayers.forEach(player => {
            if (player.fileName && audioRefs.current[player.id]) {
              audioRefs.current[player.id].play().catch(console.log)
            }
          })
        }, newPlayers.filter(p => p.url && p.type === 'youtube').length * 200 + 500)
      }, 400) // Increased initial delay

      showToast(`${mix.config.isSlotPreset ? 'Preset' : 'Mix'} "${mix.name}" loaded! 🎵`, 'success')
    } catch (error) {
      console.error('Error loading mix:', error)
      showToast('Error loading mix', 'error')
    }
  }, [
    isYouTubeAPILoaded,
    currentMixId,
    stopAllCurrentPlayers,
    getDefaultSlots,
    setCurrentMixFromData,
    setPlayers,
    setGlobalVolume,
    setIsGlobalPlaying,
    createYouTubePlayer,
    createPlaylistPlayer,
    getYouTubeVideoId,
    audioRefs,
    showToast
  ])

  return { loadMix }
}

