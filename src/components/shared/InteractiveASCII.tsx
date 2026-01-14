'use client'

import { useEffect, useState, useRef, useCallback } from 'react'

interface WavePoint {
  x: number
  y: number
  originalX: number
  originalY: number
  char: string
  opacity: number
  scale: number
}

interface InteractiveASCIIProps {
  isDarkMode: boolean
  asciiArt?: string
  avatarSrc?: string
  avatarAlt?: string
  avatarRotation?: number
  scrollProgress?: number
  characterSpacing?: number
}

export const InteractiveASCII = ({ 
  isDarkMode, 
  asciiArt = ` 

 ##:  :##   ######    :####:     :##:    ###   ##  ########
 ##    ##   ######   :######      ##     ###   ##  ########
 :##  ##:     ##     ##:  :#     ####    ###:  ##     ##
 :##  ##:     ##     ##          ####    ####  ##     ##
  ## .##      ##     ###:       :#  #:   ##:#: ##     ##
  ##::##      ##     :#####:     #::#    ## ## ##     ##
  ##::##      ##      .#####:   ##  ##   ## ## ##     ##
  :####:      ##         :###   ######   ## :#:##     ##
  .####.      ##           ##  .######.  ##  ####     ##
   ####       ##     #:.  :##  :##  ##:  ##  :###     ##
   ####     ######   #######:  ###  ###  ##   ###     ##
    ##      ######   .#####:   ##:  :##  ##   ###     ##   
      
      
      
                                                            `,
  avatarSrc,
  avatarAlt = "Avatar",
  avatarRotation = 0,
  scrollProgress = 0,
  characterSpacing = 0
}: InteractiveASCIIProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [wavePoints, setWavePoints] = useState<WavePoint[]>([])

  // Generate points from ASCII art
  const generatePointsFromASCII = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const points: WavePoint[] = []
    const lines = asciiArt.trim().split('\n')
    // Animate charSize and lineHeight based on scroll progress
    const baseCharSize = 20
    const baseLineHeight = 20
    const charSize = baseCharSize + (scrollProgress * 20) // Grows from 30 to 50
    const lineHeight = baseLineHeight + (scrollProgress * 20) // Grows from 30 to 50
    
    const totalWidth = Math.max(...lines.map(line => line.length)) * charSize * 0.6
    const totalHeight = lines.length * lineHeight
    
    const startX = (canvas.width - totalWidth) / 2
    const startY = (canvas.height - totalHeight) / 2

    lines.forEach((line, lineIndex) => {
      for (let charIndex = 0; charIndex < line.length; charIndex++) {
        const char = line[charIndex]
        if (char !== ' ') {
          const x = startX + charIndex * charSize * 0.6
          const y = startY + lineIndex * lineHeight
          
          points.push({
            x,
            y,
            originalX: x,
            originalY: y,
            char,
            opacity: 0.8,
            scale: 1
          })
        }
      }
    })

    setWavePoints(points)
  }, [asciiArt, scrollProgress])

  // Calculate point position with vortex effect
  const calculatePointPosition = useCallback((point: WavePoint) => {
    const dx = point.originalX - mousePos.x
    const dy = point.originalY - mousePos.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    let newX = point.originalX + (characterSpacing * 5)
    let newY = point.originalY
    let opacity = 0.7
    let scale = 0.5
    let glow = 0
    
    const cursorRadius = 150
    const glowRadius = 80
    
    if (distance <= cursorRadius) {
      const dirX = dx / distance
      const dirY = dy / distance
      
      const tangX = -dirY
      const tangY = dirX
      
      const vortexIntensity = 1
      const falloff = Math.max(0, 1 - distance / cursorRadius)
      const attract = 0.05
      
      const tangentialForce = vortexIntensity * falloff
      const attractionForce = attract * falloff
      
      newX = point.originalX + tangX * tangentialForce * 15 - dirX * attractionForce * 10
      newY = point.originalY + tangY * tangentialForce * 15 - dirY * attractionForce * 10
      
      const timeOffset = Date.now() * 0.001
      const subtleX = Math.sin(timeOffset + point.originalX * 0.01) * 0.3
      const subtleY = Math.cos(timeOffset + point.originalY * 0.01) * 0.3
      
      newX += subtleX
      newY += subtleY
      
      if (distance <= glowRadius) {
        const glowFalloff = Math.max(0, 1 - distance / glowRadius)
        glow = glowFalloff * 0.5
        opacity = Math.min(1, 0.7 + glow)
        scale = 0.5 + glowFalloff * 0.15
      }
    }
    
    scale += Math.sin(Date.now() * 0.001 + point.originalX * 0.005) * 0.02
    
    return {
      x: newX,
      y: newY,
      char: point.char,
      opacity,
      scale,
      glow
    }
  }, [mousePos, characterSpacing])

  // Render function
  const render = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Animate font size based on scroll progress
    const baseFontSize = 32
    const fontSize = baseFontSize + (scrollProgress * 20) // Grows from 32 to 52
    ctx.font = `${fontSize}px "Courier New", monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    wavePoints.forEach(point => {
      const calculated = calculatePointPosition(point)
      
      ctx.save()
      ctx.globalAlpha = calculated.opacity
      
      if (calculated.glow > 0) {
        ctx.shadowColor = '#52ddeb'
        ctx.shadowBlur = 4 + calculated.glow * 12
        ctx.fillStyle = `rgba(82, 221, 235, ${0.6 + calculated.glow * 0.4})`
      } else {
        ctx.shadowBlur = 0
        ctx.fillStyle = '#2F474BFF'
      }
      
      ctx.translate(calculated.x, calculated.y)
      ctx.scale(calculated.scale, calculated.scale)
      
      ctx.fillText(calculated.char, 0, 0)
      ctx.restore()
    })

    animationRef.current = requestAnimationFrame(render)
  }, [wavePoints, calculatePointPosition, scrollProgress])

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const updateCanvasSize = () => {
      const container = canvas.parentElement
      if (container) {
        canvas.width = container.offsetWidth
        canvas.height = container.offsetHeight
        generatePointsFromASCII()
      }
    }

    updateCanvasSize()
    window.addEventListener('resize', updateCanvasSize)

    return () => {
      window.removeEventListener('resize', updateCanvasSize)
    }
  }, [generatePointsFromASCII])

  // Mouse move handler
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
    }

    canvas.addEventListener('mousemove', handleMouseMove)
    return () => canvas.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Start animation
  useEffect(() => {
    if (wavePoints.length > 0) {
      animationRef.current = requestAnimationFrame(render)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [wavePoints, render])

  return (
    <div className="relative w-full h-90 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ width: '100%', height: '100%' }}
      />
      {/* Avatar overlay */}
      {avatarSrc && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div 
            className="relative"
                     style={{
                       transform: `rotate(${avatarRotation + (scrollProgress * 180)}deg) scale(${1 - (scrollProgress * 1)}) translateY(${-scrollProgress * 100}px)`,
                       transition: 'transform 200ms ease-out'
                     }}
          >
            <img 
              src={avatarSrc} 
              alt={avatarAlt}
              className={`w-16 h-16 rounded-full border shadow-md opacity-90 hover:opacity-100 transition-opacity duration-300 ${
                isDarkMode 
                  ? 'border-cyan-400/20 shadow-cyan-400/8' 
                  : 'border-cyan-600/30 shadow-cyan-600/12 invert'
              }`}
            />
            {/* Glow effect */}
            <div className={`absolute inset-0 w-16 h-16 rounded-full animate-pulse blur-sm ${
              isDarkMode 
                ? 'bg-cyan-400/2' 
                : 'bg-cyan-600/6'
            }`}></div>
          </div>
        </div>
      )}
    </div>
  )
}
