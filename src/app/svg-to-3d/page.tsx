'use client'

import { SvgTo3DConverter, SvgTo3DProvider } from '@/components/3d/svg-to-3d'
import { ThemeProvider } from '@/contexts/ThemeContext'

export default function SvgTo3DPage() {
  return (
    <ThemeProvider>
      <SvgTo3DProvider>
        <div className="fixed inset-0 w-full h-full overflow-hidden">
          <SvgTo3DConverter />
        </div>
      </SvgTo3DProvider>
    </ThemeProvider>
  )
}

