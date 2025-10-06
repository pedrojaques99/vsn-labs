'use client'

import { useEffect } from 'react'

interface MixStructuredDataProps {
  mix: {
    id: string
    name: string
    slug?: string
    description?: string
    is_public: boolean
    likes_count: number
    plays_count: number
    created_at: string
    updated_at: string
    profiles?: {
      name: string
    }
    config: {
      players: Array<{
        url: string
        videoTitle?: string
        type: 'youtube' | 'audio'
      }>
    }
  }
  baseUrl: string
}

export default function MixStructuredData({ mix, baseUrl }: MixStructuredDataProps) {
  useEffect(() => {
    if (!mix.is_public) return

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'MusicPlaylist',
      name: mix.name,
      description: mix.description || `A curated mix of YouTube videos and audio tracks: ${mix.name}`,
      url: `${baseUrl}/youtube-mixer?mix=${mix.slug || mix.id}`,
      author: {
        '@type': 'Person',
        name: mix.profiles?.name || 'Anonymous'
      },
      creator: {
        '@type': 'Organization',
        name: 'Visant Labs®',
        url: baseUrl
      },
      dateCreated: mix.created_at,
      dateModified: mix.updated_at,
      interactionStatistic: [
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/LikeAction',
          userInteractionCount: mix.likes_count
        },
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/ListenAction',
          userInteractionCount: mix.plays_count
        }
      ],
      numTracks: mix.config.players.length,
      track: mix.config.players.map((player, index) => ({
        '@type': 'MusicRecording',
        position: index + 1,
        name: player.videoTitle || `Track ${index + 1}`,
        url: player.url,
        recordingOf: {
          '@type': 'MusicComposition',
          name: player.videoTitle || `Track ${index + 1}`
        }
      })),
      inLanguage: 'pt-BR',
      genre: 'Electronic',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock'
      },
      provider: {
        '@type': 'Organization',
        name: 'Visant Labs®',
        url: baseUrl,
        logo: `${baseUrl}/og-image.png`
      }
    }

    // Remove existing structured data script if any
    const existingScript = document.getElementById('mix-structured-data')
    if (existingScript) {
      existingScript.remove()
    }

    // Add new structured data script
    const script = document.createElement('script')
    script.id = 'mix-structured-data'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify(structuredData, null, 2)
    document.head.appendChild(script)

    return () => {
      const scriptToRemove = document.getElementById('mix-structured-data')
      if (scriptToRemove) {
        scriptToRemove.remove()
      }
    }
  }, [mix, baseUrl])

  return null
}
