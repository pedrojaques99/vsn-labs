import { WaveAsciiVortex } from '@/components/2d'
import { createPageMetadata } from '@/lib/metadata'

export const metadata = createPageMetadata({
  title: "ASCII Vortex - Image to ASCII Art Converter",
  description: "Convert images to ASCII art with vortex effect. Interactive image-to-ASCII converter with real-time processing.",
  path: "/ascii-vortex",
  keywords: [
    "ascii art", "image converter", "ascii vortex", "text art", "image to ascii",
    "ascii generator", "visual effects", "experimental", "visant labs"
  ]
})

export default function AsciiVortexPage() {
  return (
    <div className="w-full h-screen">
      <WaveAsciiVortex />
    </div>
  )
}
