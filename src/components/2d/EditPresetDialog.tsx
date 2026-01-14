'use client'

import { useState, useEffect } from 'react'
import { X, ChevronDown, type LucideIcon } from 'lucide-react'
import { TextButton } from '@/components/shared'
import { Mix } from '@/lib/supabase'

interface EditPresetDialogProps {
  isOpen: boolean
  preset: Mix | null
  availableIcons: Array<{ name: string; component: LucideIcon }>
  onHandleSave: (mixId: string, name: string, icon: string) => void
  onClose: () => void
}

export default function EditPresetDialog({
  isOpen,
  preset,
  availableIcons,
  onHandleSave,
  onClose
}: EditPresetDialogProps) {
  const [editName, setEditName] = useState('')
  const [editIcon, setEditIcon] = useState<string>('Heart')
  const [showIconPicker, setShowIconPicker] = useState(false)

  useEffect(() => {
    if (preset && isOpen) {
      setEditName(preset.name)
      // Use preset.icon if it exists and is a valid string, otherwise default to Heart
      const iconValue = preset.icon && typeof preset.icon === 'string' && preset.icon.trim() 
        ? preset.icon.trim() 
        : 'Heart'
      setEditIcon(iconValue)
      setShowIconPicker(false)
    }
  }, [preset, isOpen])

  const handleSave = () => {
    if (preset && editName.trim()) {
      // Ensure icon is always a valid string
      const iconToSave = editIcon && editIcon.trim() ? editIcon.trim() : 'Heart'
      onHandleSave(preset.id, editName.trim(), iconToSave)
      onClose()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showIconPicker) {
      handleSave()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  const getIconByName = (iconName: string): LucideIcon => {
    if (!iconName || !iconName.trim()) return availableIcons[0].component // Default to first icon (Heart)
    const icon = availableIcons.find(i => i.name === iconName.trim())
    return icon ? icon.component : availableIcons[0].component
  }

  if (!isOpen || !preset) return null

  const IconComponent = getIconByName(editIcon)

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div 
        className="glass-theme-static rounded-sm p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-mono text-[var(--theme-text)]">Edit Preset</h3>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Preset name input */}
          <div>
            <label className="block text-xs text-[var(--theme-text-secondary)] mb-2">
              Preset Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
              placeholder="Preset name..."
              autoFocus
              maxLength={100}
            />
          </div>

          {/* Icon selector */}
          <div>
            <label className="block text-xs text-[var(--theme-text-secondary)] mb-2">
              Icon
            </label>
            <div className="relative">
              <button
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="w-full px-3 py-2 glass-theme rounded-sm hover:bg-theme-glass-hover transition-colors flex items-center justify-between cursor-pointer text-left"
              >
                <div className="flex items-center gap-2">
                  <IconComponent size={16} className="text-[var(--theme-text)]" />
                  <span className="text-sm text-[var(--theme-text)]">{editIcon}</span>
                </div>
                <ChevronDown size={16} className={`text-[var(--theme-text-secondary)] transition-transform ${showIconPicker ? 'rotate-180' : ''}`} />
              </button>
              {showIconPicker && (
                <>
                  {/* Backdrop overlay */}
                  <div 
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
                    onClick={() => setShowIconPicker(false)}
                  />
                  {/* Icon picker menu */}
                  <div className="absolute z-50 mt-2 p-3 glass-theme border border-[var(--theme-glass-border)] rounded-sm max-h-64 overflow-y-auto grid grid-cols-6 gap-2 w-full shadow-lg">
                    {availableIcons.map((iconItem) => {
                      const ItemIconComponent = iconItem.component
                      const isSelected = editIcon === iconItem.name
                      return (
                        <button
                          key={iconItem.name}
                          onClick={(e) => {
                            e.stopPropagation()
                            setEditIcon(iconItem.name)
                            setShowIconPicker(false)
                          }}
                          className={`p-2 rounded-sm transition-colors flex items-center justify-center glass-theme ${
                            isSelected
                              ? 'border border-[var(--theme-accent)] bg-[var(--theme-accent)]/30'
                              : 'border border-[var(--theme-glass-border)] hover:bg-theme-glass-hover hover:border-[var(--theme-accent)]/30'
                          }`}
                          title={iconItem.name}
                        >
                          <ItemIconComponent 
                            size={18} 
                            className={isSelected ? 'text-[var(--theme-accent)]' : 'text-[var(--theme-text-secondary)]'} 
                          />
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 mt-6">
          <TextButton
            onClick={handleSave}
            disabled={!editName.trim()}
            variant="warning"
            size="medium"
            fullWidth
          >
            💾 Save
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
