'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { ChevronDown, ChevronUp, Share2, Heart, X, Save, Edit2, Check, Trash2, Shuffle, ArrowDownUp, ArrowUpDown } from 'lucide-react'
import { Mix } from '@/lib/supabase'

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
  // User mixes props
  user: unknown
  userMixes: Mix[]
  onLoadMix: (mix: Mix) => void
  onHandleDeleteMix: (mixId: string) => void
  onHandleRenameMix: (mixId: string, newName: string) => void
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
  user,
  userMixes,
  onLoadMix,
  onHandleDeleteMix,
  onHandleRenameMix
}: PublicMixesPanelProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'community' | 'yours'>('community')
  const [editingMixId, setEditingMixId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false)
  const sortDropdownRef = useRef<HTMLDivElement>(null)
  const [displayLimit, setDisplayLimit] = useState(20)
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc') // desc = newest/most first, asc = oldest/least first
  const loadMoreRef = useRef<HTMLDivElement>(null)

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
  }

  const handleSaveEdit = () => {
    if (editingMixId && editName.trim()) {
      onHandleRenameMix(editingMixId, editName.trim())
      setEditingMixId(null)
      setEditName('')
    }
  }

  const handleCancelEdit = () => {
    setEditingMixId(null)
    setEditName('')
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setSortDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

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
    const currentRef = loadMoreRef.current
    if (!currentRef || !hasMoreToLoad) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreToLoad) {
          setDisplayLimit(prev => prev + 20)
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(currentRef)

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [hasMoreToLoad, displayLimit])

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
                <span className="text-xs glass-theme text-accent px-2 py-1 rounded-sm">
                  {userMixes.filter(mix => !mix.config.isSlotPreset).length} YOURS
                </span>
              )}
              {publicMixes && publicMixes.filter(mix => !mix.config.isSlotPreset).length > 0 && (
                <span className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                  {searchQuery ? `${filteredMixes.length} of ${publicMixes.filter(mix => !mix.config.isSlotPreset).length}` : `${publicMixesTotalCount}`} COMMUNITY
                </span>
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
                className="flex items-center gap-1 px-2 py-1 glass-theme hover:bg-theme-glass-hover rounded-sm transition-colors text-xs text-theme hover:text-theme cursor-pointer opacity-30 hover:opacity-100"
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
            {/* Tab Navigation */}
            <button
              onClick={() => setActiveTab('yours')}
              className={`flex items-center gap-2 px-3 py-2 text-xs rounded-sm transition-colors cursor-pointer ${
                activeTab === 'yours' 
                  ? 'bg-accent/20 text-accent border border-accent/30' 
                  : 'glass-theme text-theme-secondary hover:bg-theme-glass-hover'
              }`}
            >
              <Save size={12} />
              YOURS
            </button>
            <button
              onClick={() => setActiveTab('community')}
              className={`flex items-center gap-2 px-3 py-2 text-xs rounded-sm transition-colors cursor-pointer ${
                activeTab === 'community' 
                  ? 'bg-accent/20 text-accent border border-accent/30' 
                  : 'glass-theme text-theme-secondary hover:bg-theme-glass-hover'
              }`}
            >
              <Heart size={12} />
              COMMUNITY
            </button>

            {/* Sort Dropdown - Only visible in Community tab */}
            {activeTab === 'community' && (
              <>
                <div ref={sortDropdownRef} className="relative">
                  <button
                    onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 text-xs rounded-sm transition-colors cursor-pointer glass-theme text-theme-secondary hover:bg-theme-glass-hover"
                  >
                    <span>{mixSortBy === 'recent' ? 'Recent' : 'Popular'}</span>
                    <ChevronDown size={12} className={`transition-transform duration-200 ${sortDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                
                {sortDropdownOpen && (
                  <div className="absolute top-full mt-1 left-0 z-50 glass-theme border border-theme rounded-sm overflow-hidden min-w-[120px] shadow-lg">
                    <button
                      onClick={() => {
                        onLoadPublicMixes('recent')
                        setSortDropdownOpen(false)
                      }}
                      className={`w-full text-left px-3 py-2 text-xs transition-all duration-200 cursor-pointer ${
                        mixSortBy === 'recent'
                          ? 'bg-accent/20 text-accent'
                          : 'text-theme-secondary hover:bg-theme-glass-hover hover:text-accent hover:pl-4'
                      }`}
                    >
                      Recent
                    </button>
                    <button
                      onClick={() => {
                        onLoadPublicMixes('likes')
                        setSortDropdownOpen(false)
                      }}
                      className={`w-full text-left px-3 py-2 text-xs transition-all duration-200 cursor-pointer ${
                        mixSortBy === 'likes'
                          ? 'bg-accent/20 text-accent'
                          : 'text-theme-secondary hover:bg-theme-glass-hover hover:text-accent hover:pl-4'
                      }`}
                    >
                      Popular
                    </button>
                  </div>
                )}
                </div>
                
                {/* Sort Order Toggle Button */}
                <button
                  onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                  className="flex items-center justify-center p-2 text-xs rounded-sm transition-colors cursor-pointer glass-theme text-theme-secondary hover:bg-theme-glass-hover hover:text-accent"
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
                  className="absolute top-1/2 right-2 transform -translate-y-1/2 text-theme-secondary hover:text-theme transition-colors cursor-pointer"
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
                  {userMixes.filter(mix => !mix.config.isSlotPreset).map((mix) => (
                    <div key={mix.id} className="flex items-center gap-2 p-3 glass-theme rounded-sm hover:bg-theme-glass-hover transition-colors">
                      {editingMixId === mix.id ? (
                        // Edit mode
                        <div className="flex-1 flex items-center gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit()
                              if (e.key === 'Escape') handleCancelEdit()
                            }}
                            className="flex-1 px-2 py-1 text-xs glass-input text-theme placeholder-theme-secondary focus:border-accent focus:outline-none"
                            autoFocus
                            maxLength={100}
                          />
                          <button
                            onClick={handleSaveEdit}
                            className="text-green-400 hover:text-green-300 transition-colors p-1 cursor-pointer"
                            title="Save"
                          >
                            <Check size={12} />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="text-red-400 hover:text-red-300 transition-colors p-1 cursor-pointer"
                            title="Cancel"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        // View mode
                        <>
                          <button
                            onClick={() => onLoadMix(mix)}
                            className="flex-1 text-left min-w-0 cursor-pointer"
                          >
                            <div className="text-xs text-theme font-medium truncate">{mix.name}</div>
                            {mix.description && (
                              <div className="text-[10px] text-theme-secondary truncate mt-0.5">{mix.description}</div>
                            )}
                          </button>
                          {mix.is_owned && (
                            <button
                              onClick={() => handleStartEdit(mix)}
                              className="text-theme-secondary hover:text-yellow-400 transition-colors p-1 cursor-pointer"
                              title="Rename"
                            >
                              <Edit2 size={12} />
                            </button>
                          )}
                          <button
                            onClick={() => onHandleShareMix(mix)}
                            className="text-theme-secondary hover:text-accent transition-colors p-1 cursor-pointer"
                            title="Share"
                          >
                            <Share2 size={12} />
                          </button>
                          {mix.is_owned ? (
                            <button
                              onClick={() => onHandleDeleteMix(mix.id)}
                              className="text-theme-secondary hover:text-red-400 transition-colors p-1 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={12} />
                            </button>
                          ) : (
                            <button
                              onClick={() => onHandleLikeMix(mix.id)}
                              className={`transition-colors p-1 cursor-pointer ${mix.is_liked ? 'text-red-400' : 'text-theme-secondary hover:text-red-400'}`}
                              title={mix.is_liked ? 'Unlike' : 'Like'}
                            >
                              <Heart size={12} className={mix.is_liked ? 'fill-current' : ''} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  ))}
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
                    {displayedMixes.map((mix) => (
                      <div key={mix.id} className="flex items-center gap-2 p-3 glass-theme rounded-sm hover:bg-theme-glass-hover transition-colors">
                        <button
                          onClick={() => onLoadExploreMix(mix)}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="text-xs text-theme font-medium truncate">{mix.name}</div>
                          {mix.description && (
                            <div className="text-[10px] text-theme-secondary truncate mt-0.5">{mix.description}</div>
                          )}
                          <div className="text-[10px] text-theme-secondary mt-1">
                            {mix.likes_count} ❤️ {mix.plays_count || 0} ▶️
                            <span className="text-[8px] ml-2 text-[var(--theme-text-secondary)] border border-[var(--theme-glass-border)] rounded-sm px-1 py-0.5">{mix.profiles?.name || 'admin'}</span>
                          </div>
                        </button>
                        <button
                          onClick={() => onHandleShareMix(mix)}
                          className="glass-button hover:text-accent transition-colors p-1 cursor-pointer"
                          title="Share"
                        >
                          <Share2 size={12} />
                        </button>
                        <button
                          onClick={() => onHandleLikeMix(mix.id)}
                          className={`glass-button hover:text-accent transition-colors p-1 cursor-pointer ${
                            mix.is_liked 
                              ? 'text-red-400 hover:text-red-300' 
                              : 'text-theme-secondary hover:text-red-400'
                          }`}
                          title={mix.is_liked ? 'Unlike' : 'Like'}
                        >
                          <Heart size={12} fill={mix.is_liked ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  {/* Infinite Scroll Trigger */}
                  {hasMoreToLoad && (
                    <div ref={loadMoreRef} className="mt-4 text-center py-2">
                      <div className="text-xs text-theme-secondary opacity-50">
                        Loading more... ({filteredMixes.length - displayLimit} remaining)
                      </div>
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
    </div>
  )
}
