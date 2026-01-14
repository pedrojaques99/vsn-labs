'use client'

import { useState, useEffect, useRef } from 'react'
import { ChevronDown, ChevronUp, Heart, CloudRain, Snowflake, Bird, Disc, Flame, Edit2, Check, X, Bug, Radio, Cog, Shuffle, Library, Waves, Baby, Wind, Droplets, List, AudioLines, Music, Zap, Star, Moon, Sun, Sparkles, Palette, Image, Film, Headphones, Mic, Volume2, Gamepad2, Coffee, Pizza, IceCream, Gift, Crown, Trophy, Rocket, Car, Plane, Bike, Ship, Trees, Flower, Leaf, Mountain, Drum, Globe, Fish, Building2, type LucideIcon } from 'lucide-react'
import { PresetButton } from '@/components/shared'
import { Mix } from '@/lib/supabase'
import EditPresetDialog from './EditPresetDialog'


interface PresetPanelProps {
  user: unknown
  userMixes: Mix[]
  favoritosCollapsed: boolean
  onSetFavoritosCollapsed: (collapsed: boolean) => void
  onLoadPresetToAvailableSlot: (url: string, shouldLoop?: boolean) => void
  onTogglePreset?: (url: string) => void
  onHandleRenameMix: (mixId: string, newName: string) => void
  onHandleDeleteMix: (mixId: string) => void
  onHandleUpdatePresetCategory: (mixId: string, category: 'textures' | 'loops' | 'user-presets') => void
  onHandleUpdatePresetIcon: (mixId: string, icon: string) => void
  onLoadRandomMix?: () => void
  activePlayers?: Array<{ url: string; isPlaying: boolean }>
}

export default function PresetPanel({
  user,
  userMixes,
  favoritosCollapsed,
  onSetFavoritosCollapsed,
  onLoadPresetToAvailableSlot,
  onTogglePreset,
  onHandleRenameMix,
  onHandleDeleteMix,
  onHandleUpdatePresetCategory,
  onHandleUpdatePresetIcon,
  onLoadRandomMix,
  activePlayers = []
}: PresetPanelProps) {
  const [editingPreset, setEditingPreset] = useState<Mix | null>(null)
  const [draggedPresetId, setDraggedPresetId] = useState<string | null>(null)
  const [dragOverCategory, setDragOverCategory] = useState<'textures' | 'loops' | 'user-presets' | null>(null)

  // Available icons for presets
  const availableIcons: Array<{ name: string; component: LucideIcon }> = [
    { name: 'Heart', component: Heart },
    { name: 'Music', component: Music },
    { name: 'Zap', component: Zap },
    { name: 'Star', component: Star },
    { name: 'Moon', component: Moon },
    { name: 'Sun', component: Sun },
    { name: 'Sparkles', component: Sparkles },
    { name: 'CloudRain', component: CloudRain },
    { name: 'Snowflake', component: Snowflake },
    { name: 'Bird', component: Bird },
    { name: 'Disc', component: Disc },
    { name: 'Flame', component: Flame },
    { name: 'Bug', component: Bug },
    { name: 'Radio', component: Radio },
    { name: 'Cog', component: Cog },
    { name: 'Library', component: Library },
    { name: 'Waves', component: Waves },
    { name: 'Baby', component: Baby },
    { name: 'Wind', component: Wind },
    { name: 'Droplets', component: Droplets },
    { name: 'List', component: List },
    { name: 'AudioLines', component: AudioLines },
    { name: 'Headphones', component: Headphones },
    { name: 'Mic', component: Mic },
    { name: 'Volume2', component: Volume2 },
    { name: 'Gamepad2', component: Gamepad2 },
    { name: 'Coffee', component: Coffee },
    { name: 'Pizza', component: Pizza },
    { name: 'IceCream', component: IceCream },
    { name: 'Gift', component: Gift },
    { name: 'Crown', component: Crown },
    { name: 'Trophy', component: Trophy },
    { name: 'Rocket', component: Rocket },
    { name: 'Car', component: Car },
    { name: 'Plane', component: Plane },
    { name: 'Bike', component: Bike },
    { name: 'Ship', component: Ship },
    { name: 'Trees', component: Trees },
    { name: 'Flower', component: Flower },
    { name: 'Leaf', component: Leaf },
    { name: 'Mountain', component: Mountain },
    { name: 'Image', component: Image },
    { name: 'Film', component: Film },
    { name: 'Palette', component: Palette }
  ]

  // Helper to get icon component by name (case-insensitive, trims whitespace)
  const getIconByName = (iconName: string | undefined | null): LucideIcon => {
    if (!iconName || !iconName.trim()) return Heart
    const normalizedName = iconName.trim()
    // Try exact match first
    let icon = availableIcons.find(i => i.name === normalizedName)
    // If not found, try case-insensitive match
    if (!icon) {
      icon = availableIcons.find(i => i.name.toLowerCase() === normalizedName.toLowerCase())
    }
    return icon ? icon.component : Heart
  }

  const handleStartEdit = (preset: Mix) => {
    setEditingPreset(preset)
  }

  const handleSaveEdit = (mixId: string, name: string, icon: string) => {
    onHandleRenameMix(mixId, name)
    
    // Always update icon to ensure it's saved
    const preset = userMixes.find(m => m.id === mixId)
    if (preset) {
      // Update icon even if it appears unchanged, to ensure consistency
      onHandleUpdatePresetIcon(mixId, icon)
    }
  }

  const handleCloseEditDialog = () => {
    setEditingPreset(null)
  }

  // Check if a preset is currently playing
  const isPresetPlaying = (url: string) => {
    return activePlayers.some(player => player.url === url && player.isPlaying)
  }


  // Weather presets - separated for visual emphasis
  const weatherPresets = [
    { name: 'Rain', url: 'https://www.youtube.com/watch?v=M-Q2Extc6z8', icon: CloudRain },
    { name: 'Snow', url: 'https://www.youtube.com/watch?v=WoFKSR6ed2Q&t', icon: Snowflake },
    { name: 'Birds', url: 'https://www.youtube.com/watch?v=EwgVwlcWn4Y', icon: Bird },
    { name: 'Storm', url: 'https://www.youtube.com/watch?v=FfVaHQXI-TQ&t', icon: CloudRain },	
    { name: 'Vinyl', url: 'https://www.youtube.com/watch?v=DUhdSWsapuA', icon: Disc },
    { name: 'Fire', url: 'https://www.youtube.com/watch?v=mSX3OyW9Rao', icon: Flame },
    { name: 'Makita', url: 'https://www.youtube.com/watch?v=BFl_AvhXsOE&ab', icon: Cog },
    { name: 'Cricket', url: 'https://www.youtube.com/watch?v=3u2FkPfIwBc', icon: Bug },
    { name: 'Radio', url: 'https://www.youtube.com/watch?v=gm7z_27oraI&t', icon: Radio },
    { name: 'Library', url: 'https://www.youtube.com/watch?v=4vIQON2fDWM', icon: Library },
    { name: 'Sea', url: 'https://www.youtube.com/watch?v=JekUNGo-RVk', icon: Waves },
    { name: 'Kids', url: 'https://www.youtube.com/watch?v=bGIDRa4lRuU', icon: Baby },
    { name: 'Noise', url: 'https://www.youtube.com/watch?v=AmR6MGnAYc0', icon: AudioLines },
    { name: 'Lake', url: 'https://www.youtube.com/watch?v=SgEQrUIKJ6Y', icon: Bird },
    { name: 'Wind', url: 'https://www.youtube.com/watch?v=7uKvdJ8A9lw', icon: Wind },
    { name: 'City', url: 'https://www.youtube.com/watch?v=T5d8bzcMbeQ', icon: Building2 }
  ]

  // Drum loops - automatically load with loop enabled
  const drumLoops = [
    { name: '175 BPM', url: 'https://www.youtube.com/watch?v=2nn_VWbFzKE', icon: Drum },
    { name: '152 BPM', url: 'https://www.youtube.com/watch?v=Uw6V_i6ZYqI', icon: Drum },
    { name: '80 BPM', url: 'https://www.youtube.com/watch?v=49ttJ4W6R60', icon: Drum },
    { name: '67 BPM', url: 'https://www.youtube.com/watch?v=G4EBjnhy9aM', icon: Drum },
    { name: 'voltmix', url: 'https://www.youtube.com/watch?v=whw1PxFkaos', icon: Drum }
  ]

  // Other preset links
  const environmentPresets = [
    { name: 'Oregon', url: 'https://www.youtube.com/watch?v=nZ3wV6Z68Vk', icon: Trees },
    { name: 'Deep', url: 'https://www.youtube.com/watch?v=rmOzpR0AchA&t', icon: Waves },
    { name: 'Swamp', url: 'https://www.youtube.com/watch?v=2pv3g5SVcfc&t', icon: Droplets },
    { name: 'Brazil', url: 'https://www.youtube.com/watch?v=9ScVvOI32yE', icon: Fish },
    { name: 'Afternoon', url: 'https://www.youtube.com/watch?v=jtjB_Ucn8_k', icon: Sun },
    { name: 'Desert', url: 'https://www.youtube.com/watch?v=v4M6kLRGGCo', icon: Mountain },
    { name: 'Morning', url: 'https://www.youtube.com/watch?v=zGs8ykoH_2Q&', icon: Sun },
    { name: 'Alien', url: 'https://www.youtube.com/watch?v=u9a1EQS_9Wo&list=PLVovUzLdR8iNvRVPUEZ5jd0ibKdKlSZab', icon: Globe },
    { name: 'Mount Shrine', url: 'https://www.youtube.com/watch?v=nVRbAL03GIs&t=5973s', icon: Mountain },
    { name: 'Cosmic City', url: 'https://youtu.be/7rgG3sboipg', icon: Star },
    { name: 'Nuketown', url: 'https://youtu.be/JTVtlfKr8qU', icon: Zap }
  ]


  // Calculate responsive breakpoints for grid - optimized for 4 columns
  const getResponsiveGridClasses = () => {
    return `grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4`
  }

  // Randomize function to load random mix (replaces all slots)
  const handleRandomize = () => {
    if (onLoadRandomMix) {
      onLoadRandomMix()
    } else {
      // Fallback to single preset if no mix function provided
      const allPresets = [
        ...weatherPresets,
        ...environmentPresets,
        ...(userMixes?.filter(mix => mix.config.isSlotPreset).map(mix => ({
          name: mix.name,
          url: mix.config.players[0]?.url || ''
        })) || [])
      ]

      if (allPresets.length > 0) {
        const randomIndex = Math.floor(Math.random() * allPresets.length)
        const randomPreset = allPresets[randomIndex]
        onLoadPresetToAvailableSlot(randomPreset.url)
      }
    }
  }

  // Drag handlers for loading presets to slots
  const handleDragStart = (e: React.DragEvent, url: string, shouldLoop: boolean = false) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ url, shouldLoop }))
    e.dataTransfer.effectAllowed = 'copy'
  }

  const handleDragEnd = () => {
    // Optional: Add visual feedback when drag ends
  }

  // Drag handlers for moving presets between categories
  const handlePresetDragStart = (e: React.DragEvent, presetId: string) => {
    setDraggedPresetId(presetId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', presetId)
    // Prevent default drag to slots
    e.stopPropagation()
  }

  const handlePresetDragEnd = () => {
    setDraggedPresetId(null)
    setDragOverCategory(null)
  }

  const handleCategoryDragOver = (e: React.DragEvent, category: 'textures' | 'loops' | 'user-presets') => {
    if (!draggedPresetId) return
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    setDragOverCategory(category)
  }

  const handleCategoryDragLeave = (e: React.DragEvent) => {
    // Only clear if we're leaving the container, not a child
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX
    const y = e.clientY
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDragOverCategory(null)
    }
  }

  const handleCategoryDrop = (e: React.DragEvent, category: 'textures' | 'loops' | 'user-presets') => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!draggedPresetId) return
    
    const preset = userMixes.find(m => m.id === draggedPresetId)
    if (preset && preset.config.isSlotPreset && preset.config.presetCategory !== category) {
      onHandleUpdatePresetCategory(draggedPresetId, category)
    }
    
    setDraggedPresetId(null)
    setDragOverCategory(null)
  }

  // Filter user presets by category
  const getUserPresetsByCategory = (category: 'textures' | 'loops' | 'user-presets') => {
    return userMixes.filter(mix => 
      mix.config.isSlotPreset && 
      (mix.config.presetCategory || 'user-presets') === category
    )
  }

  const texturePresets = getUserPresetsByCategory('textures')
  const loopPresets = getUserPresetsByCategory('loops')
  const userPresetsDefault = getUserPresetsByCategory('user-presets')


  return (
    <div className="mb-6 border border-theme rounded-sm glass-theme overflow-hidden">
      {/* Header with Collapse Toggle */}
      <div 
        className="p-4 cursor-pointer hover:bg-theme-glass-hover transition-colors"
        onClick={() => onSetFavoritosCollapsed(!favoritosCollapsed)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-mono text-theme tracking-wide">PRESETS</h3>
            {!!user && userMixes && userMixes.filter(mix => mix.config.isSlotPreset).length > 0 && (
              <div className="flex gap-2">
                <span className="text-xs glass-theme text-theme-secondary px-2 py-1 rounded-sm">
                  {userMixes.filter(mix => mix.config.isSlotPreset).length} PRESETS
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Randomize Button - Only show when panel is open */}
            {!favoritosCollapsed && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleRandomize()
                }}
                className="flex items-center gap-1 px-2 py-1 glass-theme hover:bg-theme-glass-hover rounded-sm transition-colors text-xs text-theme hover:text-theme cursor-pointer opacity-30 hover:opacity-100 active:scale-95"
                title="Load random preset"
              >
                <Shuffle size={12} />
                <span className="font-mono">RANDOM</span>
              </button>
            )}
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-secondary font-mono">
                {favoritosCollapsed ? 'EXPAND' : 'COLLAPSE'}
              </span>
              {favoritosCollapsed ? <ChevronDown size={16} className="text-theme-secondary" /> : <ChevronUp size={16} className="text-theme-secondary" />}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Content */}
      <div className={`transition-all duration-300 ease-in-out ${favoritosCollapsed ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100'} overflow-y-auto`}>
        <div className="px-4 pb-4">
          {/* Default Presets */}
          <div className="mb-4">
            {/* Three Column Layout for Textures, Loops, and Presets */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Textures Section */}
              <div
                onDragOver={(e) => handleCategoryDragOver(e, 'textures')}
                onDragLeave={handleCategoryDragLeave}
                onDrop={(e) => handleCategoryDrop(e, 'textures')}
                className={`transition-all duration-200 rounded-sm p-2 ${
                  dragOverCategory === 'textures' && draggedPresetId
                    ? 'bg-accent/20 ring-2 ring-accent border border-accent/50'
                    : ''
                }`}
              >
                <h5 className="text-xs text-accent mb-3 font-mono flex items-center gap-2">
                  TEXTURES:
                  <span className="text-xs text-theme-secondary">
                    ({weatherPresets.length + texturePresets.length} items)
                  </span>
                </h5>
                <div className={`grid gap-2 ${getResponsiveGridClasses()}`}>
                  {weatherPresets.map((preset) => {
                    const IconComponent = preset.icon
                    const isPlaying = isPresetPlaying(preset.url)
                    return (
                      <PresetButton
                        key={preset.name}
                        onClick={() => (onTogglePreset ? onTogglePreset(preset.url) : onLoadPresetToAvailableSlot(preset.url))}
                        icon={<IconComponent size={20} />}
                        variant="icon"
                        size="medium"
                        className={`transition-all duration-200 active:scale-95 ${
                          isPlaying 
                            ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95' 
                            : ''
                        }`}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, preset.url)}
                        onDragEnd={handleDragEnd}
                      >
                        {preset.name}
                      </PresetButton>
                    )
                  })}
                  
                  {/* User Texture Presets */}
                  {texturePresets.map((preset) => {
                    const presetUrl = preset.config.players[0]?.url || ''
                    const isPlaying = isPresetPlaying(presetUrl)
                    return (
                      <PresetButton
                        key={preset.id}
                        onClick={() => (onTogglePreset ? onTogglePreset(presetUrl) : onLoadPresetToAvailableSlot(presetUrl))}
                        variant="icon"
                        size="medium"
                        icon={(() => {
                          const IconComponent = getIconByName(preset.icon)
                          return <IconComponent size={20} className="text-pink-400" />
                        })()}
                        className={`relative group transition-all duration-200 active:scale-95 ${
                          isPlaying 
                            ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95' 
                            : ''
                        } ${draggedPresetId === preset.id ? 'opacity-50' : ''}`}
                        draggable={true}
                        onDragStart={(e) => {
                          e.stopPropagation()
                          handlePresetDragStart(e, preset.id)
                        }}
                        onDragEnd={handlePresetDragEnd}
                      >
                        {preset.name}
                        {/* Action buttons on hover */}
                        <div className="absolute -top-1 -right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleStartEdit(preset)
                            }}
                            className="text-theme-secondary hover:text-yellow-400 p-1 glass-theme rounded-full cursor-pointer transition-colors active:scale-95"
                            title="Edit"
                          >
                            <Edit2 size={8} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onHandleDeleteMix(preset.id)
                            }}
                            className="text-theme-secondary hover:text-red-400 p-1 glass-theme rounded-full cursor-pointer transition-colors active:scale-95"
                            title="Delete"
                          >
                            <X size={8} />
                          </button>
                        </div>
                      </PresetButton>
                    )
                  })}
                </div>
              </div>
              
              {/* Loops Section */}
              <div
                onDragOver={(e) => handleCategoryDragOver(e, 'loops')}
                onDragLeave={handleCategoryDragLeave}
                onDrop={(e) => handleCategoryDrop(e, 'loops')}
                className={`transition-all duration-200 rounded-sm p-2 ${
                  dragOverCategory === 'loops' && draggedPresetId
                    ? 'bg-cyan-400/20 ring-2 ring-cyan-400 border border-cyan-400/50'
                    : ''
                }`}
              >
                <h5 className="text-xs text-cyan-400 mb-3 font-mono flex items-center gap-2">
                  LOOPS:
                  <span className="text-xs text-theme-secondary">
                    ({drumLoops.length + loopPresets.length} items)
                  </span>
                </h5>
                <div className={`grid gap-2 ${getResponsiveGridClasses()}`}>
                  {drumLoops.map((preset) => {
                    const IconComponent = preset.icon
                    const isPlaying = isPresetPlaying(preset.url)
                    return (
                      <PresetButton
                        key={preset.name}
                        onClick={() => (onTogglePreset ? onTogglePreset(preset.url) : onLoadPresetToAvailableSlot(preset.url, true))}
                        icon={<IconComponent size={20} />}
                        variant="icon"
                        size="medium"
                        className={`transition-all duration-200 active:scale-95 ${
                          isPlaying 
                            ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95' 
                            : ''
                        }`}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, preset.url, true)}
                        onDragEnd={handleDragEnd}
                      >
                        {preset.name}
                      </PresetButton>
                    )
                  })}
                  
                  {/* User Loop Presets */}
                  {loopPresets.map((preset) => {
                    const presetUrl = preset.config.players[0]?.url || ''
                    const isPlaying = isPresetPlaying(presetUrl)
                    return (
                      <PresetButton
                        key={preset.id}
                        onClick={() => (onTogglePreset ? onTogglePreset(presetUrl) : onLoadPresetToAvailableSlot(presetUrl, true))}
                        variant="icon"
                        size="medium"
                        icon={(() => {
                          const IconComponent = getIconByName(preset.icon)
                          return <IconComponent size={20} className="text-pink-400" />
                        })()}
                        className={`relative group transition-all duration-200 active:scale-95 ${
                          isPlaying 
                            ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95' 
                            : ''
                        } ${draggedPresetId === preset.id ? 'opacity-50' : ''}`}
                        draggable={true}
                        onDragStart={(e) => {
                          e.stopPropagation()
                          // Support both drag to slots (with loop) and drag to categories
                          handleDragStart(e, presetUrl, true)
                          handlePresetDragStart(e, preset.id)
                        }}
                        onDragEnd={(e) => {
                          handleDragEnd()
                          handlePresetDragEnd()
                        }}
                      >
                        {preset.name}
                        {/* Action buttons on hover */}
                        <div className="absolute -top-1 -right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleStartEdit(preset)
                            }}
                            className="text-theme-secondary hover:text-yellow-400 p-1 glass-theme rounded-full cursor-pointer transition-colors active:scale-95"
                            title="Edit"
                          >
                            <Edit2 size={8} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onHandleDeleteMix(preset.id)
                            }}
                            className="text-theme-secondary hover:text-red-400 p-1 glass-theme rounded-full cursor-pointer transition-colors active:scale-95"
                            title="Delete"
                          >
                            <X size={8} />
                          </button>
                        </div>
                      </PresetButton>
                    )
                  })}
                </div>
              </div>
              
              {/* User Presets Section */}
              <div
                onDragOver={(e) => handleCategoryDragOver(e, 'user-presets')}
                onDragLeave={handleCategoryDragLeave}
                onDrop={(e) => handleCategoryDrop(e, 'user-presets')}
                className={`transition-all duration-200 rounded-sm p-2 ${
                  dragOverCategory === 'user-presets' && draggedPresetId
                    ? 'bg-green-400/20 ring-2 ring-green-400 border border-green-400/50'
                    : ''
                }`}
              >
                <h5 className="text-xs text-green-400 mb-3 font-mono flex items-center gap-2">
                  USER PRESETS:
                  <span className="text-xs text-theme-secondary">
                    ({environmentPresets.length + userPresetsDefault.length} items)
                  </span>
                </h5>
                <div className={`grid gap-2 ${getResponsiveGridClasses()}`}>
                {/* Default Environment Presets */}
                {environmentPresets.map((preset) => {
                  const IconComponent = preset.icon
                  const isPlaying = isPresetPlaying(preset.url)
                  return (
                    <PresetButton
                      key={preset.name}
                      onClick={() => (onTogglePreset ? onTogglePreset(preset.url) : onLoadPresetToAvailableSlot(preset.url))}
                      icon={<IconComponent size={20} />}
                      variant="icon"
                      size="medium"
                      className={`transition-all duration-200 active:scale-95 ${
                        isPlaying 
                          ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95' 
                          : ''
                      }`}
                      draggable={true}
                      onDragStart={(e) => handleDragStart(e, preset.url)}
                      onDragEnd={handleDragEnd}
                    >
                      {preset.name}
                    </PresetButton>
                  )
                })}
                
                {/* User Presets - Appear after defaults */}
                {!!user && userPresetsDefault.map((preset) => {
                  const presetUrl = preset.config.players[0]?.url || ''
                  const isPlaying = isPresetPlaying(presetUrl)
                  return (
                    <PresetButton
                      key={preset.id}
                      onClick={() => (onTogglePreset ? onTogglePreset(presetUrl) : onLoadPresetToAvailableSlot(presetUrl))}
                      variant="icon"
                      size="medium"
                      icon={(() => {
                        const IconComponent = getIconByName(preset.icon)
                        return <IconComponent size={20} className="text-pink-400" />
                      })()}
                      className={`relative group transition-all duration-200 active:scale-95 ${
                        isPlaying 
                          ? 'ring-2 ring-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/50 bg-[var(--theme-accent)]/20 scale-95' 
                          : ''
                      } ${draggedPresetId === preset.id ? 'opacity-50' : ''}`}
                      draggable={true}
                      onDragStart={(e) => {
                        // Support both drag to slots and drag to categories
                        handleDragStart(e, presetUrl)
                        handlePresetDragStart(e, preset.id)
                      }}
                      onDragEnd={(e) => {
                        handleDragEnd()
                        handlePresetDragEnd()
                      }}
                    >
                      {preset.name}
                      {/* Action buttons on hover */}
                      <div className="absolute -top-1 -right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleStartEdit(preset)
                          }}
                          className="text-theme-secondary hover:text-yellow-400 p-1 glass-theme rounded-full cursor-pointer transition-colors active:scale-95"
                          title="Edit"
                        >
                          <Edit2 size={8} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onHandleDeleteMix(preset.id)
                          }}
                          className="text-theme-secondary hover:text-red-400 p-1 glass-theme rounded-full cursor-pointer transition-colors active:scale-95"
                          title="Delete"
                        >
                          <X size={8} />
                        </button>
                      </div>
                    </PresetButton>
                  )
                })}
              </div>
            </div>
            </div>
          </div>
          
          <div className="mt-4 text-xs text-theme-secondary text-center space-y-1">
            <div>Click or drag to load sample</div>
            {!!user && userMixes && userMixes.filter(mix => mix.config.isSlotPreset).length > 0 && (
              <div className="opacity-50">💡 Drag your presets between groups to organize them</div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Preset Dialog */}
      <EditPresetDialog
        isOpen={!!editingPreset}
        preset={editingPreset}
        availableIcons={availableIcons}
        onHandleSave={handleSaveEdit}
        onClose={handleCloseEditDialog}
      />
    </div>
  )
}
