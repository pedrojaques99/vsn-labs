// YouTube API type declarations
export interface YouTubePlayer {
  setVolume: (volume: number) => void
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  getPlayerState: () => number
  getCurrentTime: () => number
  getDuration: () => number
  getIframe?: () => HTMLIFrameElement
  destroy: () => void
  playVideoAt?: (index: number) => void
  getPlaylistIndex?: () => number
  getPlaylist?: () => string[]
  setPlaybackRate?: (rate: number) => void
}

declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        config: {
          height: string | number
          width: string | number
          videoId?: string
          playerVars?: {
            autoplay?: number
            controls?: number
            disablekb?: number
            fs?: number
            modestbranding?: number
            rel?: number
            iv_load_policy?: number
            cc_load_policy?: number
            playsinline?: number
            origin?: string
            enablejsapi?: number
            widget_referrer?: string
            list?: string
            listType?: string
            mute?: number
            quality?: string
            vq?: string
          }
          events?: {
            onStateChange?: (event: { data: number; target: YouTubePlayer }) => void
            onReady?: (event: { target: YouTubePlayer }) => void
            onError?: (event: { data: number }) => void
          }
        }
      ) => YouTubePlayer
      PlayerState: {
        UNSTARTED: number
        ENDED: number
        PLAYING: number
        PAUSED: number
        BUFFERING: number
        CUED: number
      }
      ready: (callback: () => void) => void
    }
  }
}

export {}
