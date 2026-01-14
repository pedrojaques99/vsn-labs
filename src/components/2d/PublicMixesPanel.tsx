'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { ChevronUp, ChevronDown, Share2, X, Save, Edit2, Check, Trash2, Shuffle, ArrowDownUp, ArrowUpDown, Eye, EyeOff } from 'lucide-react'
import { Mix } from '@/lib/supabase'
import CommentsDialog from './CommentsDialog'

interface PublicMixesPanelProps {
  // Public mixes props
  publicMixes: Mix[]
  publicMixesTotalCount: number
  loadingMixes: boolean
  exploreCollapsed: boolean
  mixSortBy: 'recent' | 'likes' | 'plays'
  onSetExploreCollapsed: (collapsed: boolean) => void
  onLoadExploreMix: (mix: Mix) => void
  onHandleShareMix: (mix: Mix) => void
  onHandleLikeMix: (mixId: string) => void
  onLoadPublicMixes: (sortBy: 'recent' | 'likes' | 'plays') => void
  onOpenUserProfile: (userId: string, userName: string) => void
  // User mixes props
  user: unknown
  userMixes: Mix[]
  onLoadMix: (mix: Mix) => void
  onHandleDeleteMix: (mixId: string) => void
  onHandleRenameMix: (mixId: string, newName: string) => void
  onHandleUpdateMix: (mixId: string, updates: { description?: string; is_public?: boolean }) => void
  // Playing state
  activePlayers?: Array<{ url: string; isPlaying: boolean }>
  currentMixId?: string
}

export default function PublicMixesPanel({
  publicMixes,
  publicMixesTotalCount,
  loadingMixes,
  exploreCollapsed,
  mixSortBy,
  onSetExploreCollapsed,
  onLoadExploreMix,
  onHandleShareMix,
  onHandleLikeMix,
  onLoadPublicMixes,
  onOpenUserProfile,
  user,
  userMixes,
  onLoadMix,
  onHandleDeleteMix,
  onHandleRenameMix,
  onHandleUpdateMix,
  activePlayers = [],
  currentMixId
}: PublicMixesPanelProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'community' | 'yours'>('community')
  const [editingMixId, setEditingMixId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [displayLimit, setDisplayLimit] = useState(20)
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc') // desc = newest/most first, asc = oldest/least first
  const [commentsDialogMix, setCommentsDialogMix] = useState<Mix | null>(null)
  const loadMoreRef = useRef<HTMLDivElement>(null)

  // Check if a mix is currently playing
  const isMixPlaying = (mix: Mix) => {
    // Only check if this is the exact mix that's loaded
    return currentMixId === mix.id
  }

  // Filter mixes based on search query and apply sort order
  const filteredMixes = useMemo(() => {
    let filtered = publicMixes.filter(mix => !mix.config.isSlotPreset)

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(mix =>
        mix.name.toLowerCase().includes(query) ||
        (mix.description && mix.description.toLowerCase().includes(query))
      )
    }

    // Apply sort order (reverse if ascending)
    return sortOrder === 'asc' ? [...filtered].reverse() : filtered
  }, [publicMixes, searchQuery, sortOrder])

  // Apply display limit for performance
  const displayedMixes = useMemo(() => {
    return filteredMixes.slice(0, displayLimit)
  }, [filteredMixes, displayLimit])

  const hasMoreToLoad = filteredMixes.length > displayLimit

  // Load random public mix
  const handleLoadRandomMix = () => {
    const availableMixes = publicMixes.filter(mix => !mix.config.isSlotPreset)
    if (availableMixes.length === 0) return

    const randomIndex = Math.floor(Math.random() * availableMixes.length)
    const randomMix = availableMixes[randomIndex]
    onLoadExploreMix(randomMix)
  }

  // User mix editing functions
  const handleStartEdit = (mix: Mix) => {
    setEditingMixId(mix.id)
    setEditName(mix.name)
    setEditDescription(mix.description || '')
  }

  const handleSaveEdit = () => {
    if (editingMixId && editName.trim()) {
      // Update name
      onHandleRenameMix(editingMixId, editName.trim())

      // Update description if changed
      const mix = userMixes.find(m => m.id === editingMixId)
      if (mix && editDescription.trim() !== (mix.description || '')) {
        onHandleUpdateMix(editingMixId, { description: editDescription.trim() })
      }

      setEditingMixId(null)
      setEditName('')
      setEditDescription('')
    }
  }

  const handleCancelEdit = () => {
    setEditingMixId(null)
    setEditName('')
    setEditDescription('')
  }

  const handleTogglePublic = async (mix: Mix) => {
    if (!mix.is_owned) return
    await onHandleUpdateMix(mix.id, { is_public: !mix.is_public })
  }



  // Load public mixes count when component mounts
  useEffect(() => {
    if (publicMixesTotalCount === 0 && !loadingMixes) {
      onLoadPublicMixes(mixSortBy)
    }
  }, [publicMixesTotalCount, loadingMixes, onLoadPublicMixes, mixSortBy])

  // Reset display limit when search query changes, sort changes, or tab changes
  useEffect(() => {
    setDisplayLimit(20)
  }, [searchQuery, mixSortBy, activeTab])

  // Infinite scroll - automatically load more when scrolling to bottom
  useEffect(() => {
    if (!hasMoreToLoad) return

    const currentRef = loadMoreRef.current
    if (!currentRef) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry.isIntersecting) {
          console.log('📜 [INFINITE_SCROLL] Trigger visible, loading more...')
          setDisplayLimit(prev => {
            const newLimit = prev + 20
            console.log('📜 [INFINITE_SCROLL] Increasing limit:', prev, '=>', newLimit)
            return newLimit
          })
        }
      },
      {
        root: null,
        rootMargin: '200px',
        threshold: 0
      }
    )

    observer.observe(currentRef)
    console.log('👀 [INFINITE_SCROLL] Observer attached, hasMoreToLoad:', hasMoreToLoad)

    return () => {
      observer.disconnect()
    }
  }, [hasMoreToLoad])

  return (
    <div className="mb-6 border border-theme rounded-sm glass-theme overflow-hidden">
      {/* Header with Collapse Toggle */}
      <div
        className="p-4 cursor-pointer hover:bg-theme-glass-hover transition-colors"
        onClick={() => {
          onSetExploreCollapsed(!exploreCollapsed)
          if (exploreCollapsed) onLoadPublicMixes(mixSortBy)
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-mono text-theme tracking-wide">MIXES</h3>
            <div className="flex gap-2">
              {!!user && userMixes && userMixes.filter(mix => !mix.config.isSlotPreset).length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setActiveTab('yours')
                  }}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-sm transition-all duration-200 cursor-pointer active:scale-95 ${activeTab === 'yours'
                    ? 'bg-accent/20 text-accent border border-accent/50 shadow-sm shadow-accent/20'
                    : 'glass-theme text-accent hover:bg-theme-glass-hover hover:border-accent/30'
                    }`}
                  title="Switch to Your Mixes"
                >
                  <Save size={11} className={activeTab === 'yours' ? 'text-accent' : 'text-accent/70'} />
                  <span className="font-mono">{userMixes.filter(mix => !mix.config.isSlotPreset).length} YOURS</span>
                </button>
              )}
              {publicMixes && publicMixes.filter(mix => !mix.config.isSlotPreset).length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setActiveTab('community')
                  }}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-sm transition-all duration-200 cursor-pointer active:scale-95 ${activeTab === 'community'
                    ? 'bg-[var(--theme-accent)]/20 text-[var(--theme-accent)] border border-[var(--theme-accent)]/50 shadow-sm shadow-[var(--theme-accent)]/20'
                    : 'glass-theme text-theme-secondary hover:bg-theme-glass-hover hover:border-[var(--theme-accent)]/30'
                    }`}
                  title="Switch to Community Mixes"
                >
                  <span className="text-xs">❤️</span>
                  <span className="font-mono">{searchQuery ? `${filteredMixes.length} of ${publicMixes.filter(mix => !mix.config.isSlotPreset).length}` : `${publicMixesTotalCount}`} COMMUNITY</span>
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Random Button - Only show when panel is open */}
            {!exploreCollapsed && publicMixes.filter(mix => !mix.config.isSlotPreset).length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleLoadRandomMix()
                }}
                className="flex items-center gap-1 px-2 py-1 glass-theme hover:bg-theme-glass-hover rounded-sm transition-colors text-xs text-theme hover:text-theme cursor-pointer opacity-30 hover:opacity-100 active:scale-95"
                title="Load random public mix"
              >
                <Shuffle size={12} />
                <span className="font-mono">RANDOM</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {exploreCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {exploreCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Content */}
      <div className={`transition-all duration-300 ease-in-out ${exploreCollapsed ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100'} overflow-y-auto`}>
        <div className="px-4 pb-4">
          {/* Single Line Controls */}
          <div className="flex items-center gap-2 mb-4">
            {/* Sort Buttons - Only visible in Community tab */}
            {activeTab === 'community' && (
              <>
                <button
                  onClick={() => onLoadPublicMixes('recent')}
                  className={`flex items-center gap-2 px-3 py-2 text-xs rounded-sm transition-colors cursor-pointer active:scale-95 ${mixSortBy === 'recent'
                    ? 'bg-accent/20 text-accent border border-accent/30'
                    : 'glass-theme text-theme-secondary hover:bg-theme-glass-hover'
                    }`}
                >
                  Recent
                </button>
                <button
                  onClick={() => onLoadPublicMixes('likes')}
                  className={`flex items-center gap-2 px-3 py-2 text-xs rounded-sm transition-colors cursor-pointer active:scale-95 ${mixSortBy === 'likes'
                    ? 'bg-accent/20 text-accent border border-accent/30'
                    : 'glass-theme text-theme-secondary hover:bg-theme-glass-hover'
                    }`}
                >
                  Popular
                </button>

                {/* Sort Order Toggle Button */}
                <button
                  onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                  className="flex items-center justify-center p-2 text-xs rounded-sm transition-colors cursor-pointer glass-theme text-theme-secondary hover:bg-theme-glass-hover hover:text-accent active:scale-95"
                  title={sortOrder === 'desc' ? 'Newest/Most first (click for oldest/least)' : 'Oldest/Least first (click for newest/most)'}
                >
                  {sortOrder === 'desc' ? (
                    <ArrowDownUp size={14} className="text-accent" />
                  ) : (
                    <ArrowUpDown size={14} className="text-accent" />
                  )}
                </button>
              </>
            )}

            {/* Search Bar */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search public mixes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-3 pr-8 py-2 text-xs glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:outline-none focus:border-accent focus:bg-theme-glass-hover transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2 transform -translate-y-1/2 text-theme-secondary hover:text-theme transition-colors cursor-pointer active:scale-95"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'yours' ? (
            // Your Mixes Tab
            <div>
              {!!user && userMixes && userMixes.filter(mix => !mix.config.isSlotPreset).length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {userMixes.filter(mix => !mix.config.isSlotPreset).map((mix) => {
                    const isPlaying = isMixPlaying(mix)
                    const emoji = mix.emoji || '💿'
                    const isEditing = editingMixId === mix.id

                    return (
                      <div
                        key={mix.id}
                        onClick={() => !isEditing && onLoadMix(mix)}
                        className={`flex items-stretch gap-3 p-3 glass-theme rounded-sm hover:bg-theme-glass-hover transition-colors group ${!isEditing ? 'cursor-pointer active:scale-95' : ''
                          } ${isPlaying
                            ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95'
                            : ''
                          }`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-10 min-w-[2.5rem] h-10 rounded-sm border border-transparent bg-transparent flex items-center justify-center text-lg pointer-events-none text-theme-secondary/70">
                            {emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            {isEditing ? (
                              <div className="flex flex-col gap-2">
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      e.preventDefault()
                                      handleSaveEdit()
                                    }
                                    if (e.key === 'Escape') handleCancelEdit()
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-full px-2 py-1 text-xs glass-input text-theme placeholder-theme-secondary focus:border-accent focus:outline-none"
                                  placeholder="Mix name"
                                  autoFocus
                                  maxLength={100}
                                />
                                <textarea
                                  value={editDescription}
                                  onChange={(e) => setEditDescription(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && e.ctrlKey) {
                                      e.preventDefault()
                                      handleSaveEdit()
                                    }
                                    if (e.key === 'Escape') handleCancelEdit()
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-full px-2 py-1 text-xs glass-input text-theme placeholder-theme-secondary focus:border-accent focus:outline-none resize-none min-h-[60px]"
                                  placeholder="Description (optional)"
                                  maxLength={500}
                                />
                                <div className="flex items-center gap-2 justify-end">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleSaveEdit()
                                    }}
                                    className="text-green-400 hover:text-green-300 transition-colors p-1 cursor-pointer active:scale-95"
                                    title="Save (Enter)"
                                  >
                                    <Check size={12} />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleCancelEdit()
                                    }}
                                    className="text-red-400 hover:text-red-300 transition-colors p-1 cursor-pointer active:scale-95"
                                    title="Cancel (Esc)"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="pointer-events-none">
                                <div className="text-xs text-theme font-medium truncate group-hover:text-accent transition-colors">{mix.name}</div>
                                {mix.description && (
                                  <div className="text-[10px] text-theme-secondary truncate mt-0.5">{mix.description}</div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 pointer-events-auto">
                          {mix.is_owned && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleTogglePublic(mix)
                              }}
                              className={`transition-colors p-1 cursor-pointer active:scale-95 ${mix.is_public
                                ? 'text-blue-400 hover:text-blue-300'
                                : 'text-theme-secondary hover:text-blue-400'
                                }`}
                              title={mix.is_public ? 'Make private' : 'Make public'}
                            >
                              {mix.is_public ? <Eye size={12} /> : <EyeOff size={12} />}
                            </button>
                          )}

                          {mix.is_owned && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleStartEdit(mix)
                              }}
                              className="text-theme-secondary hover:text-yellow-400 transition-colors p-1 cursor-pointer active:scale-95"
                              title="Edit name & description"
                            >
                              <Edit2 size={12} />
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onHandleShareMix(mix)
                            }}
                            className="text-theme-secondary hover:text-accent transition-colors p-1 cursor-pointer active:scale-95"
                            title="Share"
                          >
                            <Share2 size={12} />
                          </button>

                          {mix.is_owned ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onHandleDeleteMix(mix.id)
                              }}
                              className="text-theme-secondary hover:text-red-400 transition-colors p-1 cursor-pointer active:scale-95"
                              title="Delete"
                            >
                              <Trash2 size={12} />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onHandleLikeMix(mix.id)
                              }}
                              className={`transition-colors p-1 cursor-pointer active:scale-95 ${mix.is_liked ? 'text-[var(--theme-accent)]' : 'text-theme-secondary hover:text-[var(--theme-accent)]'
                                }`}
                              title={mix.is_liked ? 'Unlike' : 'Like'}
                            >
                              <span className="text-[10px]">{mix.is_liked ? '❤️' : '🤍'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-theme-secondary text-sm mb-2">No saved mixes yet</div>
                  <div className="text-theme-secondary text-xs opacity-50">Create and save your first mix!</div>
                </div>
              )}
            </div>
          ) : (
            // Community Mixes Tab
            <div>
              {/* Public Mixes */}
              {loadingMixes ? (
                <div className="text-center py-8 text-theme-secondary">
                  <p>Loading public mixes...</p>
                </div>
              ) : filteredMixes.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {displayedMixes.map((mix) => {
                      const isPlaying = isMixPlaying(mix)
                      const emoji = mix.emoji || '💿'
                      return (
                        <div
                          key={mix.id}
                          onClick={() => onLoadExploreMix(mix)}
                          className={`flex items-stretch gap-3 p-3 glass-theme rounded-sm hover:bg-theme-glass-hover transition-colors cursor-pointer group active:scale-95 ${isPlaying
                            ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95'
                            : ''
                            }`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0 pointer-events-none">
                            <div className="w-10 min-w-[2.5rem] h-10 rounded-sm border border-transparent bg-transparent flex items-center justify-center text-lg text-theme-secondary/70">
                              {emoji}
                            </div>
                            <div className="flex-1 text-left min-w-0">
                              <div className="text-xs text-theme font-medium truncate group-hover:text-accent transition-colors">
                                {mix.name}
                              </div>
                              {mix.description && (
                                <div className="text-[10px] text-theme-secondary truncate mt-0.5">{mix.description}</div>
                              )}
                              <div className="text-[10px] text-theme-secondary mt-1 flex items-center gap-1">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (mix.user_id && mix.profiles?.name) {
                                      onOpenUserProfile(mix.user_id, mix.profiles.name)
                                    }
                                  }}
                                  className="text-[8px] border rounded-sm px-1 py-0.5 transition-all duration-200 cursor-pointer pointer-events-auto text-[var(--theme-text-secondary)] border-[var(--theme-glass-border)] hover:text-[var(--theme-accent)] hover:border-[var(--theme-accent)] hover:bg-[var(--theme-accent)]/5"
                                  disabled={!mix.user_id || !mix.profiles?.name}
                                  title={`View ${mix.profiles?.name || 'Anonymous'}'s profile`}
                                >
                                  {mix.profiles?.name || '🙍🏻'}
                                </button>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pointer-events-auto">
                            <div className="glass-button flex items-center gap-1.5 px-3 py-2 text-theme-secondary opacity-70 cursor-default">
                              <span className="text-[10px]">▶️</span>
                              <span className="text-[10px] font-mono">{(mix.plays_count || 0).toLocaleString()}</span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onHandleLikeMix(mix.id)
                              }}
                              className={`glass-button flex items-center gap-1.5 px-3 py-2 transition-colors cursor-pointer active:scale-95 ${mix.is_liked
                                ? 'text-[var(--theme-accent)] hover:opacity-80'
                                : 'text-theme-secondary hover:text-[var(--theme-accent)]'
                                }`}
                              title={mix.is_liked ? 'Unlike' : 'Like'}
                            >
                              <span className="text-[10px]">{mix.is_liked ? '❤️' : '🤍'}</span>
                              <span className="text-[10px] font-mono opacity-70">{mix.likes_count}</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                setCommentsDialogMix(mix)
                              }}
                              className="glass-button flex items-center gap-1.5 px-3 py-2 text-theme-secondary transition-colors cursor-pointer active:scale-95 hover:text-accent"
                              title="Comments"
                            >
                              <span className="text-[10px]">💬</span>
                              <span className="text-[10px] font-mono opacity-70">{mix.comments_count || 0}</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onHandleShareMix(mix)
                              }}
                              className="glass-button hover:text-accent transition-colors p-1 cursor-pointer active:scale-95"
                              title="Share"
                            >
                              <Share2 size={12} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Infinite Scroll Trigger */}
                  {hasMoreToLoad && (
                    <div ref={loadMoreRef} className="mt-4 text-center py-4">
                      <div className="text-xs text-theme-secondary opacity-50">
                        Scroll for more... ({filteredMixes.length - displayLimit} remaining)
                      </div>
                      {/* Fallback: Click to load more */}
                      <button
                        onClick={() => setDisplayLimit(prev => prev + 20)}
                        className="mt-2 px-3 py-1 text-xs glass-theme hover:bg-theme-glass-hover rounded-sm transition-colors cursor-pointer text-theme-secondary hover:text-accent active:scale-95"
                      >
                        Load More
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-theme-secondary">
                  <p>{searchQuery ? 'No mixes found matching your search' : 'No public mixes found'}</p>
                  <p className="text-xs mt-1">
                    {searchQuery ? 'Try a different search term' : 'Be the first to share a public mix!'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Comments Dialog */}
      <CommentsDialog
        isOpen={!!commentsDialogMix}
        mix={commentsDialogMix}
        onClose={() => setCommentsDialogMix(null)}
        user={user}
      />
    </div>
  )
}
