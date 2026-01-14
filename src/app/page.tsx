import { VisantHomepage } from '@/components/2d'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: "Visant Labs® - Experimental Interactive Design Lab",
  description: "Experimental interactive design lab creating innovative digital experiences, audio visualizers, and creative technology tools. Brazilian independent studio by Pedro Jaques.",
  keywords: [
    "brazilian", "pedro jaques", "pedro xavier", "visant co. studio", 
    "wave effects", "audio visualizer", "ASCII art", "interactive", 
    "visual effects", "experimental", "design", "lab", "creative technology",
    "digital experiences", "youtube mixer", "real-time mixing", "audio tools"
  ],
  openGraph: {
    title: "Visant Labs® - Experimental Interactive Design Lab",
    description: "Creating innovative digital experiences, audio visualizers, and creative technology tools. Brazilian independent studio by Pedro Jaques.",
    type: "website",
    url: "https://vsn-labs.vercel.app",
    siteName: "Visant Labs®",
    images: [
      {
        url: "https://vsn-labs.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "Visant Labs® - Experimental Interactive Design Lab"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Visant Labs®",
    description: "Experimental interactive design lab creating innovative digital experiences and creative technology tools.",
    creator: "@visant.co",
    images: ["https://vsn-labs.vercel.app/og-image.png"]
  },
  alternates: {
    canonical: "https://vsn-labs.vercel.app"
  }
}

export default function Home() {
  return <VisantHomepage />
}