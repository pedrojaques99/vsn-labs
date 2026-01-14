<!-- 2c5d8a89-2980-444a-a05f-79c571d368e8 f72ac5f1-9d9a-4b18-ad8b-3c2851a9545b -->
# Refactor vsn-homepage.tsx for Component Consistency

## Phase 1: Extract Duplicated Components

### 1.1 Create `src/components/shared/ToolIcon.tsx`

Extract the ToolIcon component (lines 20-147 in vsn-homepage.tsx) which is duplicated in jaques-profile.tsx. This includes all icon SVG cases (vortex, grid-paint, youtube, ellipse-audio, palette, halftone, vsn-labs, svg-to-3d, team).

### 1.2 Create `src/components/shared/InteractiveASCII.tsx`

Extract InteractiveASCII component (lines 306-550 in vsn-homepage.tsx) used in vsn-homepage, jaques-profile, and pedro-xavier-profile. Make it accept props for custom ASCII art text and isDarkMode.

### 1.3 Create `src/components/shared/MinimalParticleBackground.tsx`

Extract MinimalParticleBackground component (lines 158-303 in vsn-homepage.tsx) including Particle interface and all animation logic.

### 1.4 Update imports in related files

- Update `src/components/2d/jaques-profile.tsx` to import ToolIcon and InteractiveASCII from shared
- Update `src/components/2d/pedro-xavier-profile.tsx` to import InteractiveASCII from shared
- Update `src/components/shared/index.ts` to export new components

## Phase 2: Break Down Main Component

### 2.1 Create `src/components/2d/homepage/HeroSection.tsx`

Extract hero section including:

- InteractiveASCII display
- Background overlay
- Subtitle text
Props: `isDarkMode`, `isScrolled`, `showLoadingText`

### 2.2 Create `src/components/2d/homepage/TransitionOverlay.tsx`

Extract transition overlay (lines 879-894) with animation and loading text.
Props: `showTransitionOverlay`, `transitionStep`

### 2.3 Create `src/components/2d/homepage/FloatingControlButton.tsx`

Extract reusable floating button component used 4 times (Tools, Team, About, Contact).
Props: `position`, `icon`, `label`, `isCollapsed`, `onClick`, `isDarkMode`, `isScrolled`, `transitionStep`

### 2.4 Create `src/components/2d/homepage/FloatingPanel.tsx`

Extract reusable panel component for Tools/Team/About/Contact panels.
Props: `position`, `title`, `isCollapsed`, `onClose`, `isDarkMode`, `children`

### 2.5 Create `src/components/2d/homepage/CollapsibleSection.tsx`

Extract collapsible section pattern used for Tools/Team/About/Contact/Portfolio sections in scroll mode.
Props: `title`, `isCollapsed`, `onToggle`, `isDarkMode`, `isScrolled`, `children`

### 2.6 Refactor main component

Update `src/components/2d/vsn-homepage.tsx` to use new sub-components, reducing from ~1749 lines to ~400-500 lines focused on state management and layout orchestration.

## Files to Create

- `src/components/shared/ToolIcon.tsx`
- `src/components/shared/InteractiveASCII.tsx`  
- `src/components/shared/MinimalParticleBackground.tsx`
- `src/components/2d/homepage/HeroSection.tsx`
- `src/components/2d/homepage/TransitionOverlay.tsx`
- `src/components/2d/homepage/FloatingControlButton.tsx`
- `src/components/2d/homepage/FloatingPanel.tsx`
- `src/components/2d/homepage/CollapsibleSection.tsx`
- `src/components/2d/homepage/index.ts` (barrel export)

## Files to Modify

- `src/components/2d/vsn-homepage.tsx` (refactor to use new components)
- `src/components/2d/jaques-profile.tsx` (update imports)
- `src/components/2d/pedro-xavier-profile.tsx` (update imports)
- `src/components/shared/index.ts` (add exports)