import { MediaPlayer } from '@/contexts/MixerContext'

// Function to fetch playlist information from YouTube API
export const fetchPlaylistInfo = async (playlistId: string): Promise<{title: string, videoCount: number, videos: Array<{id: string, title: string}>}> => {
  try {
    // Using oEmbed API for playlist info (limited but works without API key)
    const response = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/playlist?list=${playlistId}&format=json`)
    if (response.ok) {
      const data = await response.json()
      return {
        title: data.title || `Playlist ${playlistId.substring(0, 8)}...`,
        videoCount: 0, // oEmbed doesn't provide video count
        videos: [] // Would need YouTube Data API for full video list
      }
    }
  } catch (error) {
    console.error('Error fetching playlist info:', error)
  }
  return {
    title: `Playlist ${playlistId.substring(0, 8)}...`,
    videoCount: 0,
    videos: []
  }
}

// Function to fetch video title from YouTube API
export const fetchVideoTitle = async (videoId: string): Promise<string> => {
  try {
    const response = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`)
    if (response.ok) {
      const data = await response.json()
      return data.title || `Video ${videoId.substring(0, 8)}...`
    }
  } catch (error) {
    console.error('Error fetching video title:', error)
  }
  return `Video ${videoId.substring(0, 8)}...`
}

// Get default slots configuration
export const getDefaultSlots = (): MediaPlayer[] => [
  { id: 'slot-1', url: '', title: 'Slot 1', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' as const, fileName: undefined, videoTitle: undefined },
  { id: 'slot-2', url: '', title: 'Slot 2', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' as const, fileName: undefined, videoTitle: undefined },
  { id: 'slot-3', url: '', title: 'Slot 3', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' as const, fileName: undefined, videoTitle: undefined },
  { id: 'slot-4', url: '', title: 'Slot 4', volume: 50, isPlaying: false, isLooping: false, videoId: '', type: 'youtube' as const, fileName: undefined, videoTitle: undefined }
]

// Grid layout utility
export const getGridLayout = (count: number): string => {
  switch (count) {
    case 1: return 'grid-cols-1'
    case 2: return 'grid-cols-2'
    case 3: return 'grid-cols-2 md:grid-cols-3'
    case 4: return 'grid-cols-2 md:grid-cols-4'
    default: return 'grid-cols-2 md:grid-cols-4'
  }
}

