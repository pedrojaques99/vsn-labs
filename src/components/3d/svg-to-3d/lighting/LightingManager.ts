import * as THREE from 'three'

export type LightingPreset = 'studio' | 'warm' | 'cool' | 'dramatic'

export class LightingManager {
  static setupLighting(scene: THREE.Scene, preset: LightingPreset): void {
    // Remove existing lights
    const lightsToRemove = scene.children.filter(child => child instanceof THREE.Light)
    lightsToRemove.forEach(light => scene.remove(light))
    
    switch (preset) {
      case 'studio':
        this.setupStudioLighting(scene)
        break
      case 'warm':
        this.setupWarmLighting(scene)
        break
      case 'cool':
        this.setupCoolLighting(scene)
        break
      case 'dramatic':
        this.setupDramaticLighting(scene)
        break
    }
  }

  private static setupStudioLighting(scene: THREE.Scene): void {
    // Professional studio lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6)
    ambientLight.name = 'ambientLight'
    scene.add(ambientLight)
    
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.8)
    keyLight.name = 'keyLight'
    keyLight.position.set(5, 5, 5)
    scene.add(keyLight)
    
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3)
    fillLight.name = 'fillLight'
    fillLight.position.set(-5, 0, 5)
    scene.add(fillLight)
  }

  private static setupWarmLighting(scene: THREE.Scene): void {
    // Warm, cozy lighting
    const ambientLight = new THREE.AmbientLight(0xffa500, 0.4)
    ambientLight.name = 'ambientLight'
    scene.add(ambientLight)
    
    const warmLight = new THREE.DirectionalLight(0xffa500, 0.6)
    warmLight.name = 'warmLight'
    warmLight.position.set(5, 5, 5)
    scene.add(warmLight)
    
    const candleLight = new THREE.PointLight(0xff6600, 0.3, 100)
    candleLight.name = 'candleLight'
    candleLight.position.set(0, 10, 0)
    scene.add(candleLight)
  }

  private static setupCoolLighting(scene: THREE.Scene): void {
    // Cool, blue lighting
    const ambientLight = new THREE.AmbientLight(0x87ceeb, 0.4)
    ambientLight.name = 'ambientLight'
    scene.add(ambientLight)
    
    const coolLight = new THREE.DirectionalLight(0x87ceeb, 0.6)
    coolLight.name = 'coolLight'
    coolLight.position.set(5, 5, 5)
    scene.add(coolLight)
    
    const rimLight = new THREE.DirectionalLight(0x4fc3f7, 0.4)
    rimLight.name = 'rimLight'
    rimLight.position.set(-5, 0, 5)
    scene.add(rimLight)
  }

  private static setupDramaticLighting(scene: THREE.Scene): void {
    // High contrast dramatic lighting
    const ambientLight = new THREE.AmbientLight(0x202020, 0.2)
    ambientLight.name = 'ambientLight'
    scene.add(ambientLight)
    
    const dramaticLight = new THREE.DirectionalLight(0xffffff, 1.2)
    dramaticLight.name = 'dramaticLight'
    dramaticLight.position.set(10, 10, 5)
    scene.add(dramaticLight)
    
    const backLight = new THREE.DirectionalLight(0xffffff, 0.5)
    backLight.name = 'backLight'
    backLight.position.set(-10, 0, -5)
    scene.add(backLight)
  }

  static getLightingDescription(preset: LightingPreset): string {
    switch (preset) {
      case 'studio':
        return 'Professional studio lighting with even illumination'
      case 'warm':
        return 'Warm, cozy lighting with orange tones'
      case 'cool':
        return 'Cool, blue lighting for modern feel'
      case 'dramatic':
        return 'High contrast lighting for dramatic effect'
      default:
        return 'Unknown lighting preset'
    }
  }

  static getLightingIcon(preset: LightingPreset): string {
    switch (preset) {
      case 'studio':
        return '💡'
      case 'warm':
        return '🔥'
      case 'cool':
        return '❄️'
      case 'dramatic':
        return '⚡'
      default:
        return '💡'
    }
  }
}
