import { GridPaint } from '@/components/2d'
import { createPageMetadata } from '@/lib/metadata'

export const metadata = createPageMetadata({
  title: "Grid Paint - Interactive Grid Painting Tool",
  description: "Create pixel art and grid-based designs with our interactive grid painting tool. Paint, draw, and create patterns on a customizable grid.",
  path: "/grid-paint",
  keywords: [
    "grid paint", "pixel art", "grid painting", "interactive tool", "drawing tool",
    "creative tool", "pixel editor", "grid editor", "visant labs"
  ]
})

export default function GridPaintPage() {
  return <GridPaint />
}
