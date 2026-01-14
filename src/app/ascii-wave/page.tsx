import { WaveAscii } from '@/components/2d'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: "ASCII Wave - Interactive Wave Visualizer",
  description: "Interactive ASCII art wave visualizer. Create beautiful wave patterns using ASCII characters in real-time.",
  keywords: [
    "ascii art", "wave visualizer", "interactive", "ascii wave", "text art",
    "wave effects", "visual effects", "experimental", "visant labs"
  ],
  openGraph: {
    title: "ASCII Wave - Interactive Wave Visualizer",
    description: "Interactive ASCII art wave visualizer. Create beautiful wave patterns using ASCII characters.",
    type: "website",
    url: "https://vsn-labs.vercel.app/ascii-wave",
    siteName: "Visant Labs®",
    images: [
      {
        url: "https://vsn-labs.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "ASCII Wave - Interactive Wave Visualizer"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "ASCII Wave - Interactive Wave Visualizer",
    description: "Interactive ASCII art wave visualizer. Create beautiful wave patterns.",
    images: ["https://vsn-labs.vercel.app/og-image.png"]
  },
  alternates: {
    canonical: "https://vsn-labs.vercel.app/ascii-wave"
  }
}

export default function AsciiWavePage() {
  return <WaveAscii />
} 