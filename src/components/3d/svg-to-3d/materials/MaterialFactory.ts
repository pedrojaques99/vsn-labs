import * as THREE from 'three'
import { ExtrudeSettings } from '../context/SvgTo3DContext'

export class MaterialFactory {
  static createMaterial(settings: ExtrudeSettings): THREE.Material {
    const color = new THREE.Color(settings.materialColor)
    
    switch (settings.material) {
      case 'basic':
        return new THREE.MeshLambertMaterial({ 
          color,
          side: THREE.DoubleSide
        })
      
      case 'metallic':
        return new THREE.MeshStandardMaterial({ 
          color,
          metalness: settings.metalness,
          roughness: settings.roughness,
          side: THREE.DoubleSide
        })
      
      case 'colored':
        return new THREE.MeshPhongMaterial({ 
          color,
          shininess: 100,
          side: THREE.DoubleSide
        })
      
      case 'glass':
        return new THREE.MeshPhysicalMaterial({ 
          color,
          metalness: 0,
          roughness: 0,
          transmission: 0.9,
          transparent: true,
          opacity: 0.7,
          side: THREE.DoubleSide
        })
      
      case 'emissive':
        return new THREE.MeshStandardMaterial({ 
          color,
          emissive: color,
          emissiveIntensity: settings.emissiveIntensity,
          side: THREE.DoubleSide
        })
      
      default:
        return new THREE.MeshLambertMaterial({ 
          color, 
          side: THREE.DoubleSide 
        })
    }
  }

  static getMaterialDescription(material: ExtrudeSettings['material']): string {
    switch (material) {
      case 'basic':
        return 'Matte surface without reflections'
      case 'metallic':
        return 'Metal-like surface with customizable metalness'
      case 'colored':
        return 'Glossy surface with specular highlights'
      case 'glass':
        return 'Transparent glass-like material'
      case 'emissive':
        return 'Self-illuminating material that glows'
      default:
        return 'Unknown material type'
    }
  }

  static getMaterialIcon(material: ExtrudeSettings['material']): string {
    switch (material) {
      case 'basic':
        return '🔘'
      case 'metallic':
        return '⚙️'
      case 'colored':
        return '✨'
      case 'glass':
        return '🔮'
      case 'emissive':
        return '💡'
      default:
        return '❓'
    }
  }
}
