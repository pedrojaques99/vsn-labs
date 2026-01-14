'use client'

import { InteractiveASCII } from '@/components/shared'

interface HeroSectionProps {
  isDarkMode: boolean
  showLoadingText: boolean
}

export const HeroSection = ({ isDarkMode, showLoadingText }: HeroSectionProps) => {
  return (
    <>
      {/* Interactive ASCII Art */}
      <div className="flex flex-col items-center justify-center py-16">
        <InteractiveASCII 
          isDarkMode={isDarkMode} 
          avatarSrc="/avatars/visant.png"
          avatarAlt="Visant Labs Avatar"
          avatarRotation={0}
          scrollProgress={0}
          characterSpacing={0}
        />
        <div className="mt-8 text-center">
          <div className={`text-lg mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            EXPERIMENTAL DESIGN STUDIO • CREATIVE TECHNOLOGY LAB • BRAZILIAN
          </div>
          <div className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
            SPECIALIZING IN BRANDING • DIGITAL INNOVATION • INTERACTIVE EXPERIENCES • VISUAL SYSTEMS
          </div>
        </div>
      </div>
    </>
  )
}
