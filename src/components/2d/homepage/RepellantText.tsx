'use client'

import React, { useEffect, useState, useRef } from 'react'

interface RepellantTextProps {
  children: React.ReactNode
  isDarkMode: boolean
  className?: string
  maxDistance?: number
  repulsionStrength?: number
  style?: React.CSSProperties
}

export function RepellantText({
  children,
  isDarkMode,
  className = '',
  maxDistance = 300,
  repulsionStrength = 15,
  style = {}
}: RepellantTextProps) {
  const [repel, setRepel] = useState({ x: 0, y: 0 })
  const textRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    let ticking = false

    const handleMouseMove = (e: MouseEvent) => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (textRef.current) {
            const rect = textRef.current.getBoundingClientRect()
            const centerX = rect.left + rect.width / 2
            const centerY = rect.top + rect.height / 2

            const deltaX = e.clientX - centerX
            const deltaY = e.clientY - centerY
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

            const normalizedDistance = Math.min(distance, maxDistance) / maxDistance
            const strength = (1 - normalizedDistance) * repulsionStrength

            if (distance > 0 && distance < maxDistance) {
              const repelX = (deltaX / distance) * strength
              const repelY = (deltaY / distance) * strength
              setRepel({ x: -repelX, y: -repelY })
            } else {
              setRepel({ x: 0, y: 0 })
            }
          }

          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [maxDistance, repulsionStrength])

  return (
    <h1
      ref={textRef}
      className={className}
      style={{
        ...style,
        transform: `translate(${repel.x}px, ${repel.y}px)`,
        transition: 'transform 0.1s ease-out'
      }}
    >
      {children}
    </h1>
  )
}

