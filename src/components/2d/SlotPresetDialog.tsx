'use client'

import { X } from 'lucide-react'
import { TextButton } from '@/components/shared'
import { MediaPlayer } from '@/contexts/MixerContext'

interface SlotPresetDialogProps {
  isOpen: boolean
  player: MediaPlayer | null
  slotPresetName: string
  loadingMixes: boolean
  onSetSlotPresetName: (name: string) => void
  onHandleSaveSlotPreset: () => void
  onClose: () => void
}

export default function SlotPresetDialog({
  isOpen,
  player,
  slotPresetName,
  loadingMixes,
  onSetSlotPresetName,
  onHandleSaveSlotPreset,
  onClose
}: SlotPresetDialogProps) {
  if (!isOpen || !player) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="glass-theme-static rounded-sm p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-mono text-[var(--theme-text)]">Save Slot Preset</h3>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Mostrar preview do slot */}
          <div className="p-3 glass-theme rounded-sm border border-[var(--theme-glass-border)]">
            <div className="text-xs text-[var(--theme-text-secondary)] mb-1">Preview:</div>
            <div className="text-sm text-[var(--theme-text)]">
              {player.videoTitle || player.fileName || 'Audio/Video'}
            </div>
            <div className="text-xs text-[var(--theme-text-secondary)] mt-1">
              {player.type === 'youtube' ? '📹 YouTube' : '🎵 Audio'} • Volume: {player.volume}%
              {player.isLooping && ' • Loop'}
            </div>
          </div>

          <input
            type="text"
            value={slotPresetName}
            onChange={(e) => onSetSlotPresetName(e.target.value)}
            placeholder="Preset name..."
            className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
            autoFocus
            maxLength={100}
          />
          
          <div className="text-xs text-[var(--theme-text-secondary)]">
            💡 This will save this slot configuration as a reusable preset
          </div>
        </div>
        
        <div className="flex gap-2 mt-6">
          <TextButton
            onClick={onHandleSaveSlotPreset}
            disabled={!slotPresetName.trim() || loadingMixes}
            variant="warning"
            size="medium"
            fullWidth
          >
            {loadingMixes ? 'Saving...' : '💾 Save Preset'}
          </TextButton>
          <TextButton
            onClick={onClose}
            variant="secondary"
            size="medium"
          >
            Cancel
          </TextButton>
        </div>
      </div>
    </div>
  )
}
