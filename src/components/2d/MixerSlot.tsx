'use client'

import React, { useState } from 'react'
import { Play, Pause, RotateCcw, X, Upload, Heart, RotateCw, SkipBack, SkipForward, Shuffle, ClipboardPaste, Link2, ExternalLink, Disc3, Youtube } from 'lucide-react'
import { MasterButton, VolumeSlider } from '@/components/shared'
import MiniSpectrum from '@/components/2d/MiniSpectrum'
import { formatTime } from '@/lib/timeUtils'
import Tooltip from './Tooltip'

import { MediaPlayer } from '@/contexts/MixerContext'

interface MixerSlotProps {
  player: MediaPlayer
  hideAllVideos: boolean
  recentUrls: {url: string, title: string}[]
  showSuggestions: { [key: string]: boolean }
  onUpdateSlot: (slotId: string, url: string) => void
  onClearSlot: (slotId: string) => void
  onTogglePlay: (playerId: string) => void
  onSetVolume: (playerId: string, volume: number) => void
  onToggleLoop: (playerId: string) => void
  onSetPlaybackRate: (playerId: string, rate: number) => void
  onSeekTo: (playerId: string, time: number) => void
  onReloadPlayer: (playerId: string) => void
  onFileUpload: (slotId: string, file: File) => void
  onOpenSlotPresetDialog: (slotId: string) => void
  onSetShowSuggestions: (suggestions: { [key: string]: boolean }) => void
  onLoadPresetToSpecificSlot: (slotId: string, url: string, shouldLoop?: boolean) => void
  onPlaylistNext: (playerId: string) => void
  onPlaylistPrevious: (playerId: string) => void
  onTogglePlaylistShuffle: (playerId: string) => void
  playlistShuffle: boolean
  getYouTubeVideoId: (url: string) => string | null
  audioRefs: React.MutableRefObject<{ [key: string]: HTMLAudioElement }>
  playerRefs: React.MutableRefObject<{ [key: string]: unknown }>
  allSlotsOccupied: boolean
  gridLayout: 1 | 2 | 4
  onHideSlot?: (slotId: string) => void
  canHideSlot?: boolean
}

// formatTime is now imported from @/lib/timeUtils

export default function MixerSlot({
  player,
  hideAllVideos,
  recentUrls,
  showSuggestions,
  onUpdateSlot,
  onClearSlot,
  onTogglePlay,
  onSetVolume,
  onToggleLoop,
  onSetPlaybackRate,
  onSeekTo,
  onReloadPlayer,
  onFileUpload,
  onOpenSlotPresetDialog,
  onSetShowSuggestions,
  onLoadPresetToSpecificSlot,
  onPlaylistNext,
  onPlaylistPrevious,
  onTogglePlaylistShuffle,
  playlistShuffle,
  getYouTubeVideoId,
  audioRefs,
  playerRefs,
  allSlotsOccupied,
  gridLayout,
  onHideSlot,
  canHideSlot = false
}: MixerSlotProps) {
  // Drop state for visual feedback
  const [isDragOver, setIsDragOver] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)
  const urlInputRef = React.useRef<HTMLInputElement | null>(null)
  const playbackRates = [0.75, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5]

  // Button size based on grid layout
  const buttonSize = gridLayout === 4 ? 'small' : 'small'
  const iconSize = gridLayout === 4 ? 10 : 14
  const buttonPadding = gridLayout === 4 ? 'px-0.5 py-0.5' : 'px-2 py-1'

  // Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    // Try to read JSON data first (for presets with loop info)
    let url: string | null = null
    let shouldLoop = false
    
    try {
      const jsonData = e.dataTransfer.getData('application/json')
      if (jsonData) {
        const parsed = JSON.parse(jsonData)
        url = parsed.url || null
        shouldLoop = parsed.shouldLoop === true
      }
    } catch {
      // Fallback to text/plain for backwards compatibility
      url = e.dataTransfer.getData('text/plain') || null
    }
    
    // If still no URL, try text/plain as final fallback
    if (!url) {
      url = e.dataTransfer.getData('text/plain') || null
    }
    
    if (url) {
      // Check if this slot is already occupied
      if (player.url || player.fileName) {
        return // Don't drop on occupied slot
      }
      // Stop current player before loading new content
      if (player.isPlaying) {
        onTogglePlay(player.id)
      }
      // Small delay to ensure player stops before loading new content
      setTimeout(() => {
        onLoadPresetToSpecificSlot(player.id, url!, shouldLoop)
      }, 100)
    }
  }


  return (
    <div 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border rounded-lg glass-theme overflow-hidden transition-all duration-150 ease-out
          h-full min-h-[250px] sm:min-h-[300px] lg:min-h-[350px] flex flex-col
          p-3 group
          ${isDragOver 
            ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)]/5 scale-105 shadow-lg shadow-[var(--theme-accent)]/20' 
            : player.isPlaying
            ? 'border-[var(--theme-accent)]/60 shadow-lg shadow-[var(--theme-accent)]/20'
            : 'hover:border-[var(--theme-accent)]/40'
          }
          hover:border-[var(--theme-accent)]/40 hover:bg-[var(--theme-accent)]/5
        `}
      >
      {/* Playing State Gradient Background */}
      {player.isPlaying && (
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--theme-accent)]/8 via-[var(--theme-accent)]/4 to-transparent animate-pulse pointer-events-none rounded-lg transition-opacity duration-200" />
      )}

      {/* Playing State Border Glow */}
      {player.isPlaying && (
        <div className="absolute inset-0 rounded-lg border border-[var(--theme-accent)]/30 animate-pulse pointer-events-none transition-opacity duration-200" />
      )}

      {/* Drop Indicator Overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--theme-accent)]/20 backdrop-blur-sm rounded-lg animate-in fade-in-0 zoom-in-95 duration-150">
          <div className="text-center animate-in slide-in-from-top-2 fade-in-0 duration-200">
            <div className="text-2xl mb-2 animate-bounce">📥</div>
            <div className="text-[var(--theme-accent)] font-mono text-sm font-bold">
              DROP HERE
            </div>
            <div className="text-[var(--theme-accent)] text-xs opacity-80">
              Load preset into this slot
            </div>
          </div>
        </div>
      )}

      {/* URL Input Header */}
      <div className={`p-2 border-b transition-all duration-150 ease-out relative z-10 rounded-t-md ${
        player.isPlaying 
          ? 'border-[var(--theme-accent)]/20 bg-[var(--theme-accent)]/1' 
          : 'border-[var(--theme-glass-border)]'
      }`}>
        
        <div className="space-y-2">

          {/* YouTube URL Input */}
          <div className="flex gap-2 relative">
            <div className="flex-1 relative">
              <input
                type="text"
                value={player.type === 'youtube' ? player.url : ''}
                onChange={(e) => onUpdateSlot(player.id, e.target.value)}
                onFocus={(e) => {
                  e.stopPropagation()
                  onSetShowSuggestions({ [player.id]: true })
                  
                  // Auto-select all text when focusing on input in playing state
                  if (player.isPlaying && e.currentTarget.value) {
                    // Small delay to ensure the input is fully focused
                    setTimeout(() => {
                      if (e.currentTarget && typeof e.currentTarget.select === 'function') {
                        e.currentTarget.select()
                      }
                    }, 10)
                  }
                }}
                onClick={(e) => {
                  // Auto-select all text when clicking on input in playing state
                  if (player.isPlaying && e.currentTarget.value) {
                    if (e.currentTarget && typeof e.currentTarget.select === 'function') {
                      e.currentTarget.select()
                    }
                  }
                }}
                placeholder={allSlotsOccupied && !player.url && !player.fileName ? "All slots occupied" : "YouTube URL or Playlist..."}
                className={`w-full px-3 py-2 text-xs glass-input rounded-md text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none ${
                  allSlotsOccupied && !player.url && !player.fileName ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={player.type === 'audio' || (allSlotsOccupied && !player.url && !player.fileName)}
                data-suggestions
                ref={urlInputRef}
              />
              
              {/* Recent URLs Suggestions */}
              {showSuggestions[player.id] && recentUrls.length > 0 && (
                <div 
                  data-suggestions
                  className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto w-96 min-w-full animate-in slide-in-from-top-2 fade-in-0 duration-150"
                >
                  <div className="glass-theme-static rounded-md border border-[var(--theme-glass-border)] shadow-lg">
                    <div className="p-2 text-xs text-[var(--theme-text-secondary)] border-b border-[var(--theme-glass-border)] bg-[var(--theme-glass-hover)]">
                      Recent URLs:
                    </div>
                    {recentUrls.map((recentItem, index) => {
                      const isPlaylist = recentItem.title.startsWith('🎵')
                      return (
                        <button
                          key={index}
                          onClick={(e) => {
                            e.stopPropagation()
                            onUpdateSlot(player.id, recentItem.url)
                            onSetShowSuggestions({})
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] transition-all duration-100 ease-out border-b border-[var(--theme-glass-border)] last:border-b-0 hover:scale-[1.02]"
                        >
                          <div className="truncate font-medium flex items-center gap-1" title={recentItem.title}>
                            {isPlaylist ? (
                              <>
                                <span className="text-[var(--theme-accent)]">🎵</span>
                                <span className="text-[var(--theme-accent)] opacity-80">{recentItem.title.replace('🎵 ', '')}</span>
                              </>
                            ) : (
                              <>
                                <span className="text-[var(--theme-text-secondary)]">📹</span>
                                <span>{recentItem.title}</span>
                              </>
                            )}
                          </div>
                          <div className="text-[var(--theme-text-secondary)] text-[10px] truncate mt-0.5" title={recentItem.url}>
                            {recentItem.url}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-1">
              {/* Save Slot as Preset Button - Always show when there's content */}
              {(player.url || player.fileName) && (
                <MasterButton
                  onClick={() => onOpenSlotPresetDialog(player.id)}
                  icon={<Heart size={14} />}
                  title="Save as preset"
                  variant="default"
                  size="small"
                  className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-accent)]"
                />
              )}


              {/* YouTube Button - Only show when no content is loaded AND not playing */}
              {!player.url && !player.fileName && !player.isPlaying && (
                <MasterButton
                  onClick={() => {
                    // Open YouTube in a new tab
                    window.open('https://www.youtube.com', '_blank')
                  }}
                  icon={<Youtube size={14} />}
                  title="Open YouTube"
                  variant="default"
                  size="small"
                  className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-accent)]"
                />
              )}

              {/* MP3 Upload - Only show when no audio file is loaded AND not playing */}
              {!player.fileName && !player.isPlaying && (
                <>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) onFileUpload(player.id, file)
                    }}
                    className="hidden"
                    id={`file-${player.id}`}
                  />
                  <MasterButton
                    onClick={() => document.getElementById(`file-${player.id}`)?.click()}
                    icon={<Upload size={14} />}
                    title="Upload Audio"
                    variant="default"
                    size="small"
                    className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-accent)]"
                  />
                </>
              )}

              {/* Hide Slot Button - Only show for empty slots when can hide */}
              {canHideSlot && onHideSlot && !player.url && !player.fileName && (
                <MasterButton
                  onClick={() => onHideSlot(player.id)}
                  icon={<X size={14} />}
                  title="Hide slot"
                  variant="default"
                  size="small"
                  className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-accent)]"
                />
              )}
              
              {(player.url || player.fileName) && (
                <MasterButton
                  onClick={() => onClearSlot(player.id)}
                  icon={<X size={14} />}
                  title="Clear slot"
                  variant="danger"
                  size="small"
                />
              )}
            </div>
          </div>
          
          {/* File Type Indicator and Video Title */}
          {(player.url || player.fileName) && (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="text-xs text-[var(--theme-text-secondary)]">
                  {player.isPlaylist ? '🎵 Playlist' : player.type === 'youtube' ? '📹 YouTube' : '🎵 Audio'}
                </div>
                {/* Reload Button and Playlist Navigation */}
                <div className="flex items-center gap-1">
                  {/* Reload Button - Only show when playing */}
                  {player.isPlaying && (
                    <button
                      onClick={() => onReloadPlayer(player.id)}
                      className="flex items-center justify-center w-6 h-6 text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] rounded transition-all duration-200"
                      title="Reload video/audio from beginning"
                    >
                      <RotateCw size={12} />
                    </button>
                  )}
                  {/* Speed Control - Only show when playing */}
                  {player.isPlaying && (
                    <MasterButton
                      onClick={() => {
                        const currentRate = player.playbackRate || 1
                        const currentIndex = playbackRates.findIndex((rate) => Math.abs(rate - currentRate) < 0.01)
                        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % playbackRates.length : playbackRates.indexOf(1)
                        onSetPlaybackRate(player.id, playbackRates[nextIndex])
                      }}
                      icon={<span className="text-[10px] font-mono font-bold">{Number((player.playbackRate || 1).toFixed(2)).toString()}x</span>}
                      title={`Speed: ${player.playbackRate || 1}x - Click to cycle`}
                      variant="default"
                      size="small"
                      className="text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 px-1 py-1 border-[var(--theme-glass-border)] hover:border-[var(--theme-accent)]/30"
                    />
                  )}
                  {/* Shuffle Button - Only show when playing playlist */}
                  {player.isPlaying && player.isPlaylist && (
                    <MasterButton
                      onClick={() => onTogglePlaylistShuffle(player.id)}
                      icon={<Shuffle size={12} />}
                      title={playlistShuffle ? "Shuffle ON - Click to disable" : "Shuffle OFF - Click to enable"}
                      variant={playlistShuffle ? "success" : "default"}
                      size="small"
                      className={`${playlistShuffle ? 'ring-2 ring-[var(--theme-accent)]/50 shadow-lg shadow-[var(--theme-accent)]/20' : ''} text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 px-1 py-1 border-[var(--theme-glass-border)] hover:border-[var(--theme-accent)]/30`}
                    />
                  )}
                </div>
              </div>
              {player.videoTitle && (
                <div className="text-xs text-[var(--theme-text)] truncate font-medium opacity-90" title={player.videoTitle}>
                  {player.isPlaylist ? `${player.videoTitle}` : player.videoTitle}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Empty State CTA - show when slot is empty - Full height overlay */}
      {!isDragOver && !player.url && !player.fileName && (
        <div 
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-[var(--theme-text-secondary)] min-h-[300px] pt-16 cursor-pointer animate-in fade-in-0 duration-200"
          onClick={async () => {
            urlInputRef.current?.focus()
            try {
              const text = await navigator.clipboard?.readText?.()
              if (text) {
                onUpdateSlot(player.id, text)
              }
            } catch (_) {
              // ignore clipboard errors; focusing input is enough
            }
          }}
        >
          <div className="flex items-center gap-2 opacity-80">
            <Disc3 size={14} className="sm:w-5 sm:h-5 hover:scale-110 hover:text-[var(--theme-accent)] transition-all duration-150 ease-out" />
          </div>
          
          <div className={`text-[10px] transition-all duration-150 ease-out w-[80%] text-center ${isHovered ? 'opacity-70 scale-105' : 'opacity-0 scale-95'}`}>
            Click to add YouTube link / Preset or .mp3 file
          </div>
        </div>
      )}

      {/* Video Player - Only show when there's content */}
      {!isDragOver && (player.url || player.fileName) && (
        <div className={`${hideAllVideos ? 'h-0 overflow-hidden' : 'h-32 sm:h-40 lg:h-48'} transition-all duration-200 ease-out relative rounded-md overflow-hidden animate-in fade-in-0 duration-200`}>
          <div id={player.id} className="w-full h-full rounded-md overflow-hidden" />
          
        
        {/* Playlist Navigation Overlay - Only show for playlists on hover */}
        {player.isPlaylist && isHovered && !hideAllVideos && (
          <div className="absolute inset-0 flex items-center justify-between px-2 pb-3 transition-all duration-150 ease-out pointer-events-none animate-in fade-in-0 duration-150">
            <MasterButton
              onClick={() => onPlaylistPrevious(player.id)}
              icon={<SkipBack size={12} />}
              title="Previous video in playlist"
              variant="default"
              size="small"
              className="text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 bg-transparent hover:bg-[var(--theme-accent)]/10 border-[var(--theme-accent)]/40 hover:border-[var(--theme-accent)]/60 shadow-lg pointer-events-auto"
            />
            <MasterButton
              onClick={() => onPlaylistNext(player.id)}
              icon={<SkipForward size={12} />}
              title="Next video in playlist"
              variant="default"
              size="small"
              className="text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 bg-transparent hover:bg-[var(--theme-accent)]/10 border-[var(--theme-accent)]/40 hover:border-[var(--theme-accent)]/60 shadow-lg pointer-events-auto"
            />
          </div>
        )}
        
        {/* Spectrum Visualizer Overlay */}
        {(player.url || player.fileName) && (
          <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
            <MiniSpectrum 
              audioElement={player.type === 'audio' ? audioRefs.current[player.id] : undefined}
              youtubePlayer={player.type === 'youtube' ? playerRefs.current[player.id] : undefined}
              isPlaying={player.isPlaying}
              barCount={10}
            />
          </div>
        )}
        </div>
      )}

      {/* Controls - Only show when there's content */}
      {!isDragOver && (player.url || player.fileName) && (
        <div className="p-2 space-y-3 flex-1 flex flex-col justify-end relative rounded-b-md">
        {/* Timecode Bar - Always rendered, opacity controlled by hover */}
        {(player.url || player.fileName) && player.duration && (
          <div className={`space-y-0.5 transition-all duration-150 ease-out ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1 pointer-events-none'}`}>
            {/* Labels - Show current time and duration */}
            <div className="flex items-center justify-between text-[10px] text-[var(--theme-text-secondary)] font-mono leading-none">
              <span>{formatTime(player.currentTime || 0)}</span>
              <span>{formatTime(player.duration)}</span>
            </div>
            <input
              type="range"
              min="0"
              max={player.duration}
              value={player.currentTime || 0}
              onChange={(e) => onSeekTo(player.id, parseFloat(e.target.value))}
              onMouseDown={() => setIsSeeking(true)}
              onMouseUp={() => setIsSeeking(false)}
              onMouseLeave={() => setIsSeeking(false)}
              className="w-full h-1 rounded-full appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((player.currentTime || 0) / player.duration) * 100}%, var(--theme-glass-border) ${((player.currentTime || 0) / player.duration) * 100}%, var(--theme-glass-border) 100%)`
              }}
            />
          </div>
        )}

        {/* Control Buttons */}
        <div className={`flex items-center w-full transition-all duration-150 ease-out ${gridLayout === 4 ? 'gap-0.5' : 'gap-1'}`}>
          {/* Playlist Navigation - Only show for playlists */}
          {player.isPlaylist && (
            <>
              <MasterButton
                onClick={() => onPlaylistPrevious(player.id)}
                icon={<SkipBack size={iconSize} />}
                title="Previous video in playlist"
                variant="default"
                size={buttonSize}
                className={`text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 ${gridLayout === 4 ? buttonPadding : 'px-1 py-1'} border-[var(--theme-glass-border)] hover:border-[var(--theme-accent)]/30`}
              />
            </>
          )}

          <Tooltip content={player.isPlaying ? 'Pause' : 'Play'}>
            <MasterButton
              onClick={() => onTogglePlay(player.id)}
              icon={player.isPlaying ? <Pause size={iconSize} /> : <Play size={iconSize} />}
              variant="default"
              size={buttonSize}
              className={gridLayout === 4 ? buttonPadding : ''}
              title=""
            />
          </Tooltip>

          {/* Playlist Navigation - Only show for playlists */}
          {player.isPlaylist && (
            <>
              <MasterButton
                onClick={() => onPlaylistNext(player.id)}
                icon={<SkipForward size={iconSize} />}
                title="Next video in playlist"
                variant="default"
                size={buttonSize}
                className={`text-[var(--theme-accent)] hover:text-[var(--theme-accent)] opacity-80 ${gridLayout === 4 ? buttonPadding : 'px-1 py-1'} border-[var(--theme-glass-border)] hover:border-[var(--theme-accent)]/30`}
              />
            </>
          )}
          
          <MasterButton
            onClick={() => onToggleLoop(player.id)}
            icon={<RotateCcw size={iconSize} />}
            title={player.isLooping ? "Loop ON - Click to disable" : "Loop OFF - Click to enable"}
            variant={player.isLooping ? "success" : "default"}
            size={buttonSize}
            className={`${player.isLooping ? 'ring-2 ring-cyan-400/50 shadow-lg shadow-cyan-400/20' : ''} ${gridLayout === 4 ? buttonPadding : ''}`}
          />

          {/* Volume Control - Minimal Old Computer Style */}
          <VolumeSlider
            value={player.volume}
            onChange={(value) => onSetVolume(player.id, value)}
            size={gridLayout === 4 ? "small" : "small"}
            className="flex-1 min-w-0 ml-auto"
          />
        </div>
        </div>
      )}
    </div>
  )
}
