'use client'

import { useState, useEffect } from 'react'
import { X, User, Image, FileText, Twitter, Instagram, Youtube, Globe, Pencil, Music } from 'lucide-react'
import { TextButton } from '@/components/shared'
import type { Mix } from '@/lib/supabase'

interface EditProfileDialogProps {
  isOpen: boolean
  currentProfile: {
    name: string | null
    avatar_url: string | null
    bio: string | null
    twitter_url: string | null
    instagram_url: string | null
    youtube_url: string | null
    website_url: string | null
  } | null
  loading: boolean
  onHandleSave: (profile: {
    name: string
    avatar_url: string | null
    bio: string | null
    twitter_url: string | null
    instagram_url: string | null
    youtube_url: string | null
    website_url: string | null
  }) => Promise<void>
  onClose: () => void
  userMixes?: Mix[]
  onLoadMix?: (mix: Mix) => void
}

export default function EditProfileDialog({
  isOpen,
  currentProfile,
  loading,
  onHandleSave,
  onClose,
  userMixes = [],
  onLoadMix
}: EditProfileDialogProps) {
  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bio, setBio] = useState('')
  const [twitterUrl, setTwitterUrl] = useState('')
  const [instagramUrl, setInstagramUrl] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [showAvatarInput, setShowAvatarInput] = useState(false)

  // Populate form when dialog opens or profile changes
  useEffect(() => {
    if (isOpen && currentProfile) {
      setName(currentProfile.name || '')
      setAvatarUrl(currentProfile.avatar_url || '')
      setBio(currentProfile.bio || '')
      setTwitterUrl(currentProfile.twitter_url || '')
      setInstagramUrl(currentProfile.instagram_url || '')
      setYoutubeUrl(currentProfile.youtube_url || '')
      setWebsiteUrl(currentProfile.website_url || '')
      setShowAvatarInput(false) // Reset avatar input visibility
    }
  }, [isOpen, currentProfile])

  const handleSave = async () => {
    if (!name.trim()) return
    
    await onHandleSave({
      name: name.trim(),
      avatar_url: avatarUrl.trim() || null,
      bio: bio.trim() || null,
      twitter_url: twitterUrl.trim() || null,
      instagram_url: instagramUrl.trim() || null,
      youtube_url: youtubeUrl.trim() || null,
      website_url: websiteUrl.trim() || null
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    }
  }

  // Simple URL validation (optional - just check if starts with http/https if provided)
  const isValidUrl = (url: string): boolean => {
    if (!url.trim()) return true // Empty is valid
    const urlPattern = /^https?:\/\/.+/i
    return urlPattern.test(url.trim())
  }

  const hasInvalidUrl = Boolean(
    (twitterUrl && !isValidUrl(twitterUrl)) ||
    (instagramUrl && !isValidUrl(instagramUrl)) ||
    (youtubeUrl && !isValidUrl(youtubeUrl)) ||
    (websiteUrl && !isValidUrl(websiteUrl))
  )

  if (!isOpen) return null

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
        className="glass-theme-static rounded-sm p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-mono text-[var(--theme-text)]">Edit Profile</h3>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="space-y-6">
          {/* 1. Profile Photo Section - First */}
          <div className="flex flex-col items-center gap-4">
            {/* Profile Photo with Click to Edit */}
            <div className="relative group">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Profile avatar"
                  className="w-24 h-24 rounded-full border-2 border-[var(--theme-accent)] object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-2 border-[var(--theme-glass-border)] bg-[var(--theme-glass-bg)] flex items-center justify-center">
                  <User size={32} className="text-[var(--theme-text-secondary)]" />
                </div>
              )}
              {/* Pencil Icon on Hover */}
              <button
                onClick={() => setShowAvatarInput(!showAvatarInput)}
                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                title="Change photo"
              >
                <Pencil size={20} className="text-white" />
              </button>
            </div>
            
            {/* Avatar URL Input - Only shown when clicked */}
            {showAvatarInput && (
              <div className="w-full max-w-md">
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
                  autoFocus
                  onBlur={() => {
                    // Keep input open if there's content, close if empty
                    if (!avatarUrl.trim()) {
                      setShowAvatarInput(false)
                    }
                  }}
                />
              </div>
            )}
            
            {/* Name Input */}
            <div className="w-full max-w-md">
              <label className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] mb-2">
                <User size={14} />
                <span>Name</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name..."
                className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
                autoFocus={!showAvatarInput}
              />
            </div>
          </div>

          {/* 2. Bio and Social Links Section */}
          <div className="space-y-4 pt-4 border-t border-[var(--theme-glass-border)]">
            {/* Bio */}
            <div>
              <label className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] mb-2">
                <FileText size={14} />
                <span>Bio</span>
                <span className="text-xs opacity-70 ml-auto">{bio.length}/500</span>
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                className="w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none resize-none h-24"
                maxLength={500}
              />
            </div>

            {/* Social Links */}
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)]">Social Links</h4>
              
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] mb-2">
                  <Twitter size={14} />
                  <span>Twitter URL</span>
                </label>
                <input
                  type="text"
                  value={twitterUrl}
                  onChange={(e) => setTwitterUrl(e.target.value)}
                  placeholder="https://twitter.com/username"
                  className={`w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none ${
                    twitterUrl && !isValidUrl(twitterUrl) ? 'border-red-500' : ''
                  }`}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] mb-2">
                  <Instagram size={14} />
                  <span>Instagram URL</span>
                </label>
                <input
                  type="text"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/username"
                  className={`w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none ${
                    instagramUrl && !isValidUrl(instagramUrl) ? 'border-red-500' : ''
                  }`}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] mb-2">
                  <Youtube size={14} />
                  <span>YouTube URL</span>
                </label>
                <input
                  type="text"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://youtube.com/@channel"
                  className={`w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none ${
                    youtubeUrl && !isValidUrl(youtubeUrl) ? 'border-red-500' : ''
                  }`}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] mb-2">
                  <Globe size={14} />
                  <span>Website URL</span>
                </label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className={`w-full px-3 py-2 glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none ${
                    websiteUrl && !isValidUrl(websiteUrl) ? 'border-red-500' : ''
                  }`}
                />
              </div>
            </div>
          </div>

          {/* 3. User Mixes Section - Last */}
          {userMixes && userMixes.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[var(--theme-glass-border)]">
              <h4 className="flex items-center gap-2 text-sm font-mono font-semibold text-[var(--theme-text)]">
                <Music size={14} />
                <span>Your Mixes ({userMixes.length})</span>
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {userMixes.map((mix) => (
                  <button
                    key={mix.id}
                    onClick={() => {
                      if (onLoadMix) {
                        onLoadMix(mix)
                        onClose()
                      }
                    }}
                    className="w-full text-left px-3 py-2 glass-theme border border-[var(--theme-glass-border)] rounded hover:bg-[var(--theme-glass-hover)] transition-colors cursor-pointer"
                  >
                    <div className="text-sm text-[var(--theme-text)] font-medium">{mix.name}</div>
                    {mix.description && (
                      <div className="text-xs text-[var(--theme-text-secondary)] mt-1 line-clamp-1">
                        {mix.description}
                      </div>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-[var(--theme-text-secondary)]">
                      <span>❤️ {mix.likes_count}</span>
                      <span>▶️ {mix.plays_count}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex gap-2 mt-6">
          <TextButton
            onClick={handleSave}
            disabled={!name.trim() || loading || hasInvalidUrl}
            variant="success"
            size="medium"
            fullWidth
          >
            {loading ? 'Saving...' : 'Save'}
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

