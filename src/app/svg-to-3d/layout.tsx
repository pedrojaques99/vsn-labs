import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SVG to 3D Converter | Visant Labs',
  description: 'Convert your SVG files into interactive 3D models. Upload, customize and explore your designs in 3D.',
}

export default function SvgTo3DLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

