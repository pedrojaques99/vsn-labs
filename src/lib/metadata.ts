import { Metadata } from 'next'

const baseUrl = 'https://vsn-labs.vercel.app'
const defaultImage = {
  url: `${baseUrl}/og-image.png`,
  width: 1200,
  height: 630,
  alt: 'Visant Labs®'
}

/**
 * Helper function to create metadata for pages
 * 
 * @example
 * export const metadata = createPageMetadata({
 *   title: "My Page Title",
 *   description: "Page description",
 *   path: "/my-page",
 *   keywords: ["keyword1", "keyword2"]
 * })
 */
export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  image,
  noindex = false,
}: {
  title: string
  description: string
  path: string
  keywords?: string[]
  image?: {
    url: string
    width?: number
    height?: number
    alt?: string
  }
  noindex?: boolean
}): Metadata {
  const fullUrl = `${baseUrl}${path}`
  const ogImage = image || defaultImage

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: fullUrl,
      siteName: "Visant Labs®",
      images: [ogImage]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url]
    },
    alternates: {
      canonical: fullUrl
    },
    robots: noindex
      ? {
          index: false,
          follow: false
        }
      : {
          index: true,
          follow: true
        }
  }
}



