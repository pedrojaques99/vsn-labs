'use client'

import { useCallback } from 'react'

interface ExportOptions {
  width?: number
  height?: number
  quality?: number
  filename?: string
  backgroundColor?: string
}

export function useCanvasExport() {
  const exportCanvasAsPNG = useCallback((
    canvas: HTMLCanvasElement,
    options: ExportOptions = {}
  ) => {
    const {
      width = 1920, // Full HD width
      height = 1080, // Full HD height
      filename = 'export.png',
      backgroundColor = '#000000'
    } = options

    // Create a new canvas for export with Full HD resolution
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = width
    exportCanvas.height = height
    
    const exportCtx = exportCanvas.getContext('2d')
    if (!exportCtx) return

    // Fill background
    exportCtx.fillStyle = backgroundColor
    exportCtx.fillRect(0, 0, width, height)

    // Calculate scaling to fit content while maintaining aspect ratio
    const canvasAspect = canvas.width / canvas.height
    const exportAspect = width / height
    
    let drawWidth = width
    let drawHeight = height
    let offsetX = 0
    let offsetY = 0

    if (canvasAspect > exportAspect) {
      // Canvas is wider than export format
      drawHeight = width / canvasAspect
      offsetY = (height - drawHeight) / 2
    } else {
      // Canvas is taller than export format
      drawWidth = height * canvasAspect
      offsetX = (width - drawWidth) / 2
    }

    // Draw the original canvas content scaled to fit
    exportCtx.drawImage(canvas, offsetX, offsetY, drawWidth, drawHeight)

    // Convert to blob and download
    exportCanvas.toBlob((blob) => {
      if (!blob) return

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }, 'image/png', 1.0)
  }, [])

  const exportCanvasAsPNGWithCustomSize = useCallback((
    canvas: HTMLCanvasElement,
    customWidth: number,
    customHeight: number,
    options: ExportOptions = {}
  ) => {
    const {
      filename = 'export.png',
      backgroundColor = '#000000'
    } = options

    // Create a new canvas for export with custom resolution
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = customWidth
    exportCanvas.height = customHeight
    
    const exportCtx = exportCanvas.getContext('2d')
    if (!exportCtx) return

    // Fill background
    exportCtx.fillStyle = backgroundColor
    exportCtx.fillRect(0, 0, customWidth, customHeight)

    // Calculate scaling to fit content while maintaining aspect ratio
    const canvasAspect = canvas.width / canvas.height
    const exportAspect = customWidth / customHeight
    
    let drawWidth = customWidth
    let drawHeight = customHeight
    let offsetX = 0
    let offsetY = 0

    if (canvasAspect > exportAspect) {
      // Canvas is wider than export format
      drawHeight = customWidth / canvasAspect
      offsetY = (customHeight - drawHeight) / 2
    } else {
      // Canvas is taller than export format
      drawWidth = customHeight * canvasAspect
      offsetX = (customWidth - drawWidth) / 2
    }

    // Draw the original canvas content scaled to fit
    exportCtx.drawImage(canvas, offsetX, offsetY, drawWidth, drawHeight)

    // Convert to blob and download
    exportCanvas.toBlob((blob) => {
      if (!blob) return

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }, 'image/png', 1.0)
  }, [])

  return {
    exportCanvasAsPNG,
    exportCanvasAsPNGWithCustomSize
  }
}
