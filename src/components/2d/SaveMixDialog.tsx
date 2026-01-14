'use client'

import { X } from 'lucide-react'
import { TextButton } from '@/components/shared'

interface SaveMixDialogProps {
  isOpen: boolean
  newMixName: string
  newMixDescription: string
  isPublicMix: boolean
  isAnonymous: boolean
  loadingMixes: boolean
  newMixEmoji: string
  onSetNewMixName: (name: string) => void
  onSetNewMixDescription: (description: string) => void
  onSetIsPublicMix: (isPublic: boolean) => void
  onSetIsAnonymous: (isAnonymous: boolean) => void
  onSetNewMixEmoji: (emoji: string) => void
  onHandleSaveMix: () => void
  onClose: () => void
}

export default function SaveMixDialog({
  isOpen,
  newMixName,
  newMixDescription,
  isPublicMix,
  isAnonymous,
  loadingMixes,
  newMixEmoji,
  onSetNewMixName,
  onSetNewMixDescription,
  onSetIsPublicMix,
  onSetIsAnonymous,
  onSetNewMixEmoji,
  onHandleSaveMix,
  onClose
}: SaveMixDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="glass-theme-static rounded-sm p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-mono text-[var(--theme-text)]">Save Mix</h3>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="space-y-4">
          <input
            type="text"
            value={newMixName}
            onChange={(e) => onSetNewMixName(e.target.value)}
            placeholder="Mix name..."
            className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
            autoFocus
            maxLength={100}
          />
          
          <textarea
            value={newMixDescription}
            onChange={(e) => onSetNewMixDescription(e.target.value)}
            placeholder="Description (optional)..."
            className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none resize-none h-20"
            maxLength={500}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[var(--theme-text-secondary)] tracking-wide">MIX EMOJI</span>
              <span className="text-lg leading-none">{newMixEmoji || '💿'}</span>
            </div>
            <input
              type="text"
              value={newMixEmoji}
              onChange={(e) => onSetNewMixEmoji(e.target.value)}
              placeholder="Choose an emoji"
              className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
              maxLength={4}
            />
            <div className="flex flex-wrap gap-2">
              {['💿', '🎧', '🎶', '🔥', '🌙', '🚀', '🌈', '🌀', '✨', '💥'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => onSetNewMixEmoji(emoji)}
                  className={`px-3 py-2 rounded-sm transition-colors text-xl cursor-pointer active:scale-95 ${
                    newMixEmoji === emoji
                      ? 'bg-[var(--theme-accent)]/20 text-[var(--theme-accent)] border border-[var(--theme-accent)]/40'
                      : 'glass-theme text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] hover:border-[var(--theme-accent)]/20'
                  }`}
                  type="button"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPublicMix}
                onChange={(e) => {
                  const nextValue = e.target.checked
                  onSetIsPublicMix(nextValue)
                  if (!nextValue && isAnonymous) onSetIsAnonymous(false)
                }}
                className="rounded-sm"
              />
              <span className="text-[var(--theme-text)] opacity-90">Make public (others can see and like)</span>
            </label>

            {isPublicMix && (
              <label className="flex items-center gap-2 text-sm ml-6">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => onSetIsAnonymous(e.target.checked)}
                  className="rounded-sm"
                />
                <span className="text-[var(--theme-text)] opacity-70">Publish anonymously (hide my name)</span>
              </label>
            )}
          </div>
        </div>
        
        <div className="flex gap-2 mt-6">
          <TextButton
            onClick={onHandleSaveMix}
            disabled={!newMixName.trim() || loadingMixes}
            variant="success"
            size="medium"
            fullWidth
          >
            {loadingMixes ? 'Saving...' : 'Save'}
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
