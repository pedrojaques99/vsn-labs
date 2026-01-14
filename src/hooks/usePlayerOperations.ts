'use client'

import { useCallback } from 'react'
import { MediaPlayer, YouTubePlayer } from '@/contexts/MixerContext'
import { fetchVideoTitle, fetchPlaylistInfo } from '@/utils/youtubeUtils'

interface UsePlayerOperationsOptions {
  players: MediaPlayer[]
  setPlayers: React.Dispatch<React.SetStateAction<MediaPlayer[]>>
  playerRefs: React.MutableRefObject<Record<string, YouTubePlayer>>
  audioRefs: React.MutableRefObject<Record<string, HTMLAudioElement>>
  isYouTubeAPILoaded: boolean
  setIsGlobalPlaying: (playing: boolean) => void
  backgroundVideoEnabled: boolean
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void
  clearPlayerRefs: (slotId?: string) => void
  getYouTubeVideoId: (url: string) => string | null
  getYouTubePlaylistId: (url: string) => string | null
  isYouTubePlaylist: (url: string) => boolean
  isValidYouTubeUrl: (url: string) => boolean
  isApiReady: (apiLoaded: boolean, showToast?: (message: string, type?: string) => void) => boolean
}

export const usePlayerOperations = ({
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
  isApiReady
}: UsePlayerOperationsOptions) => {

  // Helper function to sync background player for slot 1
  const syncBackgroundPlayer = useCallback((action: 'playVideo' | 'pauseVideo' | 'seekTo', args?: [number, boolean]) => {
    if (!backgroundVideoEnabled) return
    
    // Check if background player reference exists
    const backgroundPlayerRef = playerRefs.current['background-slot-1' as keyof typeof playerRefs.current]
    if (!backgroundPlayerRef) {
      console.log('Background player reference not found, skipping sync')
      return
    }
    
    const backgroundElement = document.getElementById('background-slot-1')
    if (backgroundElement && backgroundElement.querySelector('iframe')) {
      const backgroundIframe = backgroundElement.querySelector('iframe') as HTMLIFrameElement
      if (backgroundIframe && backgroundIframe.contentWindow) {
        try {
          const message = args 
            ? { event: 'command', func: action, args }
            : { event: 'command', func: action }
          backgroundIframe.contentWindow.postMessage(JSON.stringify(message), '*')
        } catch (error) {
          console.warn(`Could not sync background player ${action}:`, error)
        }
      }
    }
  }, [backgroundVideoEnabled, playerRefs])

  // Create YouTube player
  const createYouTubePlayer = useCallback((player: MediaPlayer, retryCount = 0) => {
    // Skip if player doesn't have a URL or videoId
    if (!player.url && !player.videoId) {
      console.log(`Skipping player ${player.id} - no URL or videoId`)
      return
    }

    const container = document.getElementById(player.id)
    if (!container) {
      if (retryCount < 3) {
        console.log(`DOM element ${player.id} not found, retrying... (${retryCount + 1}/3)`)
        setTimeout(() => createYouTubePlayer(player, retryCount + 1), 1000)
      } else {
        console.log(`DOM element ${player.id} not found after ${retryCount + 1} attempts`)
      }
      return
    }

    // Clear existing content
    container.innerHTML = ''

    // For slot-1, add a small delay to ensure background cleanup is complete
    const createPlayer = () => {
      try {
        // Special handling for background player
        const isBackgroundPlayer = player.id === 'background-slot-1'
        
        new window.YT.Player(player.id, {
          height: '100%',
          width: '100%',
          videoId: player.videoId,
          playerVars: {
            autoplay: 1, // Enable autoplay - will be handled by browser policies
            controls: 0, // Hide native YouTube controls
            disablekb: 1, // Disable keyboard controls
            fs: 0, // Hide fullscreen button
            modestbranding: 1,
            rel: 0, // Hide related videos
            iv_load_policy: 3, // Hide video annotations
            cc_load_policy: 0, // Hide closed captions
            playsinline: 1,
            origin: window.location.origin,
            enablejsapi: 1,
            widget_referrer: window.location.origin,
            // Additional restrictions for background player
            ...(isBackgroundPlayer && {
              showinfo: 0, // Hide video info
              start: 0, // Start from beginning
              end: 0, // Play indefinitely
              loop: 1, // Loop the video
              playlist: player.videoId // Required for loop to work
            })
          },
          events: {
            onReady: (event: { target: YouTubePlayer }) => {
              console.log(`YouTube player ${player.id} is ready`)
              playerRefs.current[player.id] = event.target as YouTubePlayer
              
              // Wait a bit before making API calls to ensure player is fully ready
              setTimeout(() => {
                try {
                  event.target.setVolume(player.volume)
                  
                  // Apply playback rate if set
                  if (player.playbackRate && player.playbackRate !== 1) {
                    const youtubePlayer = event.target as unknown as { setPlaybackRate?: (rate: number) => void }
                    if (youtubePlayer.setPlaybackRate) {
                      youtubePlayer.setPlaybackRate(player.playbackRate)
                    }
                  }
                  
                  // Get video duration when ready - try multiple times as it might not be available immediately
                  const getDurationWithRetry = (retryCount = 0) => {
                    const duration = (event.target as unknown as { getDuration: () => number }).getDuration()
                    if (duration && duration > 0) {
                      setPlayers(prev => 
                        prev.map(p => 
                          p.id === player.id ? { ...p, duration } : p
                        )
                      )
                    } else if (retryCount < 5) {
                      // Retry getting duration after a short delay
                      setTimeout(() => getDurationWithRetry(retryCount + 1), 500)
                    }
                  }
                  getDurationWithRetry()
                  
                  // Always try to play - let browser handle autoplay policies
                  try {
                    event.target.playVideo()
                  } catch (error) {
                    console.log(`Autoplay prevented for player ${player.id}:`, error)
                    // Mark as ready but not playing - user will need to click to start
                    setPlayers(prev => 
                      prev.map(p => 
                        p.id === player.id ? { ...p, isPlaying: false } : p
                      )
                    )
                  }
                } catch (error) {
                  console.warn(`Error in onReady for player ${player.id}:`, error)
                }
              }, 200) // Wait 200ms before making API calls
            },
            onStateChange: (event: { data: number; target: { seekTo: (seconds: number) => void; playVideo: () => void } }) => {
              const playerState = event.data
              if (playerState === window.YT.PlayerState.PLAYING) {
                setPlayers(prev => 
                  prev.map(p => 
                    p.id === player.id ? { ...p, isPlaying: true } : p
                  )
                )
              } else if (playerState === window.YT.PlayerState.PAUSED) {
                setPlayers(prev => 
                  prev.map(p => 
                    p.id === player.id ? { ...p, isPlaying: false } : p
                  )
                )
              } else if (playerState === window.YT.PlayerState.ENDED) {
                // Video ended - check if should loop
                setPlayers(prev => {
                  const currentPlayer = prev.find(p => p.id === player.id)
                  if (currentPlayer?.isLooping) {
                    // If looping is enabled, restart the video
                    setTimeout(() => {
                      event.target.seekTo(0)
                      event.target.playVideo()
                    }, 100)
                    // Keep isPlaying true for looped videos
                    return prev.map(p => 
                      p.id === player.id ? { ...p, isPlaying: true } : p
                    )
                  } else {
                    // Mark as not playing
                    return prev.map(p => 
                      p.id === player.id ? { ...p, isPlaying: false } : p
                    )
                  }
                })
              }
            }
          }
        })
      } catch (error) {
        console.error('Error creating YouTube player:', error)
        showToast('Error creating YouTube player', 'error')
      }
    }

    // For slot-1, delay player creation to ensure background cleanup
    if (player.id === 'slot-1') {
      setTimeout(createPlayer, 150) // Slightly longer delay for slot-1
    } else {
      createPlayer()
    }

    // Create synchronized background player for slot 1
    if (player.id === 'slot-1' && backgroundVideoEnabled) {
      const backgroundElement = document.getElementById('background-slot-1')
      if (backgroundElement) {
        // Clear existing background player if any
        const existingBackgroundPlayer = playerRefs.current['background-slot-1' as keyof typeof playerRefs.current]
        if (existingBackgroundPlayer) {
          try {
            existingBackgroundPlayer.destroy()
          } catch (error) {
            console.log('Error destroying existing background player:', error)
          }
          delete playerRefs.current['background-slot-1' as keyof typeof playerRefs.current]
        }
        
        // Clear DOM element
        backgroundElement.innerHTML = ''
        
        // Add small delay to ensure cleanup is complete
        setTimeout(() => {
          try {
            // Create background player with same configuration as main player
            const backgroundPlayer = new window.YT.Player('background-slot-1', {
              height: '100%',
              width: '100%',
              videoId: player.videoId,
              playerVars: {
                autoplay: 1,  // Auto-play background video
                controls: 0,
                disablekb: 1,
                fs: 0,
                modestbranding: 1,
                rel: 0, // Hide related videos
                iv_load_policy: 3,
                cc_load_policy: 0,
                playsinline: 1,
                mute: 1,  // Mute background video
                quality: 'small',  // Minimum quality
                vq: 'small',  // Video quality small
                origin: window.location.origin, // Add origin to reduce postMessage warnings
                enablejsapi: 1,
                widget_referrer: window.location.origin
              },
              events: {
                onReady: () => {
                  // Auto-play background video
                  console.log('Background player ready, auto-playing')
                },
                onError: (event: { data?: unknown }) => {
                  console.warn('Background player error:', (event as { data?: unknown })?.data)
                  // Clear the background on error to prevent stuck state
                  backgroundElement.innerHTML = ''
                }
              }
            })
            
            // Store background player reference for sync operations
            playerRefs.current['background-slot-1' as keyof typeof playerRefs.current] = backgroundPlayer as YouTubePlayer
          } catch (error) {
            console.warn('Could not create background player:', error)
          }
        }, 100) // Small delay to ensure cleanup
      }
    }
  }, [playerRefs, setPlayers, backgroundVideoEnabled, showToast])

  // Create playlist player
  const createPlaylistPlayer = useCallback((player: MediaPlayer) => {
    if (!player.playlistId || !isYouTubeAPILoaded) return

    const container = document.getElementById(player.id)
    if (!container) return

    container.innerHTML = ''

    try {
      new window.YT.Player(player.id, {
        height: '100%',
        width: '100%',
        playerVars: {
          listType: 'playlist',
          list: player.playlistId,
          autoplay: 1,
          controls: 0, // Hide native YouTube controls
          disablekb: 1, // Disable keyboard controls
          fs: 0, // Hide fullscreen button
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3, // Hide video annotations
          cc_load_policy: 0, // Hide closed captions
          playsinline: 1,
          origin: window.location.origin,
          enablejsapi: 1,
          widget_referrer: window.location.origin
        },
        events: {
          onReady: (event: { target: YouTubePlayer }) => {
            playerRefs.current[player.id] = event.target as YouTubePlayer
            event.target.setVolume(player.volume)
            
            // Apply playback rate if set
            if (player.playbackRate && player.playbackRate !== 1) {
              const youtubePlayer = event.target as unknown as { setPlaybackRate?: (rate: number) => void }
              if (youtubePlayer.setPlaybackRate) {
                youtubePlayer.setPlaybackRate(player.playbackRate)
              }
            }
            
            // Get video duration when ready - try multiple times as it might not be available immediately
            const getDurationWithRetry = (retryCount = 0) => {
              const duration = (event.target as unknown as { getDuration: () => number }).getDuration()
              if (duration && duration > 0) {
                setPlayers(prev => 
                  prev.map(p => 
                    p.id === player.id ? { ...p, duration } : p
                  )
                )
              } else if (retryCount < 5) {
                // Retry getting duration after a short delay
                setTimeout(() => getDurationWithRetry(retryCount + 1), 500)
              }
            }
            getDurationWithRetry()
            
            // Always try to play - let browser handle autoplay policies
            try {
              event.target.playVideo()
            } catch (error) {
              console.log(`Autoplay prevented for playlist player ${player.id}:`, error)
              // Mark as ready but not playing - user will need to click to start
              setPlayers(prev => 
                prev.map(p => 
                  p.id === player.id ? { ...p, isPlaying: false } : p
                )
              )
            }
          },
          onStateChange: (event: { data: number; target: { seekTo: (seconds: number) => void; playVideo: () => void } }) => {
            const playerState = event.data
            if (playerState === window.YT.PlayerState.PLAYING) {
              setPlayers(prev => 
                prev.map(p => 
                  p.id === player.id ? { ...p, isPlaying: true } : p
                )
              )
            } else if (playerState === window.YT.PlayerState.PAUSED) {
              setPlayers(prev => 
                prev.map(p => 
                  p.id === player.id ? { ...p, isPlaying: false } : p
                )
              )
            } else if (playerState === window.YT.PlayerState.ENDED) {
              // Playlist video ended - automatically play next in playlist
              // YouTube API handles this automatically for playlists
              setPlayers(prev => 
                prev.map(p => 
                  p.id === player.id ? { ...p, isPlaying: false } : p
                )
              )
            }
          }
        }
      })
    } catch (error) {
      console.error('Error creating playlist player:', error)
      showToast('Error creating playlist player', 'error')
    }
  }, [playerRefs, setPlayers, isYouTubeAPILoaded, showToast])

  // Update slot
  const updateSlot = useCallback(async (slotId: string, url: string, shouldLoop: boolean = false) => {
    console.log('🔄 [UPDATE_SLOT] Called with:', slotId, url)
    if (!url.trim()) {
      console.log('🔄 [UPDATE_SLOT] Empty URL, clearing slot')
      // Clear only the specific slot without affecting others
      clearPlayerRefs(slotId)
      setPlayers(prev => {
        const updated = prev.map(p => 
          p.id === slotId ? { 
            ...p, 
            url: '', 
            videoId: '', 
            isPlaying: false, 
            type: 'youtube' as const, 
            fileName: undefined, 
            videoTitle: undefined,
            currentTime: undefined,
            duration: undefined,
            // Reset playlist properties
            isPlaylist: false,
            playlistId: undefined,
            playlistTitle: undefined,
            playlistVideos: [],
            currentPlaylistIndex: 0
          } : p
        )
        return updated
      })
      return
    }

    console.log('🔄 [UPDATE_SLOT] Validating YouTube URL:', url)
    if (!isValidYouTubeUrl(url)) {
      console.log('🔄 [UPDATE_SLOT] Invalid YouTube URL:', url)
      showToast('Please enter a valid YouTube URL', 'error')
      return
    }
    console.log('🔄 [UPDATE_SLOT] Valid YouTube URL, proceeding...')

    if (!isApiReady(isYouTubeAPILoaded, showToast as (message: string, type?: string) => void)) {
      return
    }

    // Check if URL is already being used in another slot
    const videoId = getYouTubeVideoId(url)
    const playlistId = getYouTubePlaylistId(url)
    
    const existingPlayer = players.find(p => 
      p.id !== slotId && (
        p.url === url || 
        (videoId && p.videoId === videoId) ||
        (playlistId && p.playlistId === playlistId)
      )
    )
    
    if (existingPlayer) {
      showToast('This URL is already playing in another slot', 'error')
      return
    }

    // Clear the slot first
    clearPlayerRefs(slotId)

    if (isYouTubePlaylist(url)) {
      // Handle playlist
      const playlistInfo = await fetchPlaylistInfo(playlistId!)
      
      const updatedPlayer = {
        id: slotId,
        url,
        videoId: '', // Required by MediaPlayer type
        playlistId: playlistId || undefined, // Convert null to undefined
        playlistTitle: playlistInfo.title,
        playlistVideos: playlistInfo.videos,
        currentPlaylistIndex: 0,
        isPlaylist: true,
        isPlaying: false,
        type: 'youtube' as const,
        fileName: undefined,
        title: `Slot ${slotId.split('-')[1]}`,
        volume: 50,
        isLooping: shouldLoop
      }

      setPlayers(prev => {
        const updated = prev.map(p => 
          p.id === slotId ? { 
            ...p, 
            url, 
            playlistId: playlistId || undefined, // Convert null to undefined
            playlistTitle: playlistInfo.title,
            playlistVideos: playlistInfo.videos,
            currentPlaylistIndex: 0,
            isPlaylist: true,
            isPlaying: true, 
            type: 'youtube' as const, 
            fileName: undefined,
            isLooping: shouldLoop
          } : p
        )
        return updated
      })

      setTimeout(() => {
        createPlaylistPlayer(updatedPlayer)
      }, 200)
    } else {
      // Handle single video
      const videoId = getYouTubeVideoId(url)
      if (!videoId) {
        showToast('Could not extract video ID from URL', 'error')
        return
      }

      const videoTitle = await fetchVideoTitle(videoId)

      const updatedPlayer = { 
        id: slotId, 
        url, 
        videoId, 
        videoTitle, 
        isPlaying: false, 
        type: 'youtube' as const, 
        fileName: undefined,
        title: `Slot ${slotId.split('-')[1]}`,
        volume: 50,
        isLooping: shouldLoop
      }

      setPlayers(prev => {
        const updated = prev.map(p => 
          p.id === slotId ? { ...p, url, videoId, isPlaying: true, type: 'youtube' as const, fileName: undefined, videoTitle, isLooping: shouldLoop } : p
        )
        return updated
      })

      setTimeout(() => {
        createYouTubePlayer(updatedPlayer)
      }, 200)
    }
  }, [isValidYouTubeUrl, isApiReady, getYouTubeVideoId, getYouTubePlaylistId, isYouTubePlaylist, players, clearPlayerRefs, setPlayers, showToast, createYouTubePlayer, createPlaylistPlayer])

  // Clear slot
  const clearSlot = useCallback((slotId: string) => {
    console.log('🗑️ [CLEAR_SLOT] Clearing slot:', slotId)
    
    // Stop the specific player before clearing
    const currentPlayer = players.find(p => p.id === slotId)
    if (currentPlayer?.isPlaying) {
      if (currentPlayer.type === 'youtube' && playerRefs.current[slotId]) {
        try {
          playerRefs.current[slotId].pauseVideo()
        } catch (error) {
          console.warn('Error pausing YouTube player:', error)
        }
      } else if (currentPlayer.type === 'audio' && audioRefs.current[slotId]) {
        try {
          audioRefs.current[slotId].pause()
        } catch (error) {
          console.warn('Error pausing audio player:', error)
        }
      }
    }
    
    // Special handling for slot 1 - clear background video
    if (slotId === 'slot-1') {
      try {
        const backgroundElement = document.getElementById('background-slot-1')
        if (backgroundElement) {
          // Clear the background element completely
          backgroundElement.innerHTML = ''
          console.log('Cleared background video for slot 1')
        }
      } catch (error) {
        console.warn('Error clearing background video:', error)
      }
    }
    
    // Clear the player references immediately
    clearPlayerRefs(slotId)
    
    // Update the player state to empty
    setPlayers(prev => 
      prev.map(p => 
        p.id === slotId ? { 
          ...p, 
          url: '', 
          videoId: '', 
          isPlaying: false, 
          type: 'youtube' as const, 
          fileName: undefined, 
          videoTitle: undefined, 
          currentTime: undefined, 
          duration: undefined,
          // Reset playlist properties
          isPlaylist: false,
          playlistId: undefined,
          playlistTitle: undefined,
          playlistVideos: [],
          currentPlaylistIndex: 0
        } : p
      )
    )
    
    // Check if any other players are still playing after clearing this slot
    const hasAnyContent = players.some(p => p.id !== slotId && (p.url || p.fileName))
    if (!hasAnyContent) {
      setIsGlobalPlaying(false)
    }
  }, [players, playerRefs, audioRefs, clearPlayerRefs, setPlayers, setIsGlobalPlaying])

  // Seek to time
  const seekTo = useCallback((playerId: string, time: number) => {
    const currentPlayer = players.find(p => p.id === playerId)
    if (!currentPlayer) return

    if (currentPlayer.type === 'youtube' && playerRefs.current[playerId]) {
      const player = playerRefs.current[playerId] as { seekTo?: (time: number, allowSeekAhead: boolean) => void }
      if (player.seekTo) {
        player.seekTo(time, true)
        
        // Sync background player for slot 1
        if (playerId === 'slot-1') {
          syncBackgroundPlayer('seekTo', [time, true])
        }
      }
    } else if (currentPlayer.type === 'audio' && audioRefs.current[playerId]) {
      const audio = audioRefs.current[playerId]
      audio.currentTime = time
      
      // Update current time immediately
      setPlayers(prev => 
        prev.map(p => 
          p.id === playerId ? { ...p, currentTime: time } : p
        )
      )
      return
    }
  }, [players, playerRefs, audioRefs, syncBackgroundPlayer, setPlayers])

  // Wait for DOM elements to be ready
  const waitForDOMElements = useCallback(async (elementIds: string[]): Promise<void> => {
    return new Promise((resolve) => {
      let attempts = 0
      const maxAttempts = 50 // 5 seconds max
      
      const checkElements = () => {
        const allReady = elementIds.every(id => document.getElementById(id))
        
        if (allReady || attempts >= maxAttempts) {
          resolve()
        } else {
          attempts++
          setTimeout(checkElements, 100)
        }
      }
      checkElements()
    })
  }, [])

  return {
    createYouTubePlayer,
    createPlaylistPlayer,
    updateSlot,
    clearSlot,
    seekTo,
    syncBackgroundPlayer,
    waitForDOMElements
  }
}

export default usePlayerOperations
