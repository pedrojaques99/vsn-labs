'use client'

import React, { useRef, useCallback, memo, useEffect } from 'react'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader'
import { BaseThreeJS } from '../../shared/BaseThreeJS'
import { Upload, RotateCw, Download, HelpCircle, ZoomIn, ZoomOut } from 'lucide-react'
import BackButton from '@/app/components/BackButton'
import { UniversalFooter } from '../../UniversalFooter'
import ThemeToggle from '../../2d/ThemeToggle'
import DraggableWindow from '../../2d/DraggableWindow'
import { useTheme } from '@/contexts/ThemeContext'
import { useSvgTo3D, GEOMETRY_SETTINGS, requiresGeometryReload } from './context/SvgTo3DContext'
import { MaterialFactory } from './materials/MaterialFactory'
import { LightingManager } from './lighting/LightingManager'
import { MaterialController } from './controllers/MaterialController'
import { LightingController } from './controllers/LightingController'
import { ExtrusionController } from './controllers/ExtrusionController'
import { TransformController } from './controllers/TransformController'
import { PNGModeController } from './controllers/PNGModeController'

export const SvgTo3DConverter = memo(function SvgTo3DConverter() {
  const { currentTheme } = useTheme()
  const { state, setSettings, setDebouncedSettings, setLoading, setHasSvg, setFileName, setShowQuickStart, setApplyingChanges } = useSvgTo3D()
  
  const groupRef = useRef<THREE.Group | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const controlsRef = useRef<unknown | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const loadSVG = useCallback(async (file: File, scene: THREE.Scene) => {
    setLoading(true)
    setFileName(file.name)
    
    try {
      const text = await file.text()
      const loader = new SVGLoader()
      const svgData = loader.parse(text)
      
      // Remove previous model
      if (groupRef.current) {
        groupRef.current.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose()
            if (Array.isArray(child.material)) {
              child.material.forEach(mat => mat.dispose())
            } else {
              child.material.dispose()
            }
          }
        })
        scene.remove(groupRef.current)
      }
      
      console.log('📄 SVG Data:', {
        pathCount: svgData.paths.length,
        paths: svgData.paths.map(p => ({ 
          color: p.color, 
          userData: p.userData 
        }))
      })
      
      const group = new THREE.Group()
      const material = MaterialFactory.createMaterial(state.debouncedSettings)
      
      console.log('🎨 Created material:', {
        type: material.type,
        color: (material as THREE.MeshPhongMaterial | THREE.MeshStandardMaterial).color?.getHexString(),
        settings: state.debouncedSettings
      })
      
      // Calculate bounding box BEFORE extrusion to get proper depth
      const tempGroup = new THREE.Group()
      svgData.paths.forEach((path) => {
        const shapes = SVGLoader.createShapes(path)
        shapes.forEach((shape) => {
          const tempGeometry = new THREE.ShapeGeometry(shape)
          const tempMesh = new THREE.Mesh(tempGeometry)
          tempGroup.add(tempMesh)
        })
      })
      const tempBox = new THREE.Box3().setFromObject(tempGroup)
      const tempSize = tempBox.getSize(new THREE.Vector3())
      const tempMaxDim = Math.max(tempSize.x, tempSize.y)
      
      // Calculate proportional depth (15% of max dimension, min 50, max 300)
      // Increased for better visibility
      const proportionalDepth = Math.max(50, Math.min(300, tempMaxDim * 0.15))
      
      console.log('📊 SVG dimensions:', {
        originalSize: { x: tempSize.x, y: tempSize.y },
        maxDim: tempMaxDim,
        calculatedDepth: proportionalDepth,
        userDepthSetting: state.debouncedSettings.depth
      })
      
      let totalShapes = 0
      
      // Try a different approach - use SVGLoader.createShapes but with proper shape processing
      svgData.paths.forEach((path, pathIndex) => {
        try {
          const shapes = SVGLoader.createShapes(path)
          totalShapes += shapes.length
          
          console.log(`📐 Path ${pathIndex}: ${shapes.length} shapes`, {
            color: path.color,
            hasColor: !!path.color,
            subPaths: path.subPaths.length
          })
          
          shapes.forEach((shape, shapeIndex) => {
        // Check if shape has valid area (using a simple bounding box check)
        const tempGeometry = new THREE.ShapeGeometry(shape)
        tempGeometry.computeBoundingBox()
        const bbox = tempGeometry.boundingBox
        const area = bbox ? (bbox.max.x - bbox.min.x) * (bbox.max.y - bbox.min.y) : 0
        tempGeometry.dispose()
        
        console.log(`  📏 Shape ${shapeIndex} area: ${area}`)
        
        if (Math.abs(area) > 0.001) {
          const extrudeSettings = {
            depth: state.debouncedSettings.depth,
            bevelEnabled: state.debouncedSettings.bevelEnabled,
            bevelThickness: state.debouncedSettings.bevelThickness,
            bevelSize: state.debouncedSettings.bevelSize,
            bevelSegments: 3
          }
          
          console.log('🔧 SVG Extrude settings:', {
            depth: extrudeSettings.depth,
            bevelEnabled: extrudeSettings.bevelEnabled,
            bevelThickness: extrudeSettings.bevelThickness,
            bevelSize: extrudeSettings.bevelSize,
            material: state.debouncedSettings.material,
            materialColor: state.debouncedSettings.materialColor
          })
          
              try {
          const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings)
                const meshMaterial = material.clone()
          
          // Apply path color if available and using colored material
          if (path.color && state.debouncedSettings.material === 'colored') {
                  (meshMaterial as THREE.MeshPhongMaterial | THREE.MeshStandardMaterial).color.set(path.color)
                  // Store original color for material switching
                  meshMaterial.userData.originalColor = path.color.clone()
                }
                
                const mesh = new THREE.Mesh(geometry, meshMaterial)
                mesh.name = `svg-mesh-${pathIndex}-${shapeIndex}`
                mesh.castShadow = true
                mesh.receiveShadow = true
                
                // Add wireframe for better visibility during debugging (optional)
                const showWireframe = state.debouncedSettings.showWireframe || false
                let wireframeMesh = null
                if (showWireframe) {
                  const wireframe = new THREE.WireframeGeometry(geometry)
                  const wireframeMaterial = new THREE.LineBasicMaterial({ color: 0x00ff00, linewidth: 1 })
                  wireframeMesh = new THREE.LineSegments(wireframe, wireframeMaterial)
                  wireframeMesh.name = `svg-wireframe-${pathIndex}-${shapeIndex}`
                }
                
                // Group the solid mesh and wireframe together
                const meshGroup = new THREE.Group()
                meshGroup.name = `svg-complete-mesh-${pathIndex}-${shapeIndex}`
                meshGroup.add(mesh)
                if (wireframeMesh) {
                  meshGroup.add(wireframeMesh)
                }
                
                // Verify mesh is valid
                geometry.computeBoundingBox()
                const meshBox = geometry.boundingBox
                
                console.log(`  ✅ Created mesh group: ${meshGroup.name}`, {
                  vertices: geometry.attributes.position.count,
                  area: area,
                  materialColor: (meshMaterial as THREE.MeshPhongMaterial | THREE.MeshStandardMaterial).color?.getHexString(),
                  boundingBox: meshBox ? {
                    min: { x: meshBox.min.x, y: meshBox.min.y, z: meshBox.min.z },
                    max: { x: meshBox.max.x, y: meshBox.max.y, z: meshBox.max.z }
                  } : null,
                  hasWireframe: true,
                  material: meshMaterial.type
                })
                
                group.add(meshGroup)
              } catch (error) {
                console.warn(`⚠️ Failed to create geometry for shape ${pathIndex}-${shapeIndex}:`, error)
              }
            } else {
              console.log(`⚠️ Skipped shape ${shapeIndex} with area ${area} (too small)`)
            }
          })
        } catch (error) {
          console.warn(`⚠️ Failed to process path ${pathIndex}:`, error)
        }
      })
      
      console.log(`📦 Total shapes created: ${totalShapes}, Group children: ${group.children.length}`)
      
      // CRITICAL: Flip Y axis - SVG coordinates are inverted
      group.scale.y *= -1
      
      // Center and scale the model
      const box = new THREE.Box3().setFromObject(group)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      
      console.log('📏 Bounding box BEFORE centering:', {
        center: { x: center.x, y: center.y, z: center.z },
        size: { x: size.x, y: size.y, z: size.z },
        min: { x: box.min.x, y: box.min.y, z: box.min.z },
        max: { x: box.max.x, y: box.max.y, z: box.max.z }
      })
      
      group.position.sub(center)
      const maxDim = Math.max(size.x, size.y, size.z)
      
      // Apply user scale and auto-scale
      // Target: object should be 5-8 units in largest dimension for good visibility
      const targetSize = 7 // Target size in scene units
      const autoScale = maxDim > 0 ? targetSize / maxDim : 1
      const finalScale = autoScale * state.debouncedSettings.scale
      
      // Apply scale (uniform first, then individual)
      group.scale.x = finalScale * (state.debouncedSettings.scaleX || 1)
      group.scale.y = (finalScale * -1) * (state.debouncedSettings.scaleY || 1) // Keep Y inverted
      group.scale.z = finalScale * (state.debouncedSettings.scaleZ || 1)
      
      console.log('📐 Scaling applied:', {
        maxDim,
        autoScale,
        userScale: state.debouncedSettings.scale,
        finalScale,
        resultingSize: {
          x: size.x * finalScale,
          y: size.y * finalScale,
          z: size.z * finalScale
        }
      })
      
      // Apply position and rotation
      group.position.x += state.debouncedSettings.positionX || 0
      group.position.y += state.debouncedSettings.positionY || 0
      group.position.z += state.debouncedSettings.positionZ || 0
      
      // Apply rotation (convert degrees to radians)
      group.rotation.x = ((state.debouncedSettings.rotationX || 0) * Math.PI) / 180
      group.rotation.y = ((state.debouncedSettings.rotationY || 0) * Math.PI) / 180
      group.rotation.z = ((state.debouncedSettings.rotationZ || 0) * Math.PI) / 180
      
      // Store original values for real-time transforms
      group.userData.originalPosition = { x: group.position.x, y: group.position.y, z: group.position.z }
      group.userData.originalScale = { x: group.scale.x, y: group.scale.y, z: group.scale.z }
      group.userData.originalRotation = { x: group.rotation.x, y: group.rotation.y, z: group.rotation.z }
      
      // Update background color
      scene.background = new THREE.Color(state.debouncedSettings.backgroundColor)
      
      // Add lighting if not present
      LightingManager.setupLighting(scene, state.debouncedSettings.lighting)
      
      // Remove any existing reference cubes
      const existingCubes = scene.children.filter(child => child.name === 'reference-cube')
      existingCubes.forEach(cube => scene.remove(cube))
      
      // Add bounding box helper to visualize where the SVG is
      const boxHelper = new THREE.BoxHelper(group, 0xff00ff) // Changed to magenta for distinction
      boxHelper.name = 'svg-box-helper'
      scene.add(boxHelper)
      console.log('🟣 Added magenta bounding box helper around SVG group')
      
      scene.add(group)
      groupRef.current = group
      setHasSvg(true)
      
      // Calculate final bounding box after all transformations
      const finalBox = new THREE.Box3().setFromObject(group)
      const finalSize = finalBox.getSize(new THREE.Vector3())
      const finalCenter = finalBox.getCenter(new THREE.Vector3())
      
      console.log('✅ SVG loaded successfully:', {
        originalCenter: { x: center.x, y: center.y, z: center.z },
        originalSize: { x: size.x, y: size.y, z: size.z },
        maxDim: maxDim,
        autoScale: autoScale,
        finalScale: finalScale,
        meshCount: group.children.length,
        groupPosition: { x: group.position.x, y: group.position.y, z: group.position.z },
        groupScale: { x: group.scale.x, y: group.scale.y, z: group.scale.z },
        groupRotation: { x: group.rotation.x, y: group.rotation.y, z: group.rotation.z },
        finalBoundingBox: {
          center: { x: finalCenter.x, y: finalCenter.y, z: finalCenter.z },
          size: { x: finalSize.x, y: finalSize.y, z: finalSize.z },
          min: { x: finalBox.min.x, y: finalBox.min.y, z: finalBox.min.z },
          max: { x: finalBox.max.x, y: finalBox.max.y, z: finalBox.max.z }
        },
        distanceFromCamera: Math.sqrt(finalCenter.x**2 + finalCenter.y**2 + (finalCenter.z - 15)**2),
        sceneChildren: scene.children.length,
        material: state.debouncedSettings.material
      })
      
      // Debug: List all scene children
      console.log('🎬 Scene children:', scene.children.map(child => ({
        type: child.type,
        name: child.name,
        visible: child.visible,
        position: child.position,
        isGroup: child instanceof THREE.Group
      })))
      
      // Force a render
      if (rendererRef.current && cameraRef.current) {
        console.log('🔄 Forcing immediate render')
        rendererRef.current.render(scene, cameraRef.current)
      }
      
      // Summary of what should be visible
      console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                    🎯 VISIBILITY CHECK                        ║
╠═══════════════════════════════════════════════════════════════╣
║ 🟣 Magenta Box: Bounding box of SVG group                    ║
║ 🟢 Green Wireframes: Individual SVG meshes                   ║
║ 🎨 SVG Solids: ${group.children.length} mesh groups (gray material)          ║
║                                                               ║
║ Final SVG Size: ${finalSize.x.toFixed(2)} x ${finalSize.y.toFixed(2)} x ${finalSize.z.toFixed(2)}         ║
║ Camera at: (0, 0, 15) looking at origin                      ║
║ SVG Center: (${finalCenter.x.toFixed(2)}, ${finalCenter.y.toFixed(2)}, ${finalCenter.z.toFixed(2)})                        ║
║ Distance: ${Math.sqrt(finalCenter.x**2 + finalCenter.y**2 + (finalCenter.z - 15)**2).toFixed(2)} units                                    ║
║                                                               ║
║ ${finalSize.z < 0.5 ? '⚠️  WARNING: Object is very thin (z < 0.5)' : '✅ Object has good depth'}             ║
║                                                               ║
║ 🎯 LOOK FOR: Green wireframes inside magenta box!            ║
╚═══════════════════════════════════════════════════════════════╝
      `.trim())
      
    } catch (error) {
      console.error('❌ Error loading SVG:', error)
      alert('Erro ao carregar SVG. Verifique se o arquivo é válido.')
    } finally {
      setLoading(false)
    }
  }, [state.debouncedSettings, setLoading, setFileName, setHasSvg])

  // Load PNG/JPG images and convert to 3D based on alpha channel
  const loadImage = useCallback(async (file: File, scene: THREE.Scene) => {
    setLoading(true)
    setFileName(file.name)
    
    try {
      // Create image element
      const imageUrl = URL.createObjectURL(file)
      const img = new Image()
      
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = imageUrl
      })
      
      // Create canvas to extract alpha data
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!
      canvas.width = img.width
      canvas.height = img.height
      
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      
      // Remove previous model
      if (groupRef.current) {
        groupRef.current.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose()
            if (Array.isArray(child.material)) {
              child.material.forEach(mat => mat.dispose())
            } else {
              child.material.dispose()
            }
          }
        })
        scene.remove(groupRef.current)
      }
      
      const group = new THREE.Group()
      const material = MaterialFactory.createMaterial(state.debouncedSettings)
      
      // Intelligent downsampling based on image size and quality setting
      const quality = state.debouncedSettings.imageQuality || 5 // 1-10 scale
      const maxVoxels = 500 + (quality * 1000) // 1500 at quality 1, 10500 at quality 10
      const totalPixels = (img.width * img.height) / 4 // Rough estimate with 2x sampling
      const sampleRate = Math.max(2, Math.ceil(Math.sqrt(totalPixels / maxVoxels)))
      
      // Create voxel-based 3D model from alpha channel
      const voxelSize = 0.1
      const threshold = 128 // Alpha threshold for creating voxels
      
      console.log('🖼️ Processing image:', {
        width: img.width,
        height: img.height,
        voxelSize,
        threshold,
        sampleRate,
        estimatedVoxels: Math.floor((img.width * img.height) / (sampleRate * sampleRate))
      })
      
      const imageMode = state.debouncedSettings.imageMode || 'solid'
      let voxelCount = 0
      
      if (imageMode === 'solid') {
        // Create solid shape from image silhouette using contour detection
        const shape = new THREE.Shape()
        
        // Find the bounding box of the alpha channel
        let minX = img.width, maxX = 0, minY = img.height, maxY = 0
        let hasAlpha = false
        
        for (let y = 0; y < img.height; y += sampleRate) {
          for (let x = 0; x < img.width; x += sampleRate) {
            const index = (y * img.width + x) * 4
            const alpha = data[index + 3]
            
            if (alpha > threshold) {
              hasAlpha = true
              minX = Math.min(minX, x)
              maxX = Math.max(maxX, x)
              minY = Math.min(minY, y)
              maxY = Math.max(maxY, y)
            }
          }
        }
        
        if (hasAlpha) {
          try {
            // Create a simple rectangular shape from the bounding box
            const width = maxX - minX
            const height = maxY - minY
            
            // Convert to normalized coordinates (-1 to 1)
            const shapeX = (minX / img.width) * 2 - 1
            const shapeY = 1 - (minY / img.height) * 2 // Flip Y for Three.js
            const shapeWidth = (width / img.width) * 2
            const shapeHeight = (height / img.height) * 2
            
            // Create a rounded rectangle shape
            const cornerRadius = Math.min(shapeWidth, shapeHeight) * 0.1
            
            shape.moveTo(shapeX + cornerRadius, shapeY)
            shape.lineTo(shapeX + shapeWidth - cornerRadius, shapeY)
            shape.quadraticCurveTo(shapeX + shapeWidth, shapeY, shapeX + shapeWidth, shapeY + cornerRadius)
            shape.lineTo(shapeX + shapeWidth, shapeY + shapeHeight - cornerRadius)
            shape.quadraticCurveTo(shapeX + shapeWidth, shapeY + shapeHeight, shapeX + shapeWidth - cornerRadius, shapeY + shapeHeight)
            shape.lineTo(shapeX + cornerRadius, shapeY + shapeHeight)
            shape.quadraticCurveTo(shapeX, shapeY + shapeHeight, shapeX, shapeY + shapeHeight - cornerRadius)
            shape.lineTo(shapeX, shapeY + cornerRadius)
            shape.quadraticCurveTo(shapeX, shapeY, shapeX + cornerRadius, shapeY)
            shape.closePath()
            
            // Create extrude geometry from the shape
            const extrudeSettings = {
              depth: state.debouncedSettings.depth / 10, // Convert to reasonable units (depth is in pixels, convert to scene units)
              bevelEnabled: state.debouncedSettings.bevelEnabled,
              bevelThickness: state.debouncedSettings.bevelThickness / 10, // Convert bevel thickness
              bevelSize: state.debouncedSettings.bevelSize / 10, // Convert bevel size
              bevelSegments: 3
            }
            
            console.log('🔧 Extrude settings for PNG:', {
              depth: extrudeSettings.depth,
              bevelEnabled: extrudeSettings.bevelEnabled,
              bevelThickness: extrudeSettings.bevelThickness,
              bevelSize: extrudeSettings.bevelSize,
              originalDepth: state.debouncedSettings.depth,
              originalBevelThickness: state.debouncedSettings.bevelThickness,
              originalBevelSize: state.debouncedSettings.bevelSize
            })
            
            const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings)
            const mesh = new THREE.Mesh(geometry, material)
            mesh.name = 'png-solid-mesh'
            mesh.castShadow = true
            mesh.receiveShadow = true
            
            group.add(mesh)
            voxelCount = 1
            
            console.log('✅ Created solid PNG shape with extrude')
            
          } catch (error) {
            console.warn('⚠️ Failed to create solid shape, falling back to voxels:', error)
            // Fall through to voxel mode
          }
        }
      }
      
      // Use voxel mode if solid mode failed or was selected
      if (imageMode === 'voxels' || voxelCount === 0) {
        const tempVoxels: THREE.Vector3[] = []
        const depth = state.debouncedSettings.depth / 10 // Convert depth to scene units
        const voxelDepth = Math.max(voxelSize, depth / 10) // Ensure minimum depth
        
        console.log('🔧 Voxel mode settings:', {
          depth: state.debouncedSettings.depth,
          convertedDepth: depth,
          voxelDepth,
          voxelSize
        })
        
        for (let y = 0; y < img.height; y += sampleRate) {
          for (let x = 0; x < img.width; x += sampleRate) {
            const index = (y * img.width + x) * 4
            const alpha = data[index + 3]
            
            if (alpha > threshold) {
              // Create voxels with depth - stack them along Z axis
              const voxelLayers = Math.max(1, Math.floor(depth / voxelSize))
              
              for (let z = 0; z < voxelLayers; z++) {
                tempVoxels.push(new THREE.Vector3(
                  (x - img.width / 2) * voxelSize,
                  (img.height / 2 - y) * voxelSize,
                  z * voxelSize - depth / 2 // Center the depth around origin
                ))
              }
            }
          }
        }
        
        if (tempVoxels.length > 0) {
          const geometry = new THREE.BoxGeometry(voxelSize, voxelSize, voxelSize)
          const instancedMesh = new THREE.InstancedMesh(geometry, material, tempVoxels.length)
          
          const matrix = new THREE.Matrix4()
          tempVoxels.forEach((pos, i) => {
            matrix.setPosition(pos)
            instancedMesh.setMatrixAt(i, matrix)
          })
          instancedMesh.instanceMatrix.needsUpdate = true
          
          group.add(instancedMesh)
          voxelCount = tempVoxels.length
          
          console.log(`📦 Created ${voxelCount} voxels from image`)
        }
      }
      
      // Center and scale the model
      const box = new THREE.Box3().setFromObject(group)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      
      group.position.sub(center)
      const maxDim = Math.max(size.x, size.y, size.z)
      
      // Scale to reasonable size
      const targetSize = 5
      const scale = targetSize / maxDim
      group.scale.setScalar(scale)
      
      // Add to scene
      scene.add(group)
      groupRef.current = group
      
      // Store metadata for recreation
      group.userData.isPNG = true
      group.userData.sourceFile = file
      
      setHasSvg(true)
      
      console.log('✅ Image loaded successfully:', {
        voxelCount,
        finalScale: scale,
        size: { x: size.x * scale, y: size.y * scale, z: size.z * scale }
      })
      
      URL.revokeObjectURL(imageUrl)
      
    } catch (error) {
      console.error('Error loading image:', error)
      alert('Erro ao carregar imagem. Verifique se o arquivo é válido.')
    } finally {
      setLoading(false)
    }
  }, [state.debouncedSettings, setLoading, setFileName, setHasSvg])

  // Load OBJ files
  const loadOBJ = useCallback(async (file: File, scene: THREE.Scene) => {
    setLoading(true)
    setFileName(file.name)
    
    try {
      // For now, show a placeholder message
      // In a full implementation, you would use OBJLoader from three.js/examples/jsm/loaders/OBJLoader.js
      console.log('📦 OBJ loading placeholder for:', file.name)
      
      // Remove previous model
      if (groupRef.current) {
        scene.remove(groupRef.current)
      }
      
      // Create a simple placeholder cube to show OBJ loading works
      const group = new THREE.Group()
      const material = MaterialFactory.createMaterial(state.debouncedSettings)
      
      const geometry = new THREE.BoxGeometry(2, 2, 2)
      const mesh = new THREE.Mesh(geometry, material)
      mesh.name = 'obj-placeholder'
      group.add(mesh)
      
      // Add wireframe
      const wireframe = new THREE.WireframeGeometry(geometry)
      const wireframeMaterial = new THREE.LineBasicMaterial({ color: 0x00ff00 })
      const wireframeMesh = new THREE.LineSegments(wireframe, wireframeMaterial)
      group.add(wireframeMesh)
      
      scene.add(group)
      groupRef.current = group
      setHasSvg(true)
      
      console.log('✅ OBJ placeholder loaded (full OBJ loader coming soon)')
      
      alert('Suporte para OBJ está em desenvolvimento. Mostrando placeholder por enquanto.')
      
    } catch (error) {
      console.error('Error loading OBJ:', error)
      alert('Erro ao carregar arquivo OBJ.')
    } finally {
      setLoading(false)
    }
  }, [state.debouncedSettings, setLoading, setFileName, setHasSvg])

  const handleInitialized = useCallback((scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer) => {
    // Prevent multiple initializations
    if (sceneRef.current === scene) {
      console.log('⚠️ Scene already initialized, skipping')
      return
    }
    
    sceneRef.current = scene
    cameraRef.current = camera
    rendererRef.current = renderer
    camera.position.set(0, 0, 15)
    
    // Set initial background and lighting
    scene.background = new THREE.Color('#1a1a1a')
    LightingManager.setupLighting(scene, 'studio')
    
    console.log('✅ Scene initialized:', {
      cameraPosition: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
      cameraLookingAt: camera.getWorldDirection(new THREE.Vector3()),
      sceneChildren: scene.children.length,
      rendererSize: renderer.getSize(new THREE.Vector2()),
      lights: scene.children.filter(c => c instanceof THREE.Light).map(l => ({
        type: l.type,
        name: l.name
      }))
    })
    
    // Start render loop immediately
    if (!animationFrameRef.current) {
      const animate = () => {
        animationFrameRef.current = requestAnimationFrame(animate)
        
        if (rendererRef.current && sceneRef.current && cameraRef.current) {
          rendererRef.current.render(sceneRef.current, cameraRef.current)
        }
      }
      console.log('🎬 Starting render loop')
      animate()
    }
  }, [])

  const resetView = useCallback(() => {
    if (groupRef.current) {
      groupRef.current.rotation.set(0, 0, 0)
    }
  }, [])

  const zoomIn = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.position.multiplyScalar(0.8)
      cameraRef.current.updateProjectionMatrix()
    }
  }, [])

  const zoomOut = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.position.multiplyScalar(1.25)
      cameraRef.current.updateProjectionMatrix()
    }
  }, [])

  const exportModel = useCallback(() => {
    alert('Exportação em desenvolvimento. Em breve você poderá exportar como GLB/GLTF!')
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && sceneRef.current) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase()
      
      switch (fileExtension) {
        case 'svg':
      loadSVG(file, sceneRef.current)
          break
        case 'png':
        case 'jpg':
        case 'jpeg':
          loadImage(file, sceneRef.current)
          break
        case 'obj':
          loadOBJ(file, sceneRef.current)
          break
        default:
          alert('Formato de arquivo não suportado. Use SVG, PNG, JPG ou OBJ.')
      }
    }
  }, [loadSVG])

  const handleFileButtonClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const toggleQuickStart = useCallback(() => {
    setShowQuickStart(!state.showQuickStart)
  }, [state.showQuickStart, setShowQuickStart])

  const closeQuickStart = useCallback(() => {
    setShowQuickStart(false)
  }, [setShowQuickStart])

  const applyBackgroundColor = useCallback((color: string) => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(color)
    }
  }, [])

  // Apply material changes in real-time without reloading
  useEffect(() => {
    if (!groupRef.current || !state.hasSvg) return

    console.log('🎨 Applying material changes in real-time:', {
        material: state.settings.material,
      materialColor: state.settings.materialColor,
        metalness: state.settings.metalness,
        roughness: state.settings.roughness,
        emissiveIntensity: state.settings.emissiveIntensity
    })

    const newMaterial = MaterialFactory.createMaterial({
      ...state.settings,
      depth: state.debouncedSettings.depth,
      bevelEnabled: state.debouncedSettings.bevelEnabled,
      bevelThickness: state.debouncedSettings.bevelThickness,
      bevelSize: state.debouncedSettings.bevelSize
    })

    // Update all mesh materials
    groupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Skip wireframes and helpers
        if (child.name.includes('wireframe') || child.name.includes('helper')) {
          return
        }
        
        // Dispose old material
        if (Array.isArray(child.material)) {
          child.material.forEach(mat => mat.dispose())
        } else {
          child.material.dispose()
        }
        
        // Apply new material
        const materialClone = newMaterial.clone()
        
        // For colored material type, preserve original SVG path colors
        // But still apply the new color to non-SVG meshes
        if (state.settings.material === 'colored' && child.name.startsWith('svg-mesh-')) {
          const oldMaterial = child.material as THREE.MeshPhongMaterial | THREE.MeshStandardMaterial
          if (oldMaterial.color && oldMaterial.userData?.originalColor) {
            // Use the original SVG path color
            (materialClone as THREE.MeshPhongMaterial | THREE.MeshStandardMaterial).color = oldMaterial.userData.originalColor.clone()
          }
        }
        
        child.material = materialClone
      }
    })

    // Dispose the template material
    newMaterial.dispose()

  }, [
    state.settings.material,
    state.settings.materialColor,
    state.settings.metalness,
    state.settings.roughness,
    state.settings.emissiveIntensity,
    state.hasSvg
  ])

  // Unified debounce system for geometry settings
  useEffect(() => {
    if (!state.hasSvg) return
    
    // Check if any geometry settings changed
    const geometryChanged = requiresGeometryReload(state.debouncedSettings, state.settings)
    
    if (!geometryChanged) return
    
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }
    
    debounceTimeoutRef.current = setTimeout(() => {
      console.log('🔄 Updating debounced geometry settings:', {
        depth: state.settings.depth,
        bevelEnabled: state.settings.bevelEnabled,
        bevelThickness: state.settings.bevelThickness,
        bevelSize: state.settings.bevelSize,
        imageMode: state.settings.imageMode,
        imageQuality: state.settings.imageQuality
      })
      setDebouncedSettings(state.settings)
    }, 300)
    
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current)
      }
    }
  }, [
    state.settings,
    state.debouncedSettings,
    state.hasSvg,
    setDebouncedSettings
  ])

  // Auto-reload when debounced geometry settings change
  useEffect(() => {
    if (!groupRef.current || !sceneRef.current || !fileInputRef.current?.files?.[0]) return
    
    // Check if geometry settings actually changed
    const geometryChanged = GEOMETRY_SETTINGS.some(key => 
      state.debouncedSettings[key] !== state.settings[key]
    )
    
    if (geometryChanged) {
      console.log('🔄 Reloading model due to geometry changes')
        setApplyingChanges(true)
      
      const file = fileInputRef.current.files[0]
      const fileType = file.name.split('.').pop()?.toLowerCase()
      
      if (fileType === 'png' || fileType === 'jpg' || fileType === 'jpeg') {
        loadImage(file, sceneRef.current).finally(() => {
          setApplyingChanges(false)
        })
      } else {
        loadSVG(file, sceneRef.current).finally(() => {
          setApplyingChanges(false)
        })
      }
    }
  }, [
    state.debouncedSettings,
    state.settings,
    loadSVG,
    loadImage,
    setApplyingChanges
  ])

  // Apply lighting changes immediately
  useEffect(() => {
    if (sceneRef.current && state.hasSvg) {
      LightingManager.setupLighting(sceneRef.current, state.settings.lighting)
    }
  }, [state.settings.lighting, state.hasSvg])

  // Apply wireframe visibility changes
  useEffect(() => {
    if (!groupRef.current || !state.hasSvg) return

    const group = groupRef.current
    group.traverse((child) => {
      if (child.name.startsWith('svg-wireframe-')) {
        child.visible = state.settings.showWireframe || false
      }
    })
  }, [state.settings.showWireframe, state.hasSvg])

  // Apply transform changes in real-time (without reloading SVG)
  useEffect(() => {
    if (!groupRef.current || !state.hasSvg) return

    const group = groupRef.current
    const originalScale = group.userData.originalScale || { x: 1, y: -1, z: 1 }
    
    // Apply position
    group.position.x = (group.userData.originalPosition?.x || 0) + (state.settings.positionX || 0)
    group.position.y = (group.userData.originalPosition?.y || 0) + (state.settings.positionY || 0)
    group.position.z = (group.userData.originalPosition?.z || 0) + (state.settings.positionZ || 0)
    
    // Apply rotation (convert degrees to radians)
    group.rotation.x = ((state.settings.rotationX || 0) * Math.PI) / 180
    group.rotation.y = ((state.settings.rotationY || 0) * Math.PI) / 180
    group.rotation.z = ((state.settings.rotationZ || 0) * Math.PI) / 180
    
    // Apply scale (combine original scale with user settings)
    group.scale.x = originalScale.x * (state.settings.scale || 1) * (state.settings.scaleX || 1)
    group.scale.y = originalScale.y * (state.settings.scale || 1) * (state.settings.scaleY || 1)
    group.scale.z = originalScale.z * (state.settings.scale || 1) * (state.settings.scaleZ || 1)

  }, [
    state.settings.positionX, state.settings.positionY, state.settings.positionZ,
    state.settings.rotationX, state.settings.rotationY, state.settings.rotationZ,
    state.settings.scale, state.settings.scaleX, state.settings.scaleY, state.settings.scaleZ,
    state.hasSvg
  ])

  // Recreate PNG object when extrusion settings change
  useEffect(() => {
    if (groupRef.current && groupRef.current.userData.isPNG && sceneRef.current) {
      const currentFile = groupRef.current.userData.sourceFile
      if (currentFile) {
        console.log('🔄 Recreating PNG with new extrusion settings')
        loadImage(currentFile, sceneRef.current)
      }
    }
  }, [
    state.debouncedSettings.depth,
    state.debouncedSettings.bevelEnabled,
    state.debouncedSettings.bevelThickness,
    state.debouncedSettings.bevelSize,
    state.debouncedSettings.imageMode,
    loadImage
  ])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        console.log('🛑 Stopping render loop on unmount')
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
    }
  }, [])

  return (
    <div className="relative w-full h-full">
      <BackButton />
      
      {/* Theme Toggle */}
      <div className="fixed bottom-6 left-6 z-50">
        <ThemeToggle />
      </div>
      
      <BaseThreeJS
        cameraConfig={{ fov: 45, near: 0.1, far: 1000, position: [0, 0, 15] }}
        orbitControlsConfig={{ 
          enableDamping: true, 
          dampingFactor: 0.05,
          minDistance: 5,
          maxDistance: 50
        }}
        onInitialized={handleInitialized}
        className="w-full h-full min-h-screen"
        style={{ backgroundColor: state.settings.backgroundColor }}
        showGrid={state.settings.showGrid}
        showLoading={false}
      />
      
      {/* Upload Button - Centered */}
      {!state.hasSvg ? (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".svg,.png,.jpg,.jpeg,.obj"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={handleFileButtonClick}
              disabled={state.isLoading}
              className="flex items-center gap-3 px-6 py-4 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed font-mono text-lg transition-all duration-200 rounded-lg shadow-2xl hover:scale-105 active:scale-95 active:shadow-lg"
            >
              <Upload size={24} />
              {state.isLoading ? 'Loading...' : 'Upload File'}
            </button>
            
            <div className="text-center">
              <h1 className="text-2xl font-bold text-theme mb-2 font-mono">Multi-Format 3D Converter</h1>
              <p className="text-theme-secondary text-sm font-mono">Upload SVG, PNG, JPG or OBJ files and create 3D objects ⚡</p>
              <div className="flex flex-wrap justify-center gap-2 mt-2 text-xs text-theme-secondary">
                <span className="px-2 py-1 glass-theme rounded">SVG</span>
                <span className="px-2 py-1 glass-theme rounded">PNG</span>
                <span className="px-2 py-1 glass-theme rounded">JPG</span>
                <span className="px-2 py-1 glass-theme rounded">OBJ</span>
              </div>
            </div>
            
            {!state.showQuickStart && (
              <button
                onClick={toggleQuickStart}
                className="flex items-center gap-2 px-4 py-2 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent font-mono text-sm transition-all duration-200 rounded-lg"
              >
                <HelpCircle size={16} />
                Show Quick Start
              </button>
            )}
          </div>
        </div>
      ) : (
        // Top-left button when SVG is loaded
        <div className="absolute top-24 left-6 z-10 flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".svg,.png,.jpg,.jpeg,.obj"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={handleFileButtonClick}
            disabled={state.isLoading}
            className="flex items-center gap-2 px-3 py-2 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed font-mono text-sm transition-all duration-200 rounded-lg active:scale-95"
          >
            <Upload size={16} />
            Change File
          </button>
          {state.fileName && (
            <div className="flex items-center text-xs text-theme-secondary glass-theme px-2 py-1 font-mono rounded-lg">
              {state.fileName}
            </div>
          )}
        </div>
      )}

      {/* Controls Panel - Using New Architecture */}
      {state.hasSvg && (
        <div className="absolute top-24 right-6 z-10 glass-theme border-theme-border w-80 max-h-[calc(100vh-140px)] overflow-y-auto rounded-lg p-4">
          
          {/* Material Controller */}
          <MaterialController className="mb-6" />
          
          {/* Lighting Controller */}
          <LightingController className="mb-6" />
          
          {/* Environment Controls */}
          <div className="mb-6">
            <h3 className="text-theme font-bold mb-3 text-sm font-mono">Environment</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-theme-secondary text-xs mb-1 font-mono">Background Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={state.settings.backgroundColor}
                    onChange={(e) => {
                      setSettings({ backgroundColor: e.target.value })
                      applyBackgroundColor(e.target.value)
                    }}
                    className="w-8 h-8 rounded border border-theme-border cursor-pointer"
                  />
                  <input
                    type="text"
                    value={state.settings.backgroundColor}
                    onChange={(e) => {
                      setSettings({ backgroundColor: e.target.value })
                      applyBackgroundColor(e.target.value)
                    }}
                    className="flex-1 px-2 py-1 glass-theme text-theme text-xs font-mono rounded-lg focus:outline-none focus:border-accent transition-colors"
                    placeholder="#1a1a1a"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.settings.showGrid}
                  onChange={(e) => setSettings({ showGrid: e.target.checked })}
                  className="w-4 h-4 rounded accent-accent"
                />
                <span className="text-theme-secondary text-xs font-mono">Show Grid</span>
          </div>

              <div className="flex items-center space-x-2 cursor-pointer">
              <input
                  type="checkbox"
                  checked={state.settings.showWireframe || false}
                  onChange={(e) => setSettings({ showWireframe: e.target.checked })}
                  className="w-4 h-4 rounded accent-accent"
                />
                <span className="text-theme-secondary text-xs font-mono">Show Wireframe</span>
              </div>
            </div>
          </div>

          {/* PNG Mode Controller */}
          <PNGModeController className="mb-6" />

          {/* Transform Controller */}
          <TransformController 
            className="mb-6" 
            onResetTransform={() => {
              setSettings({
                positionX: 0, positionY: 0, positionZ: 0,
                rotationX: 0, rotationY: 0, rotationZ: 0,
                scaleX: 1, scaleY: 1, scaleZ: 1
              })
            }}
          />

          {/* Extrusion Controller */}
          <ExtrusionController className="mb-6" />

          {/* Controls */}
          <div className="space-y-2">
            <div className="flex gap-2">
            <button
                onClick={resetView}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent font-mono text-xs transition-all duration-200 rounded-lg"
            >
                <RotateCw size={14} />
                Reset View
            </button>
            
              <button
                onClick={() => {
                  setSettings({
                    positionX: 0, positionY: 0, positionZ: 0,
                    rotationX: 0, rotationY: 0, rotationZ: 0,
                    scaleX: 1, scaleY: 1, scaleZ: 1
                  })
                }}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent font-mono text-xs transition-all duration-200 rounded-lg"
              >
                <RotateCw size={14} />
                Reset Transform
              </button>
            </div>
            
            <div className="flex gap-2">
              
              <button
                onClick={zoomIn}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent font-mono text-xs transition-all duration-200 rounded-lg"
              >
                <ZoomIn size={14} />
                Zoom In
              </button>
              
              <button
                onClick={zoomOut}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent font-mono text-xs transition-all duration-200 rounded-lg"
              >
                <ZoomOut size={14} />
                Zoom Out
              </button>
            </div>
            
            <button
              onClick={exportModel}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 glass-theme text-theme hover:bg-theme-glass-hover hover:border-accent font-mono text-xs transition-all duration-200 rounded-lg"
            >
              <Download size={14} />
              Export with Background
            </button>
          </div>
        </div>
      )}

      {/* Instructions - Draggable Window */}
      {!state.hasSvg && (
        <DraggableWindow
          title="🚀 Quick Start"
          isOpen={state.showQuickStart}
          onClose={closeQuickStart}
          className="w-80"
        >
          <ul className="text-theme-secondary text-xs space-y-2 font-mono">
            <li>• Click &ldquo;Upload SVG&rdquo; to select your SVG file</li>
            <li>• Watch your 2D design transform into 3D</li>
            <li>• Use mouse to rotate and zoom the model</li>
            <li>• Adjust settings to customize the 3D effect</li>
            <li>• Export your creation (coming soon!)</li>
          </ul>
        </DraggableWindow>
      )}

      {/* Loading Overlay */}
      {state.isLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center glass-theme">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent mx-auto mb-4"></div>
            <div className="text-theme text-base font-mono">Converting SVG to 3D...</div>
          </div>
        </div>
      )}
      
      <UniversalFooter isDarkMode={true} />
    </div>
  )
})
