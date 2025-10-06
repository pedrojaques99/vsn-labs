/**
 * Utility functions for the YouTube Mixer
 */

/**
 * Generate a URL-friendly slug from a string
 * @param text - The text to convert to slug
 * @returns A URL-friendly slug
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    // Remove special characters and replace spaces with hyphens
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Generate a unique slug by appending a number if needed
 * @param baseSlug - The base slug
 * @param existingSlugs - Array of existing slugs to check against
 * @returns A unique slug
 */
export function generateUniqueSlug(baseSlug: string, existingSlugs: string[]): string {
  let slug = baseSlug
  let counter = 1
  
  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`
    counter++
  }
  
  return slug
}

/**
 * Extract mix identifier from URL (supports both ID and slug)
 * @param url - The URL to parse
 * @returns Object with mix identifier and type
 */
export function extractMixIdentifier(url: string): { id?: string; slug?: string; type: 'id' | 'slug' | null } {
  try {
    const urlObj = new URL(url)
    const mixParam = urlObj.searchParams.get('mix')
    
    if (!mixParam) {
      return { type: null }
    }
    
    // Check if it's a UUID (ID format)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (uuidRegex.test(mixParam)) {
      return { id: mixParam, type: 'id' }
    }
    
    // Otherwise, treat as slug
    return { slug: mixParam, type: 'slug' }
  } catch {
    return { type: null }
  }
}

/**
 * Generate a shareable URL for a mix
 * @param mix - The mix object
 * @param baseUrl - The base URL of the application
 * @param useSlug - Whether to use slug instead of ID
 * @returns The shareable URL
 */
export function generateShareUrl(mix: { id: string; slug?: string; name: string }, baseUrl: string, useSlug = true): string {
  const identifier = useSlug && mix.slug ? mix.slug : mix.id
  return `${baseUrl}/youtube-mixer?mix=${identifier}&autoplay=1`
}

/**
 * Generate URL with current slots state
 * @param players - Array of current players/slots
 * @param baseUrl - The base URL of the application
 * @returns URL with slots encoded
 */
export function generateSlotsUrl(players: Array<{ id: string; url?: string; videoId?: string; type: string }>, baseUrl: string): string {
  const activeSlots = players
    .filter(player => player.url && player.type === 'youtube')
    .map(player => ({
      slot: player.id,
      videoId: player.videoId || extractVideoIdFromUrl(player.url!)
    }))
    .filter(slot => slot.videoId)

  // Always return clean URL when no active slots
  if (activeSlots.length === 0) {
    return `${baseUrl}/youtube-mixer`
  }

  const slotsParam = activeSlots
    .map(slot => `${slot.slot}:${slot.videoId}`)
    .join(',')

  return `${baseUrl}/youtube-mixer?slots=${encodeURIComponent(slotsParam)}`
}

/**
 * Extract video ID from YouTube URL
 * @param url - YouTube URL
 * @returns Video ID or null
 */
function extractVideoIdFromUrl(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  
  return null
}

/**
 * Parse slots from URL parameters
 * @param url - Current URL
 * @returns Array of slot configurations
 */
export function parseSlotsFromUrl(url: string): Array<{ slotId: string; videoId: string }> {
  try {
    const urlObj = new URL(url)
    const slotsParam = urlObj.searchParams.get('slots')
    
    if (!slotsParam) return []
    
    return decodeURIComponent(slotsParam)
      .split(',')
      .map(slotStr => {
        const [slotId, videoId] = slotStr.split(':')
        return { slotId, videoId }
      })
      .filter(slot => slot.slotId && slot.videoId)
  } catch {
    return []
  }
}

/**
 * Update browser URL without page reload
 * @param url - New URL to set
 * @param replace - Whether to replace current history entry
 */
export function updateBrowserUrl(url: string, replace = false): void {
  if (typeof window === 'undefined') return
  
  if (replace) {
    window.history.replaceState({}, '', url)
  } else {
    window.history.pushState({}, '', url)
  }
}