'use client'

import React from 'react'
import { X, Coffee, ExternalLink } from 'lucide-react'
import { TextButton } from '@/components/shared'
import Link from 'next/link'

interface ChangelogDialogProps {
  isOpen: boolean
  onClose: () => void
}

export default function ChangelogDialog({ isOpen, onClose }: ChangelogDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[80vh] overflow-y-auto glass-theme-static rounded-lg shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-black z-10 border-b border-[var(--theme-glass-border)] p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-mono font-bold text-[var(--theme-text)]">CHANGELOG</h2>
            <p className="text-sm text-[var(--theme-text-secondary)] mt-1">YouTube Mixer v0.2.4</p>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] transition-colors p-1 cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Version 0.2.4 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
              <h3 className="text-lg font-mono font-bold text-cyan-400">v0.2.4 - Preset Management & Database Fixes</h3>
              <span className="text-xs text-[var(--theme-text-secondary)] glass-theme px-2 py-1 rounded">LATEST</span>
            </div>
            
            <div className="ml-5 space-y-3">
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎛️ Preset Editing Improvements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Dialog-based preset editing with focus mode (similar to SlotPresetDialog)</li>
                  <li>• Visual consistency: User presets now match default presets in size and appearance</li>
                  <li>• Icon picker with consistent glass-theme styling throughout</li>
                  <li>• Improved icon selection UX with hover states and visual feedback</li>
                  <li>• Keyboard shortcuts: Enter to save, Escape to cancel</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🔧 Database & Backend Fixes</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Fixed icon column selection in getUserMixes query for liked mixes</li>
                  <li>• Added icon field migration script for Supabase</li>
                  <li>• Improved icon handling with case-insensitive matching</li>
                  <li>• Icon now properly persists after selection and saving</li>
                  <li>• Enhanced error handling for missing database columns</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎨 UI Consistency</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Standardized PresetButton usage across all preset types</li>
                  <li>• Uniform icon sizing (20px) for all presets</li>
                  <li>• Consistent glass-theme styling in icon picker</li>
                  <li>• Better visual hierarchy in preset panels</li>
                  <li>• Improved hover states and transitions</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">⚡ Technical Enhancements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Created EditPresetDialog component for modal-based editing</li>
                  <li>• Refactored PresetPanel to remove inline editing logic</li>
                  <li>• Improved type safety with better icon handling</li>
                  <li>• Optimized preset icon lookup with fallback handling</li>
                  <li>• Better separation of concerns in preset management</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 0.2.3 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <h3 className="text-lg font-mono font-bold text-purple-400">v0.2.3 - UI/UX Refinements & Mobile Adaptations</h3>
            </div>
            
            <div className="ml-5 space-y-3">
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎛️ Enhanced Controls</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Full Screen Mode with improved vertical centering and responsiveness</li>
                  <li>• Master Controls Bar button reordering (Volume {'>'} Settings {'>'} Full Screen)</li>
                  <li>• Quick Action Buttons: Hide Videos & Clear All Slots (icon-only, next to Hide Slots)</li>
                  <li>• Sort Order Toggle: Independent button to reverse mix order (newest/oldest)</li>
                  <li>• Share Current Mix: New button to share unsaved mixes via URL</li>
                  <li>• Keyboard Shortcuts: Arrow keys (← →) for playlist, Ctrl+F for fullscreen</li>
                  <li>• Keyboard Help Dialog: Now a dedicated component with all shortcuts</li>
                  <li>• ESC key exits fullscreen mode and closes dialogs</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎨 Visual Improvements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Dialogs Consistency: Standardized UI/UX across all dialog components</li>
                  <li>• Interactive Title: Dynamic glitch effect on &quot;[YOUTUBE MIXER]&quot; text</li>
                  <li>• Sort Order Icon: Visual indicators for ascending/descending order</li>
                  <li>• Random Button: Subtle opacity (30%) for both Preset and Public Mixes panels</li>
                  <li>• Improved hover states and micro-interactions throughout</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">📱 Mobile & Accessibility</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Mobile Block Dialog: Informs users about OS limitations for mix loading</li>
                  <li>• Background video completely disabled from user interaction</li>
                  <li>• Hide Slots now collapses content instead of just reducing opacity</li>
                  <li>• Hide Panels & Hide Slots buttons have subtle opacity when not hovered</li>
                  <li>• Simplified Random Mix function in Public Mixes Panel</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🔧 Technical Enhancements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Fixed: Video titles now persist when saving and loading mixes</li>
                  <li>• Keyboard Help Dialog refactored as dedicated component</li>
                  <li>• YouTube API configured to show related videos on end</li>
                  <li>• Optimized state management for better performance</li>
                  <li>• Improved URL sharing with generateSlotsUrl utility</li>
                  <li>• Enhanced TypeScript types for better code safety</li>
                  <li>• Cleaner component architecture and reduced code duplication</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 0.2.2 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <h3 className="text-lg font-mono font-bold text-purple-400">v0.2.2 - Background Video & CSS Fixes</h3>
            </div>
            
            <div className="ml-5 space-y-3">
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎬 Background Video Enhancement</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Background video now mirrors slot 1 content automatically</li>
                  <li>• Toggle background video on/off in Master Controls Bar</li>
                  <li>• Optimized video quality and performance for background</li>
                  <li>• Visual indicator when background video is active</li>
                  <li>• Seamless integration with existing video controls</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🔧 Technical Improvements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Fixed CSS @theme at-rule compatibility issue</li>
                  <li>• Improved CSS custom properties structure</li>
                  <li>• Enhanced theme system stability</li>
                  <li>• Better error handling for video loading</li>
                  <li>• Optimized component re-rendering performance</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎨 UI Polish</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Cleaner code structure and organization</li>
                  <li>• Improved hover states and transitions</li>
                  <li>• Better visual feedback for user interactions</li>
                  <li>• Enhanced accessibility features</li>
                  <li>• Consistent styling across all components</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 0.2.1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <h3 className="text-lg font-mono font-bold text-purple-400">v0.2.1 - Playlist Controls & UI Polish</h3>
            </div>
            
            <div className="ml-5 space-y-3">
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎵 Enhanced Playlist Support</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Master Controls Bar now shows playlist navigation when active</li>
                  <li>• Play/Pause button positioned between Previous/Next controls</li>
                  <li>• Shuffle button for playlist randomization</li>
                  <li>• Individual slot shuffle controls in header area</li>
                  <li>• Improved playlist detection and handling</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎨 UI/UX Improvements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Collapsible panels with floating toggle button</li>
                  <li>• Ultra-compact spacing between panels (4px gaps)</li>
                  <li>• Subtle hover effects on Master Controls Bar</li>
                  <li>• Empty slot state with centered content and hover labels</li>
                  <li>• Minimum height (250px) for consistent slot sizing</li>
                  <li>• Hidden video player and controls when slot is empty</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">⚡ Performance & Polish</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Optimized hover states and transitions</li>
                  <li>• Better visual hierarchy in empty states</li>
                  <li>• Improved accessibility with proper focus states</li>
                  <li>• CSS compatibility fixes (line-clamp property)</li>
                  <li>• Cleaner code structure and component organization</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 0.2.0 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <h3 className="text-lg font-mono font-bold text-purple-400">v0.2.0 - Dynamic Theme System</h3>
            </div>
            
            <div className="ml-5 space-y-3">
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎨 Complete Theme Overhaul</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Dynamic theme system with CSS variables</li>
                  <li>• Custom color picker for background and accent colors</li>
                  <li>• Automatic text color adjustment based on contrast</li>
                  <li>• Light/Dark mode toggle functionality</li>
                  <li>• Real-time theme application across all components</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🔧 UI Improvements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• All components now use theme-aware styling</li>
                  <li>• Volume sliders respond to custom accent colors</li>
                  <li>• Master Controls Bar spacing optimized</li>
                  <li>• Grid layout button redesigned with theme integration</li>
                  <li>• Glass effect maintained without unwanted hover effects</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">⚡ Technical Enhancements</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• ThemeContext with React Context API</li>
                  <li>• localStorage persistence for theme preferences</li>
                  <li>• CSS custom properties for dynamic theming</li>
                  <li>• Optimized build process and performance</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 0.1.1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <h3 className="text-lg font-mono font-bold text-green-400">v0.1.1 - Play Count Tracking</h3>
            </div>
            
            <div className="ml-5 space-y-3">
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">📊 Analytics & Tracking</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Play count tracking for public mixes</li>
                  <li>• Automatic play count increment on mix load</li>
                  <li>• Play count display in explore panel</li>
                  <li>• Sort mixes by play count (most popular)</li>
                  <li>• Real-time analytics for creators</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎵 Enhanced Discovery</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Popular mixes sorting option</li>
                  <li>• Play count indicators (❤️ likes • ▶️ plays)</li>
                  <li>• Better mix discovery through popularity</li>
                  <li>• Community engagement metrics</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 0.1.0 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
              <h3 className="text-lg font-mono font-bold text-cyan-400">v0.1.0 - Initial Release</h3>
            </div>
            
            <div className="ml-5 space-y-3">
              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎵 Core Features</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• 4-slot YouTube mixer with real-time audio mixing</li>
                  <li>• Support for YouTube videos and playlists</li>
                  <li>• MP3 file upload and playback</li>
                  <li>• Individual volume controls per slot</li>
                  <li>• Global volume control</li>
                  <li>• Play/pause controls for each slot</li>
                  <li>• Loop functionality for individual tracks</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎛️ Advanced Controls</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Playback rate adjustment (0.5x - 2x)</li>
                  <li>• Seek to specific time positions</li>
                  <li>• Auto-play functionality</li>
                  <li>• Video thumbnail visibility toggle</li>
                  <li>• Dynamic grid layouts (1, 2, 4 columns)</li>
                  <li>• Responsive design for all screen sizes</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">💾 Save & Share</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Save mixes to personal library</li>
                  <li>• Create slot presets for quick loading</li>
                  <li>• Share mixes via public links</li>
                  <li>• Explore community-created mixes</li>
                  <li>• Like and favorite mixes</li>
                  <li>• Random mix generator</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🎨 User Experience</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• Drag & drop presets between slots</li>
                  <li>• Recent URLs with auto-complete</li>
                  <li>• Toast notifications for user feedback</li>
                  <li>• Keyboard shortcuts and accessibility</li>
                  <li>• Modern, clean interface design</li>
                  <li>• Real-time visual feedback</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-[var(--theme-text)] mb-2">🔧 Technical Features</h4>
                <ul className="text-sm text-[var(--theme-text)] space-y-1 ml-4 opacity-90">
                  <li>• YouTube API integration</li>
                  <li>• Supabase backend for data persistence</li>
                  <li>• Google OAuth authentication</li>
                  <li>• Real-time audio processing</li>
                  <li>• Cross-browser compatibility</li>
                  <li>• Mobile-responsive design</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Recent Updates */}
          <div className="border-t border-[var(--theme-glass-border)] pt-6">
            <h3 className="text-lg font-mono font-bold text-[var(--theme-text)] mb-4">🔄 Recent Updates</h3>
            
            <div className="space-y-3">
              <div className="glass-theme p-3 rounded">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>
                  <span className="text-sm font-mono text-cyan-400">Latest</span>
                </div>
                <p className="text-sm text-[var(--theme-text)] opacity-90">Fullscreen keyboard shortcut (Ctrl+F), playlist navigation (← →), video title persistence in saved mixes, and inverted background video toggle</p>
              </div>

              <div className="glass-theme p-3 rounded">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>
                  <span className="text-sm font-mono text-cyan-400">Recent</span>
                </div>
                <p className="text-sm text-[var(--theme-text)] opacity-90">Interactive title animation, mobile block dialog, and share current mix functionality</p>
              </div>

              <div className="glass-theme p-3 rounded">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span className="text-sm font-mono text-purple-400">Recent</span>
                </div>
                <p className="text-sm text-[var(--theme-text)] opacity-90">Background video enhancement with slot 1 mirroring and CSS compatibility fixes</p>
              </div>

              <div className="glass-theme p-3 rounded">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span className="text-sm font-mono text-purple-400">Recent</span>
                </div>
                <p className="text-sm text-[var(--theme-text)] opacity-90">Enhanced playlist controls with Master Controls Bar integration and UI polish</p>
              </div>

              <div className="glass-theme p-3 rounded border border-[var(--theme-glass-border)]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
                  <span className="text-sm font-mono text-indigo-400">Recent</span>
                </div>
                <p className="text-sm text-[var(--theme-text)] opacity-90">Complete theme system overhaul with custom colors and real-time updates</p>
              </div>
            </div>
          </div>

          {/* Support Section */}
          <div className="border-t border-[var(--theme-glass-border)] pt-6">
            <h3 className="text-lg font-mono font-bold text-[var(--theme-text)] mb-4">💝 Support the Project</h3>
            <p className="text-sm text-[var(--theme-text-secondary)] mb-4">
              This is an experimental tool created as part of Visant Labs. 
              Your support helps us continue developing creative tools and experiences.
            </p>
            
            <div className="flex gap-3">
              <Link href="/donate" target="_blank" rel="noopener noreferrer">
                <TextButton
                  onClick={() => {}}
                  icon={<Coffee size={16} />}
                  variant="primary"
                  size="medium"
                >
                  DONATE
                </TextButton>
              </Link>
              
              <Link href="/jaques-profile" target="_blank" rel="noopener noreferrer">
                <TextButton
                  onClick={() => {}}
                  icon={<ExternalLink size={16} />}
                  variant="secondary"
                  size="medium"
                >
                  CREATOR
                </TextButton>
              </Link>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-[var(--theme-glass-border)] pt-4">
            <p className="text-xs text-[var(--theme-text-secondary)] text-center opacity-60">
              © 2025 VISANT LABS • EXPERIMENTAL TOOLS
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
