'use client'

import { useState, useEffect, useRef } from 'react'
import { Eye, EyeOff, Play, Pause, ListX, Heart, SkipBack, SkipForward, Shuffle, Monitor, ChevronDown, Settings, VideoOff, Maximize, Copy, Clipboard } from 'lucide-react'
import { MasterButton } from '@/components/shared'
import { VolumeSlider } from '@/components/shared'
import VinylPlayer from './VinylPlayer'
import Tooltip from './Tooltip'

interface MasterControlsBarProps {
  isGlobalPlaying: boolean
  onToggleGlobalPlay: () => void
  hideAllVideos: boolean
  onToggleAllVideosVisibility: () => void
  globalVolume: number
  onGlobalVolumeChange: (volume: number) => void
  onClearAllSlots: () => void
  onToggleVinyl: () => void
  currentMixName?: string
  currentMixCreator?: string
  onLikeMix?: () => void
  isMixLiked?: boolean
  // Playlist controls
  onPlaylistNext?: (playerId: string) => void
  onPlaylistPrevious?: (playerId: string) => void
  onTogglePlaylistShuffle?: (playerId: string) => void
  playlistShuffle?: { [key: string]: boolean }
  players?: Array<{ id: string; isPlaylist?: boolean; isPlaying: boolean }>
  // Background and panel controls
  hideAllPanels?: boolean
  onToggleAllPanels?: () => void
  // Background video controls
  backgroundVideoEnabled?: boolean
  onToggleBackgroundVideo?: () => void
  // Controls visibility
  isControlsVisible?: boolean
  onToggleControlsVisibility?: () => void
  // Full screen mode
  isFullScreen?: boolean
  onToggleFullScreen?: () => void
  // Copy/Paste mix controls
  onCopyMix?: () => void
  onPasteMix?: () => void
  hasActiveMix?: boolean
}

export default function MasterControlsBar({
  isGlobalPlaying,
  onToggleGlobalPlay,
  hideAllVideos,
  onToggleAllVideosVisibility,
  globalVolume,
  onGlobalVolumeChange,
  onClearAllSlots,
  onToggleVinyl,
  currentMixName,
  currentMixCreator,
  onLikeMix,
  isMixLiked,
  onPlaylistNext,
  onPlaylistPrevious,
  onTogglePlaylistShuffle,
  playlistShuffle,
  players,
  hideAllPanels,
  onToggleAllPanels,
  backgroundVideoEnabled = true,
  onToggleBackgroundVideo,
  isControlsVisible = true,
  onToggleControlsVisibility,
  isFullScreen = false,
  onToggleFullScreen,
  onCopyMix,
  onPasteMix,
  hasActiveMix = false
}: MasterControlsBarProps) {
  // Find the currently playing playlist
  const activePlaylist = players?.find(player => player.isPlaylist === true && player.isPlaying)
  const isPlaylistActive = !!activePlaylist
  const playlistShuffleState = activePlaylist ? (playlistShuffle?.[activePlaylist.id] || false) : false
  
  // System menu state
  const [showSystemMenu, setShowSystemMenu] = useState(false)
  const systemMenuRef = useRef<HTMLDivElement>(null)
  
  // Hover state for show/hide button
  const [isHovering, setIsHovering] = useState(false)
  const [isButtonHovering, setIsButtonHovering] = useState(false)
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (systemMenuRef.current && !systemMenuRef.current.contains(event.target as Node)) {
        setShowSystemMenu(false)
      }
    }
    
    if (showSystemMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showSystemMenu])

  // Smart hover management with delay
  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current)
      hoverTimeoutRef.current = null
    }
    setIsHovering(true)
  }

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      if (!isButtonHovering) {
        setIsHovering(false)
      }
    }, 500) // 500ms delay before hiding
  }

  const handleButtonMouseEnter = () => {
    setIsButtonHovering(true)
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current)
      hoverTimeoutRef.current = null
    }
  }

  const handleButtonMouseLeave = () => {
    setIsButtonHovering(false)
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovering(false)
    }, 300) // 300ms delay when leaving button
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current)
      }
    }
  }, [])
  
  return (
    <>
      {/* Hide/Show Controls Button - Only visible on hover when expanded, always visible when collapsed */}
      <div className={`fixed left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
        isControlsVisible ? 'bottom-20' : 'bottom-4'
      } ${
        isControlsVisible 
          ? (isHovering || isButtonHovering) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
          : 'opacity-100 translate-y-0' // Always visible when collapsed
      }`}>
        <Tooltip content={isControlsVisible ? 'Hide controls' : 'Show controls'}>
          <button
            onClick={onToggleControlsVisibility}
            onMouseEnter={handleButtonMouseEnter}
            onMouseLeave={handleButtonMouseLeave}
            className="group relative px-3 py-2 text-xs text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-all duration-300 font-mono cursor-pointer"
          >
          {/* Subtle background on hover */}
          <div className="absolute inset-0 bg-[var(--theme-glass-hover)]/30 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          {/* Icon with smooth rotation */}
          <div className="relative flex items-center gap-2">
            <div className={`transform transition-transform duration-300 ${isControlsVisible ? 'rotate-0' : 'rotate-180'}`}>
              <ChevronDown size={14} />
            </div>
            <span className="text-[10px] font-mono tracking-wider">
              {isControlsVisible ? 'HIDE CONTROLS' : 'SHOW CONTROLS'}
            </span>
          </div>
          
          {/* Subtle border on hover */}
          <div className="absolute inset-0 rounded-lg border border-[var(--theme-glass-border)]/0 group-hover:border-[var(--theme-glass-border)]/50 transition-colors duration-300"></div>
          </button>
        </Tooltip>
      </div>

      {/* Main Controls Bar with expanded hover area */}
      <div 
        className={`fixed left-0 right-0 z-50 glass-theme border-t border-[var(--theme-glass-border)] master-controls-bar transition-all duration-300 ease-in-out ${
          isControlsVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
        }`}
        style={{
          bottom: isControlsVisible ? '0' : '-10%',
          height: isControlsVisible ? 'auto' : '110%'
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
      <div className="max-w-6xl mx-auto px-2 sm:px-4 py-3 pb-4">
        <div className="flex items-center w-full">
          {/* Left Section - Play Button + Mix Info */}
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            {/* Play/Pause Button - Show when no playlist or as fallback */}
            {!isPlaylistActive && (
              <MasterButton
                onClick={onToggleGlobalPlay}
                icon={isGlobalPlaying ? <Pause size={20} className="sm:w-6 sm:h-6" /> : <Play size={20} className="sm:w-6 sm:h-6" />}
                title={isGlobalPlaying ? 'Pause All' : 'Play All'}
                variant="default"
                size="medium"
                tooltipPosition="top"
              />
            )}

            {/* Playlist Navigation - Only show when playlist is active */}
            {isPlaylistActive && activePlaylist && (
              <div className="flex items-center gap-1">
                <MasterButton
                  onClick={() => onPlaylistPrevious?.(activePlaylist.id)}
                  icon={<SkipBack size={16} className="sm:w-5 sm:h-5" />}
                  title="Previous video in playlist"
                  variant="default"
                  size="medium"
                  className="text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 hover:opacity-100 transition-opacity duration-200"
                  tooltipPosition="top"
                />
                <MasterButton
                  onClick={onToggleGlobalPlay}
                  icon={isGlobalPlaying ? <Pause size={16} className="sm:w-5 sm:h-5" /> : <Play size={16} className="sm:w-5 sm:h-5" />}
                  title={isGlobalPlaying ? 'Pause All' : 'Play All'}
                  variant="default"
                  size="medium"
                  tooltipPosition="top"
                />
                <MasterButton
                  onClick={() => onPlaylistNext?.(activePlaylist.id)}
                  icon={<SkipForward size={16} className="sm:w-5 sm:h-5" />}
                  title="Next video in playlist"
                  variant="default"
                  size="medium"
                  className="text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 hover:opacity-100 transition-opacity duration-200"
                  tooltipPosition="top"
                />
                <MasterButton
                  onClick={() => onTogglePlaylistShuffle?.(activePlaylist.id)}
                  icon={<Shuffle size={16} className="sm:w-5 sm:h-5" />}
                  title={playlistShuffleState ? "Shuffle ON - Click to disable" : "Shuffle OFF - Click to enable"}
                  variant={playlistShuffleState ? "success" : "default"}
                  size="medium"
                  className={`${playlistShuffleState ? 'ring-2 ring-[var(--theme-accent)]/50 shadow-lg shadow-[var(--theme-accent)]/20' : ''} hover:opacity-80 transition-opacity duration-200`}
                  tooltipPosition="top"
                />
              </div>
            )}
            
            {/* Mix Name and Creator */}
            {currentMixName && (
              <div className="flex items-center gap-2 min-w-0">
                <div className="text-xs sm:text-sm text-[var(--theme-text)] font-mono truncate max-w-[200px] sm:max-w-[300px] md:max-w-[400px]">
                  🎵 {currentMixName} - {currentMixCreator}
                </div>
                {/* Like Button */}
                {onLikeMix && (
                  <MasterButton
                    onClick={onLikeMix}
                    icon={
                      <Heart 
                        size={14} 
                        className={`${isMixLiked ? 'fill-current' : ''}`}
                      />
                    }
                    title={isMixLiked ? 'Unlike mix' : 'Like mix'}
                    variant={isMixLiked ? "success" : "default"}
                    size="small"
                    className={isMixLiked ? 'ring-2 ring-[var(--theme-accent)]/50 shadow-lg shadow-[var(--theme-accent)]/20' : ''}
                    tooltipPosition="top"
                  />
                )}
              </div>
            )}
          </div>

          {/* Center Section - Vinyl Animation */}
          <div className="flex items-center justify-center flex-shrink-0 px-4 scale-150 hover:scale-[1.575] active:scale-[1.425] transition-all duration-300 ease-in-out">
            <VinylPlayer 
              isGlobalPlaying={isGlobalPlaying}
              onToggle={onToggleVinyl}
            />
          </div>

          {/* Right Section - Volume + System Menu + Full Screen */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-3 flex-1 justify-end">
            {/* Volume */}
            <div className="w-28 sm:w-32 md:w-44 flex-shrink-0">
              <VolumeSlider
                value={globalVolume}
                onChange={onGlobalVolumeChange}
                size="medium"
                className="w-full"
              />
            </div>

            {/* System Configuration Menu */}
            <div className="relative" ref={systemMenuRef}>
              <MasterButton
                onClick={() => setShowSystemMenu(!showSystemMenu)}
                icon={<Settings size={16} className="sm:w-5 sm:h-5" />}
                title="System Configuration"
                variant="default"
                size="medium"
                className={showSystemMenu ? 'ring-2 ring-[var(--theme-accent)]/50 shadow-lg shadow-[var(--theme-accent)]/20' : ''}
                tooltipPosition="top"
              />
              
              {/* System Menu Dropdown */}
              {showSystemMenu && (
                <>
                  {/* Backdrop overlay */}
                  <div 
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
                    onClick={() => setShowSystemMenu(false)}
                  />
                  
                  {/* Dropdown menu */}
                  <div className="absolute bottom-full right-0 mb-2 w-64 border border-[var(--theme-glass-border)] rounded-lg shadow-lg z-50 backdrop-blur-md bg-black/90">
                    <div className="p-3 space-y-2">
                      <div className="text-xs text-[var(--theme-text-secondary)] font-mono uppercase tracking-wider mb-2 border-b border-[var(--theme-glass-border)] pb-2">
                        System
                      </div>
                    
                    {/* Hide All Videos */}
                    <label className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] rounded transition-colors cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hideAllVideos}
                        onChange={onToggleAllVideosVisibility}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3 w-full">
                        {hideAllVideos ? <EyeOff size={16} /> : <Eye size={16} />}
                        <span>{hideAllVideos ? 'Show Videos' : 'Hide Videos'}</span>
                        <div className={`ml-auto w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                          hideAllVideos 
                            ? 'bg-[var(--theme-accent)] border-[var(--theme-accent)]' 
                            : 'border-[var(--theme-glass-border)] hover:border-[var(--theme-accent)]'
                        }`}>
                          {hideAllVideos && (
                            <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      </div>
                    </label>
                    
                    {/* Hide All Panels */}
                    {onToggleAllPanels && (
                      <label className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] rounded transition-colors cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hideAllPanels}
                          onChange={onToggleAllPanels}
                          className="sr-only"
                        />
                        <div className="flex items-center gap-3 w-full">
                          <Monitor size={16} />
                          <span>{hideAllPanels ? 'Show Panels' : 'Hide Panels'}</span>
                          <div className={`ml-auto w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                            hideAllPanels 
                              ? 'bg-[var(--theme-accent)] border-[var(--theme-accent)]' 
                              : 'border-[var(--theme-glass-border)] hover:border-[var(--theme-accent)]'
                          }`}>
                            {hideAllPanels && (
                              <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                        </div>
                      </label>
                    )}
                    
                    {/* Background Video Toggle */}
                    {onToggleBackgroundVideo && (
                      <div className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--theme-text)]">
                        <div className="flex items-center gap-3 w-full">
                          <VideoOff size={16} />
                          <span className="opacity-70">Background Video</span>
                          <button
                            onClick={onToggleBackgroundVideo}
                            className={`ml-auto w-4 h-4 rounded border-2 flex items-center justify-center transition-colors cursor-pointer ${
                              !backgroundVideoEnabled 
                                ? 'bg-[var(--theme-accent)] border-[var(--theme-accent)]' 
                                : 'border-[var(--theme-glass-border)] hover:border-[var(--theme-accent)]'
                            }`}
                            aria-label="Toggle background video"
                          >
                            {!backgroundVideoEnabled && (
                              <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                    
                    
                    <div className="border-t border-[var(--theme-glass-border)] pt-2 mt-2">
                      {/* Copy/Paste Mix */}
                      {onCopyMix && onPasteMix && (
                        <>
                          <button
                            onClick={onCopyMix}
                            disabled={!hasActiveMix}
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Copy size={16} />
                            <span>Copy Mix</span>
                          </button>
                          <button
                            onClick={onPasteMix}
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] rounded transition-colors"
                          >
                            <Clipboard size={16} />
                            <span>Paste Mix</span>
                          </button>
                        </>
                      )}
                      
                      {/* Clear All Slots */}
                      <button
                        onClick={onClearAllSlots}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded transition-colors"
                      >
                        <ListX size={16} />
                        <span>Clear Slots</span>
                      </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Full Screen Button */}
            {onToggleFullScreen && (
              <MasterButton
                onClick={onToggleFullScreen}
                icon={<Maximize size={16} className="sm:w-5 sm:h-5" />}
                title={isFullScreen ? 'Exit Full Screen' : 'Full Screen'}
                variant="default"
                size="medium"
                className={isFullScreen ? 'ring-2 ring-[var(--theme-accent)]/50 shadow-lg shadow-[var(--theme-accent)]/20' : ''}
                tooltipPosition="top"
              />
            )}
          </div>
        </div>
      </div>
      </div>
    </>
  )
}
