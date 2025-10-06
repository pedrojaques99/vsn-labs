'use client'

import { useState, useEffect } from 'react'
import { X, Calendar, Heart, Play, ExternalLink, Twitter, Instagram, Youtube, Globe } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Mix } from '@/lib/supabase'

interface UserProfile {
  id: string
  name: string
  avatar_url: string | null
  bio: string | null
  twitter_url: string | null
  instagram_url: string | null
  youtube_url: string | null
  website_url: string | null
  created_at: string
  public_mixes_count: number
  total_likes_count: number
}

interface UserProfileDialogProps {
  isOpen: boolean
  userId: string | null
  userName: string | null
  onClose: () => void
  onLoadMix?: (mix: Mix) => void
}

export default function UserProfileDialog({
  isOpen,
  userId,
  userName,
  onClose,
  onLoadMix
}: UserProfileDialogProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [userMixes, setUserMixes] = useState<Mix[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen && userId) {
      loadUserProfile()
      loadUserMixes()
    }
  }, [isOpen, userId])

  const loadUserProfile = async () => {
    if (!userId) return

    try {
      setLoading(true)
      const { data, error } = await supabase.rpc('get_user_profile', {
        p_user_id: userId
      })

      if (error) throw error
      if (data && data.length > 0) {
        setProfile(data[0])
      }
    } catch (error) {
      console.error('Error loading user profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUserMixes = async () => {
    if (!userId) return

    try {
      const { data, error } = await supabase.rpc('get_user_public_mixes', {
        p_user_id: userId
      })

      if (error) throw error
      
      // Convert to Mix type
      const mixes: Mix[] = (data || []).map((mix: any) => ({
        id: mix.id,
        user_id: userId,
        name: mix.name,
        description: mix.description,
        config: mix.config,
        is_public: true,
        likes_count: mix.likes_count,
        plays_count: mix.plays_count,
        created_at: mix.created_at,
        updated_at: mix.updated_at,
        is_liked: false,
        is_owned: false,
        profiles: profile ? {
          name: profile.name,
          avatar_url: profile.avatar_url
        } : null
      }))

      setUserMixes(mixes)
    } catch (error) {
      console.error('Error loading user mixes:', error)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    })
  }

  const handleMixClick = (mix: Mix) => {
    if (onLoadMix) {
      onLoadMix(mix)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[80vh] overflow-y-auto glass-theme-static rounded-lg shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 glass-theme-static backdrop-blur-sm border-b border-[var(--theme-glass-border)] p-6 flex items-center justify-between">
          <h2 className="text-xl font-mono font-bold text-[var(--theme-text)]">USER PROFILE</h2>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8 text-[var(--theme-text-secondary)]">
              <p>Loading profile...</p>
            </div>
          ) : profile ? (
            <>
              {/* Profile Header */}
              <div className="flex items-start gap-4 mb-6 pb-6 border-b border-[var(--theme-glass-border)]">
                {profile.avatar_url && (
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="w-20 h-20 rounded-full border-2 border-[var(--theme-accent)]"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-2xl font-mono font-bold text-[var(--theme-text)] mb-2">
                    {profile.name || 'Anonymous User'}
                  </h3>
                  
                  {profile.bio && (
                    <p className="text-sm text-[var(--theme-text)] opacity-80 mb-3">
                      {profile.bio}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-[var(--theme-text-secondary)]">
                    <div className="flex items-center gap-1">
                      <Calendar size={12} />
                      <span>Member since {formatDate(profile.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Play size={12} />
                      <span>{profile.public_mixes_count} mixes</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart size={12} />
                      <span>{profile.total_likes_count} total likes</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              {(profile.twitter_url || profile.instagram_url || profile.youtube_url || profile.website_url) && (
                <div className="mb-6 pb-6 border-b border-[var(--theme-glass-border)]">
                  <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-3">
                    SOCIAL LINKS
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {profile.twitter_url && (
                      <a
                        href={profile.twitter_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 glass-theme hover:bg-[var(--theme-glass-hover)] rounded-sm transition-colors text-xs text-[var(--theme-text)] cursor-pointer"
                      >
                        <Twitter size={14} />
                        <span>Twitter</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                    {profile.instagram_url && (
                      <a
                        href={profile.instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 glass-theme hover:bg-[var(--theme-glass-hover)] rounded-sm transition-colors text-xs text-[var(--theme-text)] cursor-pointer"
                      >
                        <Instagram size={14} />
                        <span>Instagram</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                    {profile.youtube_url && (
                      <a
                        href={profile.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 glass-theme hover:bg-[var(--theme-glass-hover)] rounded-sm transition-colors text-xs text-[var(--theme-text)] cursor-pointer"
                      >
                        <Youtube size={14} />
                        <span>YouTube</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                    {profile.website_url && (
                      <a
                        href={profile.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 glass-theme hover:bg-[var(--theme-glass-hover)] rounded-sm transition-colors text-xs text-[var(--theme-text)] cursor-pointer"
                      >
                        <Globe size={14} />
                        <span>Website</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* User Mixes */}
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-3">
                  PUBLIC MIXES ({userMixes.length})
                </h4>
                {userMixes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {userMixes.map((mix) => (
                      <button
                        key={mix.id}
                        onClick={() => handleMixClick(mix)}
                        className="text-left p-3 glass-theme rounded-sm hover:bg-[var(--theme-glass-hover)] transition-colors cursor-pointer"
                      >
                        <div className="text-xs text-[var(--theme-text)] font-medium truncate">
                          {mix.name}
                        </div>
                        {mix.description && (
                          <div className="text-[10px] text-[var(--theme-text-secondary)] truncate mt-0.5">
                            {mix.description}
                          </div>
                        )}
                        <div className="text-[10px] text-[var(--theme-text-secondary)] mt-1">
                          {mix.likes_count} ❤️ • {mix.plays_count || 0} ▶️
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-[var(--theme-text-secondary)]">
                    <p className="text-sm">No public mixes yet</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-[var(--theme-text-secondary)]">
              <p>User profile not found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

