'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Settings, Upload, ImageIcon, X, Download } from 'lucide-react'
import Tooltip from './Tooltip'
import { useCanvasExport } from '@/hooks'

const DEFAULT_ASCII_CHARS = '!@#$%^&*()XO|ALWA'

interface WavePoint {
  x: number
  y: number
  originalX: number
  originalY: number
  char: string
  opacity: number
  scale: number
}

interface ImageMask {
  width: number
  height: number
  data: Uint8ClampedArray
}

export function WaveAsciiVortex() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageCanvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [wavePoints, setWavePoints] = useState<WavePoint[]>([])
  const [isInitialized, setIsInitialized] = useState(false)
  const [imageMask, setImageMask] = useState<ImageMask | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [hasImage, setHasImage] = useState(false)
  
  // Controles de parâmetros
  const [charSize, setCharSize] = useState(16)
  const [shapeScale, setShapeScale] = useState(1.0)
  const [charSpacing, setCharSpacing] = useState(12)
  const [vortexIntensity, setVortexIntensity] = useState(0.8)
  const [charOpacity, setCharOpacity] = useState(0.8)
  const [showOpacity, setShowOpacity] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [zoom, setZoom] = useState(1.0)
  const [cursorRadius, setCursorRadius] = useState(200) // Novo controle para raio do cursor
  const [asciiChars, setAsciiChars] = useState(DEFAULT_ASCII_CHARS) // Caracteres ASCII personalizáveis

  // Export functionality
  const { exportCanvasAsPNG } = useCanvasExport()

  // Função para processar imagem e criar máscara
  const processImage = useCallback((file: File) => {
    setIsLoading(true)
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = imageCanvasRef.current
        if (!canvas) return
        
        // Configurar canvas temporário para processar imagem
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        
        // Desenhar imagem
        ctx.drawImage(img, 0, 0)
        
        // Obter dados da imagem
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const data = imageData.data
        
        // Criar máscara baseada na luminosidade
        const maskData = new Uint8ClampedArray(data.length / 4)
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]
          
          // Calcular luminosidade e criar máscara
          const luminance = (r * 0.299 + g * 0.587 + b * 0.114) * (a / 255)
          // Usar threshold mais baixo para capturar mais detalhes
          maskData[i / 4] = luminance > 30 ? 255 : 0
        }
        
        const newImageMask = {
          width: canvas.width,
          height: canvas.height,
          data: maskData
        }
        
        setImageMask(newImageMask)
        setHasImage(true)
        setIsLoading(false)
        
        // Aguardar o estado ser atualizado antes de gerar pontos
        setTimeout(() => {
          generatePointsFromMask(newImageMask)
        }, 0)
      }
      
      img.src = e.target?.result as string
    }
    
    reader.readAsDataURL(file)
  }, [])

  // Função para gerar pontos baseados na máscara da imagem
  const generatePointsFromMask = useCallback((mask?: ImageMask) => {
    const currentMask = mask || imageMask
    if (!currentMask || !canvasRef.current) return
    
    const canvas = canvasRef.current
    const points: WavePoint[] = []
    
    // Escalar máscara para o tamanho do canvas com controle de escala e zoom
    const scaleX = (canvas.width / currentMask.width) * shapeScale * zoom
    const scaleY = (canvas.height / currentMask.height) * shapeScale * zoom
    const scale = Math.min(scaleX, scaleY)
    
    const offsetX = (canvas.width - currentMask.width * scale) / 2
    const offsetY = (canvas.height - currentMask.height * scale) / 2
    
    // Usar o espaçamento para controlar a densidade dos pontos
    // Espaçamento maior = menos pontos = mais espaço vazio
    const spacing = Math.max(1, charSpacing)
    
    for (let y = 0; y < currentMask.height; y += spacing) {
      for (let x = 0; x < currentMask.width; x += spacing) {
        const maskIndex = y * currentMask.width + x
        const maskValue = currentMask.data[maskIndex]
        
        // Só criar pontos onde a máscara é clara
        if (maskValue > 128) {
          const canvasX = offsetX + x * scale
          const canvasY = offsetY + y * scale
          
          const charIndex = (x + y) % asciiChars.length
          const char = asciiChars[charIndex]
          
          points.push({
            x: canvasX,
            y: canvasY,
            originalX: canvasX,
            originalY: canvasY,
            char,
            opacity: 0.8,
            scale: 1
        })
        }
      }
    }
    
    setWavePoints(points)
    setIsInitialized(true)
  }, [imageMask, shapeScale, charSpacing, zoom, asciiChars])

  // Função para gerar pontos padrão (grade circular)
  const generateDefaultPoints = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const points: WavePoint[] = []
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const gridSize = 300
    const spacing = 30
    
    const cols = Math.floor(gridSize / spacing)
    const rows = Math.floor(gridSize / spacing)
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = centerX - (gridSize / 2) + (col * spacing)
        const y = centerY - (gridSize / 2) + (row * spacing)
        
        const distanceFromCenter = Math.sqrt(
          Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2)
        )
        
        if (distanceFromCenter <= gridSize / 2) {
          const charIndex = (row + col) % asciiChars.length
          const char = asciiChars[charIndex]
          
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
    }
    
    setWavePoints(points)
    setIsInitialized(true)
  }, [asciiChars])

  // Inicializar canvas e pontos
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || isInitialized) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    
    if (!hasImage) {
      generateDefaultPoints()
    }
  }, [isInitialized, hasImage, generateDefaultPoints])

  // Gerenciar movimento do mouse e scroll
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX,
        y: e.clientY
      })
    }

    const handleWheel = (e: WheelEvent) => {
      // Check if cursor is over control panel
      const controlPanel = document.querySelector('.control-panel')
      if (controlPanel) {
        const rect = controlPanel.getBoundingClientRect()
        const isOverPanel = e.clientX >= rect.left && e.clientX <= rect.right && 
                           e.clientY >= rect.top && e.clientY <= rect.bottom
        if (isOverPanel) {
          return // Don't handle zoom if over control panel
        }
      }
      
      // Prevent vertical page scroll
      e.preventDefault()
      
      // Handle zoom with scroll
      const delta = e.deltaY > 0 ? 0.9 : 1.1
      setZoom(prevZoom => {
        const newZoom = prevZoom * delta
        return Math.max(0.1, Math.min(5.0, newZoom))
      })
    }

    const handleResize = () => {
      const canvas = canvasRef.current
      if (canvas) {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
        if (hasImage && imageMask) {
          generatePointsFromMask()
        }
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('resize', handleResize)
    }
  }, [hasImage, imageMask, generatePointsFromMask])

  // Função para calcular posição com efeito vórtice
  const calculatePointPosition = useCallback((point: WavePoint) => {
    // Ajustar posição do mouse para compensar offset da página
    const adjustedMouseX = mousePos.x
    const adjustedMouseY = mousePos.y - 80 // Compensar padding-top do body
    
    const dx = point.originalX - adjustedMouseX
    const dy = point.originalY - adjustedMouseY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    let newX = point.originalX
    let newY = point.originalY
    let newChar = point.char
    
    // Usar o raio do cursor para controlar a área de influência
    if (distance <= cursorRadius) {
      // Normalizar direção do mouse para o ponto
      const dirX = dx / distance
      const dirY = dy / distance
      
      // Vetor tangencial (perpendicular à direção)
      const tangX = -dirY
      const tangY = dirX
      
      // Parâmetros do vórtice
      const omega = vortexIntensity // Velocidade angular controlada
      const falloff = Math.max(0, 1 - distance / cursorRadius) // Decaimento com distância
      const attract = 0.3 // Força de atração
      
      // Aplicar força tangencial (rotação) e atração
      const tangentialForce = omega * falloff
      const attractionForce = attract * falloff
      
      // Calcular nova posição
      newX = point.originalX + tangX * tangentialForce * 20 - dirX * attractionForce * 15
      newY = point.originalY + tangY * tangentialForce * 20 - dirY * attractionForce * 15
      
      // Adicionar movimento sutil baseado no tempo
      const timeOffset = Date.now() * 0.001
      const subtleX = Math.sin(timeOffset + point.originalX * 0.01) * 0.5
      const subtleY = Math.cos(timeOffset + point.originalY * 0.01) * 0.5
      
      newX += subtleX
      newY += subtleY
      
      // Mudança de caractere baseada na rotação
      if (Math.random() > 0.98) {
        const rotationIndex = Math.floor((Math.atan2(tangY, tangX) + Math.PI) / (2 * Math.PI) * asciiChars.length)
        newChar = asciiChars[rotationIndex % asciiChars.length]
      }
    }
    
    // Efeitos visuais baseados na distância - SEM MOVIMENTO DE OPACIDADE
    const baseOpacity = showOpacity ? charOpacity : 0.8
    const opacity = baseOpacity
    const scale = 1 + Math.sin(Date.now() * 0.001 + point.originalX * 0.005) * 0.03
    
    return {
      x: newX,
      y: newY,
      char: newChar,
      opacity,
      scale
    }
  }, [mousePos, vortexIntensity, showOpacity, charOpacity, cursorRadius, asciiChars])

  // Função de renderização
  const render = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Limpar canvas
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Configurar fonte
    ctx.font = `${charSize}px "Courier New", monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Renderizar pontos
    wavePoints.forEach(point => {
      const calculated = calculatePointPosition(point)
      
      ctx.save()
      ctx.globalAlpha = calculated.opacity
      ctx.fillStyle = '#ffffff'
      
      // Aplicar escala
      ctx.translate(calculated.x, calculated.y)
      ctx.scale(calculated.scale, calculated.scale)
      
      ctx.fillText(calculated.char, 0, 0)
      ctx.restore()
    })

    // Renderizar cursor (buraco negro) - ajustado para posição correta
    ctx.save()
    ctx.fillStyle = '#000000'
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    
    // Ajustar posição do cursor para compensar offset da página
    const adjustedX = mousePos.x
    const adjustedY = mousePos.y - 80 // Compensar padding-top do body
    
    // Círculo externo
    ctx.beginPath()
    ctx.arc(adjustedX, adjustedY, 8, 0, Math.PI * 2)
    ctx.fill()
    
    // Anel interno
    ctx.beginPath()
    ctx.arc(adjustedX, adjustedY, 4, 0, Math.PI * 2)
    ctx.stroke()
    
    // Ponto central
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(adjustedX, adjustedY, 1, 0, Math.PI * 2)
    ctx.fill()
    
    // Visualizar área de influência do cursor (raio)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.arc(adjustedX, adjustedY, cursorRadius, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    
    ctx.restore()

    // Continuar animação
    animationRef.current = requestAnimationFrame(render)
  }, [wavePoints, calculatePointPosition, mousePos, charSize, showOpacity, charOpacity, cursorRadius])

  // Iniciar animação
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

  // Regenerar pontos quando parâmetros mudarem
  useEffect(() => {
    if (hasImage && imageMask) {
      generatePointsFromMask()
    } else if (!hasImage && isInitialized) {
      generateDefaultPoints()
    }
  }, [shapeScale, charSpacing, zoom, hasImage, imageMask, generatePointsFromMask, asciiChars, isInitialized, generateDefaultPoints])

  // Função para resetar para pontos padrão
  const resetToDefault = () => {
    setImageMask(null)
    setHasImage(false)
    setIsInitialized(false)
    setWavePoints([])
    
    // Aguardar o estado ser atualizado antes de gerar pontos padrão
    setTimeout(() => {
      generateDefaultPoints()
    }, 0)
  }

  // Função para exportar canvas como PNG
  const handleExportPNG = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
    const filename = `ascii-vortex-${timestamp}.png`

    exportCanvasAsPNG(canvas, {
      filename,
      backgroundColor: '#000000'
    })
  }, [exportCanvasAsPNG])

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* Canvas principal */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ width: '100%', height: '100%', cursor: 'none' }}
      />
      
      {/* Canvas oculto para processar imagem */}
      <canvas
        ref={imageCanvasRef}
        className="hidden"
      />
      
      {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) processImage(file)
          }}
          className="hidden"
        />
        
      {/* Central Upload Button - Only shown when no image is uploaded */}
      {!hasImage && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-auto">
          <div className="text-center">
            <Tooltip content={isLoading ? 'Processing image...' : 'Upload an image to create ASCII art'}>
        <button
          onClick={() => fileInputRef.current?.click()}
                className="glass-button px-8 py-4 text-lg font-mono transition-all duration-300 hover:scale-110 cursor-pointer flex items-center gap-3"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload size={24} />
                    Upload Image
                  </>
                )}
        </button>
            </Tooltip>
            <p className="text-white/40 text-sm font-mono mt-4 max-w-md">
              Upload an image to create ASCII characters only within the image mask
            </p>
          </div>
        </div>
      )}

      {/* Corner Controls - Only shown when image is uploaded */}
      {hasImage && (
        <div className="absolute top-20 left-4 z-20 space-y-2 pointer-events-auto">
          <Tooltip content="Change image">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="glass-button p-3 text-blue-300 border-blue-500/30 hover:border-blue-500/50 transition-all duration-200 hover:scale-105 cursor-pointer"
            >
              <ImageIcon size={20} />
            </button>
          </Tooltip>
        </div>
      )}

      {/* Control Panel Toggle Button - Right side, only when panel is closed */}
      {hasImage && !showControls && (
        <div className="absolute top-20 right-4 z-20 pointer-events-auto">
          <Tooltip content="Show Controls">
            <button
              onClick={() => setShowControls(true)}
              className="glass-button p-3 text-white/60 border-white/30 hover:border-white/50 transition-all duration-200 hover:scale-105 cursor-pointer"
            >
              <Settings size={20} />
            </button>
          </Tooltip>
        </div>
      )}
      
      {/* Console de Controle - respeitando margem do navbar */}
      {showControls && (
        <div className="control-panel glass-panel absolute top-20 right-4 z-20 p-4 min-w-80 max-w-96 max-h-[calc(100vh-120px)] pointer-events-auto overflow-y-auto">
          <div className="flex items-center justify-between mb-4 sticky top-0 bg-black/80 backdrop-blur-sm -m-4 p-4 border-b border-white/20">
            <h3 className="text-white font-bold text-lg font-mono">🎛️ Console de Controle</h3>
            <Tooltip content="Close Controls">
              <button
                onClick={() => setShowControls(false)}
                className="glass-button p-2 text-white/60 border-white/30 hover:border-white/50 transition-all duration-200 hover:scale-105 cursor-pointer"
              >
                <X size={16} />
              </button>
            </Tooltip>
          </div>
          
          <div className="space-y-4">
            {/* Tamanho dos caracteres */}
            <div>
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Tamanho dos Caracteres: {charSize}px
              </label>
              <input
                type="range"
                min="8"
                max="32"
                value={charSize}
                onChange={(e) => setCharSize(Number(e.target.value))}
                onWheel={(e) => e.stopPropagation()}
                className="bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out h-1.5 w-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-1
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:border
                  [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:transition-all
                  [&::-webkit-slider-thumb]:duration-200
                  [&::-webkit-slider-thumb]:hover:w-2
                  [&::-webkit-slider-thumb]:hover:h-5
                  [&::-moz-range-thumb]:w-3
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                  [&::-moz-range-thumb]:border-none
                  [&::-moz-range-thumb]:cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((charSize - 8) / (32 - 8)) * 100}%, var(--theme-glass-bg) ${((charSize - 8) / (32 - 8)) * 100}%, var(--theme-glass-bg) 100%)`
                }}
              />
            </div>
            
            {/* Escala do shape */}
            <div>
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Tamanho do Shape: {(shapeScale * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="3.0"
                step="0.1"
                value={shapeScale}
                onChange={(e) => setShapeScale(Number(e.target.value))}
                onWheel={(e) => e.stopPropagation()}
                className="bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out h-1.5 w-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-1
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:border
                  [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:transition-all
                  [&::-webkit-slider-thumb]:duration-200
                  [&::-webkit-slider-thumb]:hover:w-2
                  [&::-webkit-slider-thumb]:hover:h-5
                  [&::-moz-range-thumb]:w-3
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                  [&::-moz-range-thumb]:border-none
                  [&::-moz-range-thumb]:cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((shapeScale - 0.1) / (3.0 - 0.1)) * 100}%, var(--theme-glass-bg) ${((shapeScale - 0.1) / (3.0 - 0.1)) * 100}%, var(--theme-glass-bg) 100%)`
                }}
              />
            </div>
            
            {/* Espaçamento dos caracteres */}
            <div>
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Espaçamento: {charSpacing}px
              </label>
              <input
                type="range"
                min="1"
                max="30"
                value={charSpacing}
                onChange={(e) => setCharSpacing(Number(e.target.value))}
                onWheel={(e) => e.stopPropagation()}
                className="bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out h-1.5 w-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-1
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:border
                  [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:transition-all
                  [&::-webkit-slider-thumb]:duration-200
                  [&::-webkit-slider-thumb]:hover:w-2
                  [&::-webkit-slider-thumb]:hover:h-5
                  [&::-moz-range-thumb]:w-3
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                  [&::-moz-range-thumb]:border-none
                  [&::-moz-range-thumb]:cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((charSpacing - 1) / (30 - 1)) * 100}%, var(--theme-glass-bg) ${((charSpacing - 1) / (30 - 1)) * 100}%, var(--theme-glass-bg) 100%)`
                }}
              />
              <div className="text-xs text-white/60 mt-1 font-mono">
                Menor = mais denso, Maior = mais espaçado
              </div>
            </div>
            
            {/* Intensidade do vórtice */}
            <div>
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Intensidade do Vórtice: {(vortexIntensity * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="2.0"
                step="0.1"
                value={vortexIntensity}
                onChange={(e) => setVortexIntensity(Number(e.target.value))}
                onWheel={(e) => e.stopPropagation()}
                className="bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out h-1.5 w-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-1
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:border
                  [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:transition-all
                  [&::-webkit-slider-thumb]:duration-200
                  [&::-webkit-slider-thumb]:hover:w-2
                  [&::-webkit-slider-thumb]:hover:h-5
                  [&::-moz-range-thumb]:w-3
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                  [&::-moz-range-thumb]:border-none
                  [&::-moz-range-thumb]:cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((vortexIntensity - 0.1) / (2.0 - 0.1)) * 100}%, var(--theme-glass-bg) ${((vortexIntensity - 0.1) / (2.0 - 0.1)) * 100}%, var(--theme-glass-bg) 100%)`
                }}
              />
            </div>
            
            {/* Raio do cursor */}
            <div>
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Raio do Cursor: {cursorRadius}px
              </label>
              <input
                type="range"
                min="50"
                max="500"
                step="10"
                value={cursorRadius}
                onChange={(e) => setCursorRadius(Number(e.target.value))}
                onWheel={(e) => e.stopPropagation()}
                className="bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out h-1.5 w-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-1
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:border
                  [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:transition-all
                  [&::-webkit-slider-thumb]:duration-200
                  [&::-webkit-slider-thumb]:hover:w-2
                  [&::-webkit-slider-thumb]:hover:h-5
                  [&::-moz-range-thumb]:w-3
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                  [&::-moz-range-thumb]:border-none
                  [&::-moz-range-thumb]:cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((cursorRadius - 50) / (500 - 50)) * 100}%, var(--theme-glass-bg) ${((cursorRadius - 50) / (500 - 50)) * 100}%, var(--theme-glass-bg) 100%)`
                }}
              />
              <div className="text-xs text-white/60 mt-1 font-mono">
                Controla o diâmetro da área interativa do cursor
              </div>
            </div>
            
            {/* Controle de opacidade */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-white/80 text-sm font-mono">
                  Opacidade dos Caracteres
                </label>
                <button
                  onClick={() => setShowOpacity(!showOpacity)}
                  className={`glass-button px-2 py-1 text-xs transition-all duration-200 cursor-pointer ${
                    showOpacity 
                      ? 'text-green-300 border-green-500/50' 
                      : 'text-gray-300 border-gray-500/50'
                  }`}
                >
                  {showOpacity ? 'ON' : 'OFF'}
                </button>
              </div>
              {showOpacity && (
                <>
                  <label className="block text-white/80 text-xs mb-2 font-mono">
                    Valor: {(charOpacity * 100).toFixed(0)}%
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.1"
                    value={charOpacity}
                    onChange={(e) => setCharOpacity(Number(e.target.value))}
                    onWheel={(e) => e.stopPropagation()}
                    className="bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out h-1.5 w-full cursor-pointer
                      [&::-webkit-slider-thumb]:appearance-none
                      [&::-webkit-slider-thumb]:w-1
                      [&::-webkit-slider-thumb]:h-4
                      [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                      [&::-webkit-slider-thumb]:border
                      [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                      [&::-webkit-slider-thumb]:cursor-pointer
                      [&::-webkit-slider-thumb]:transition-all
                      [&::-webkit-slider-thumb]:duration-200
                      [&::-webkit-slider-thumb]:hover:w-2
                      [&::-webkit-slider-thumb]:hover:h-5
                      [&::-moz-range-thumb]:w-3
                      [&::-moz-range-thumb]:h-4
                      [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                      [&::-moz-range-thumb]:border-none
                      [&::-moz-range-thumb]:cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((charOpacity - 0.1) / (1.0 - 0.1)) * 100}%, var(--theme-glass-bg) ${((charOpacity - 0.1) / (1.0 - 0.1)) * 100}%, var(--theme-glass-bg) 100%)`
                    }}
                  />
                </>
              )}
            </div>
            
            {/* Controle de zoom */}
            <div>
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Zoom: {(zoom * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="5.0"
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                onWheel={(e) => e.stopPropagation()}
                className="bg-black/60 border border-white/30 appearance-none focus:outline-none transition-all duration-300 ease-out h-1.5 w-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-1
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:bg-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:border
                  [&::-webkit-slider-thumb]:border-[var(--theme-accent)]
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:transition-all
                  [&::-webkit-slider-thumb]:duration-200
                  [&::-webkit-slider-thumb]:hover:w-2
                  [&::-webkit-slider-thumb]:hover:h-5
                  [&::-moz-range-thumb]:w-3
                  [&::-moz-range-thumb]:h-4
                  [&::-moz-range-thumb]:bg-[var(--theme-accent)]
                  [&::-moz-range-thumb]:border-none
                  [&::-moz-range-thumb]:cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--theme-accent) 0%, var(--theme-accent) ${((zoom - 0.1) / (5.0 - 0.1)) * 100}%, var(--theme-glass-bg) ${((zoom - 0.1) / (5.0 - 0.1)) * 100}%, var(--theme-glass-bg) 100%)`
                }}
              />
              <div className="text-xs text-white/60 mt-1 font-mono">
                Scroll do mouse controla o zoom
              </div>
            </div>
            
            {/* Controle de caracteres ASCII */}
            <div>
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Caracteres ASCII Personalizados
              </label>
              <input
                type="text"
                value={asciiChars}
                onChange={(e) => {
                  const value = e.target.value
                  // Permitir apenas caracteres únicos e limitar a 50 caracteres
                  if (value.length <= 50) {
                    const uniqueChars = Array.from(new Set(value)).join('')
                    setAsciiChars(uniqueChars || DEFAULT_ASCII_CHARS)
                  }
                }}
                placeholder="Digite seus caracteres..."
                className="glass-input w-full text-sm font-mono"
              />
              <div className="text-xs text-white/60 mt-1 font-mono">
                Total: {asciiChars.length} caracteres únicos
              </div>
            </div>
            
            {/* Presets de caracteres ASCII */}
            <div className="pt-2 border-t border-white/20">
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Presets de Caracteres
              </label>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  onClick={() => setAsciiChars('!@#$%^&*()XO|ALWA')}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-blue-300 border-blue-500/30 hover:border-blue-500/50 cursor-pointer"
                >
                  Padrão
                </button>
                <button
                  onClick={() => setAsciiChars('01')}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-green-300 border-green-500/30 hover:border-green-500/50 cursor-pointer"
                >
                  Binário
                </button>
                <button
                  onClick={() => setAsciiChars('.:-=+*#%@')}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-purple-300 border-purple-500/30 hover:border-purple-500/50 cursor-pointer"
                >
                  Densidade
                </button>
                <button
                  onClick={() => setAsciiChars('MATRIX')}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-red-300 border-red-500/30 hover:border-red-500/50 cursor-pointer"
                >
                  Matrix
                </button>
                <button
                  onClick={() => setAsciiChars('░▒▓█')}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-yellow-300 border-yellow-500/30 hover:border-yellow-500/50 cursor-pointer"
                >
                  Blocos
                </button>
                <button
                  onClick={() => setAsciiChars('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-cyan-300 border-cyan-500/30 hover:border-cyan-500/50 cursor-pointer"
                >
                  Alfabeto
                </button>
              </div>
              
              <label className="block text-white/80 text-sm mb-2 font-mono">
                Presets Visuais
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setCharSize(12)
                    setShapeScale(0.8)
                    setCharSpacing(2)
                    setVortexIntensity(0.5)
                    setCharOpacity(0.9)
                    setShowOpacity(true)
                    setZoom(1.0)
                    setCursorRadius(150)
                  }}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-green-300 border-green-500/30 hover:border-green-500/50 cursor-pointer"
                >
                  Fino
                </button>
                <button
                  onClick={() => {
                    setCharSize(24)
                    setShapeScale(1.5)
                    setCharSpacing(15)
                    setVortexIntensity(1.2)
                    setCharOpacity(0.6)
                    setShowOpacity(true)
                    setZoom(1.2)
                    setCursorRadius(300)
                  }}
                  className="glass-button px-3 py-1 text-xs transition-all duration-200 text-purple-300 border-purple-500/30 hover:border-purple-500/50 cursor-pointer"
                >
                  Grosso
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Floating Export Button - Bottom right */}
      <div className="fixed bottom-6 right-6 z-30 pointer-events-auto">
        <Tooltip content="Export as PNG (Full HD)">
          <button
            onClick={handleExportPNG}
            className="glass-button p-3 text-green-300 border-green-500/30 hover:border-green-500/50 transition-all duration-200 hover:scale-105 cursor-pointer"
          >
            <Download size={20} />
          </button>
        </Tooltip>
      </div>
      
    </div>
  )
}
