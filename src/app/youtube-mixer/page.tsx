import { YouTubeMixer } from '@/components/2d'
import { MixerProvider } from '@/contexts/MixerContext'
import { Metadata } from 'next'

// Função para gerar metadados dinâmicos baseados no mix ID/slug
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ mix?: string }> }): Promise<Metadata> {
  const params = await searchParams
  const mixIdentifier = params.mix
  
  // Se não há mix identifier, usar metadados padrão
  if (!mixIdentifier) {
    return {
      title: "YouTube Mixer - Visant Labs®",
      description: "Mix YouTube videos and audio files in real-time. Create, share and explore music mixes with our experimental audio mixer tool.",
      keywords: ["youtube mixer", "audio mixer", "music mixing", "real-time mixing", "visant labs", "experimental tools"],
      openGraph: {
        title: "YouTube Mixer - Visant Labs®",
        description: "Mix YouTube videos and audio files in real-time. Create, share and explore music mixes.",
        type: "website",
        url: "https://vsn-labs.vercel.app/youtube-mixer",
        siteName: "Visant Labs®",
        images: [
          {
            url: "https://vsn-labs.vercel.app/og-image.png",
            width: 1200,
            height: 630,
            alt: "YouTube Mixer - Visant Labs®"
          }
        ]
      },
      twitter: {
        card: "summary_large_image",
        title: "YouTube Mixer - Visant Labs®",
        description: "Mix YouTube videos and audio files in real-time. Create, share and explore music mixes.",
        images: ["https://vsn-labs.vercel.app/og-image.png"]
      }
    }
  }

  try {
    // Buscar dados do mix no servidor (por ID ou slug)
    const mixData = await getMixData(mixIdentifier)
    
    if (mixData && mixData.is_public) {
      const mixTitle = `"${mixData.name}" - YouTube Mixer`
      const mixDescription = mixData.description || `Listen to "${mixData.name}" - a curated mix of YouTube videos and audio tracks created with YouTube Mixer.`
      const authorName = mixData.profiles?.name || mixData.user_id || "Anonymous"
      const shareUrl = `https://vsn-labs.vercel.app/youtube-mixer?mix=${mixIdentifier}`
      
      return {
        title: mixTitle,
        description: mixDescription,
        keywords: ["youtube mixer", "audio mixer", "music mixing", "ambient", "visant labs", "experimental tools", "ambient music", "youtube mixer", "audio mixer", "music mixing", "real-time mixing", "visant labs", "mount shrine", mixData.name.toLowerCase(), authorName.toLowerCase()],
        authors: [{ name: authorName }],
        openGraph: {
          title: mixTitle,
          description: mixDescription,
          type: "website",
          url: shareUrl,
          siteName: "Visant Labs®",
          locale: "pt_BR",
          images: [
            {
              url: "https://vsn-labs.vercel.app/og-image.png",
              width: 1200,
              height: 630,
              alt: `${mixData.name} - YouTube Mixer`
            }
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: mixTitle,
          description: mixDescription,
          images: ["https://vsn-labs.vercel.app/og-image.png"],
          creator: "@visant.co"
        },
        alternates: {
          canonical: shareUrl
        },
        robots: {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        }
      }
    } else {
      console.log(`Mix "${mixIdentifier}" not found or not public`)
    }
  } catch (error) {
    console.error('Error fetching mix data for metadata:', error)
    // Não fazer throw aqui, apenas log e continuar com fallback
  }

  // Fallback para metadados padrão se houver erro
  return {
    title: "YouTube Mixer - Visant Labs®",
    description: "Mix YouTube videos and audio files in real-time. Create, share and explore music mixes with our experimental audio mixer tool.",
  }
}

// Função para buscar dados do mix no servidor (por ID ou slug)
async function getMixData(mixIdentifier: string) {
  try {
    // Verificar se as variáveis de ambiente estão disponíveis
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.warn('Supabase environment variables not available for mix data fetch')
      return null
    }

    // Check if it's a UUID (ID format) or slug
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    const isUuid = uuidRegex.test(mixIdentifier)
    
    // Construir query parameters separadamente para evitar problemas de encoding
    const params = new URLSearchParams()
    if (isUuid) {
      params.append('id', `eq.${mixIdentifier}`)
    } else {
      params.append('slug', `eq.${mixIdentifier}`)
    }
    params.append('is_public', 'eq.true')
    params.append('select', '*')
    
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/mixes?${params.toString()}`
    
    console.log('🔍 [GET_MIX_DATA] Fetching:', {
      mixIdentifier,
      isUuid,
      queryParams: params.toString(),
      url: url.replace(process.env.NEXT_PUBLIC_SUPABASE_URL || '', '[URL_HIDDEN]')
    })
    
    // Usar fetch diretamente para buscar dados do mix
    const response = await fetch(url, {
      headers: {
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      // Adicionar timeout para evitar travamentos
      signal: AbortSignal.timeout(5000)
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Failed to fetch mix data: ${response.status} ${response.statusText}`, {
        url: url.replace(process.env.NEXT_PUBLIC_SUPABASE_URL || '', '[URL_HIDDEN]'),
        error: errorText
      })
      return null
    }
    
    const data = await response.json()
    console.log('✅ [GET_MIX_DATA] Response:', data)
    return data[0] || null
  } catch (error) {
    console.error('Error fetching mix data:', error)
    return null
  }
}

export default function YouTubeMixerPage() {
  return (
    <MixerProvider>
      <YouTubeMixer />
    </MixerProvider>
  )
}