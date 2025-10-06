import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://vsn-labs.vercel.app'
  
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${baseUrl}/youtube-mixer`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/donate`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/jaques-profile`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/pedro-xavier`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/vsn-labs`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ]

  try {
    // Fetch public mixes from Supabase
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/mixes?is_public=eq.true&select=slug,updated_at`, {
      headers: {
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''}`,
      },
      next: { revalidate: 3600 } // Cache for 1 hour
    })

    if (response.ok) {
      const mixes = await response.json()
      
      // Add dynamic mix pages to sitemap
      const mixPages: MetadataRoute.Sitemap = mixes.map((mix: { slug: string; updated_at: string }) => ({
        url: `${baseUrl}/youtube-mixer?mix=${mix.slug}`,
        lastModified: new Date(mix.updated_at),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      }))

      return [...staticPages, ...mixPages]
    }
  } catch (error) {
    console.error('Error fetching mixes for sitemap:', error)
  }

  // Return only static pages if there's an error
  return staticPages
}
