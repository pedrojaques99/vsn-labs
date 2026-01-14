// Main component
export { SvgTo3DConverter } from './SvgTo3DConverter'

// Context
export { SvgTo3DProvider, useSvgTo3D } from './context/SvgTo3DContext'
export type { ExtrudeSettings } from './context/SvgTo3DContext'

// Controllers
export { MaterialController } from './controllers/MaterialController'
export { LightingController } from './controllers/LightingController'
export { ExtrusionController } from './controllers/ExtrusionController'
export { TransformController } from './controllers/TransformController'
export { ControlDropdown } from './controllers/ControlDropdown'
export type { DropdownOption } from './controllers/ControlDropdown'

// Utilities
export { MaterialFactory } from './materials/MaterialFactory'
export { LightingManager } from './lighting/LightingManager'
export type { LightingPreset } from './lighting/LightingManager'
