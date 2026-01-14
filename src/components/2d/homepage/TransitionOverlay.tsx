'use client'

interface TransitionOverlayProps {
  showTransitionOverlay: boolean
  transitionStep: number
}

export const TransitionOverlay = ({ showTransitionOverlay, transitionStep }: TransitionOverlayProps) => {
  if (!showTransitionOverlay) return null

  return (
    <div className="fixed inset-0 pointer-events-none transition-all duration-500 ease-out" style={{ zIndex: 35 }}>
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white/80">
          <div className="text-lg font-medium mb-2 animate-pulse">
            {transitionStep === 1 ? 'SWITCHING TO EXPLORE MODE...' : 'LOADING CONTENT...'}
          </div>
          <div className="w-8 h-8 border-2 border-white/40 rounded-full mx-auto">
            <div className="w-2 h-2 bg-white/60 rounded-full mt-2 mx-auto animate-spin"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
