export type PhysicsMode = 
  | 'GRAVITY_COLLAPSE'
  | 'QUANTUM_VORTEX'
  | 'SUPERNOVA_PLASMAPHASE'
  | 'EMERGENT_LIFE'
  | 'LORENZ_ATTRACTOR'
  | 'BLACK_HOLE_HORIZON';

export type PointerForceMode = 
  | 'ATTRACT' 
  | 'REPEL' 
  | 'VORTEX' 
  | 'PLASMA_TETHER' 
  | 'TIME_DILATION';

export type ColorPalette = 
  | 'NEON_CYBER' 
  | 'COSMIC_NEBULA' 
  | 'SOLAR_GOLD' 
  | 'BIO_LUMINESCENT' 
  | 'SYNTHWAVE' 
  | 'QUANTUM_MONO';

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  charge: number; // +1 or -1 for quantum spin
  hue: number;
  size: number;
  life: number; // 0 to 1
  maxLife: number;
  type: 'standard' | 'quantum' | 'organism' | 'star';
  // Artificial Life properties if type === 'organism'
  energy?: number;
  dnaSpeed?: number;
  dnaVision?: number;
  species?: 'eater' | 'hunter' | 'weaver';
}

export interface PhysicsSettings {
  mode: PhysicsMode;
  particleCount: number;
  gravityConstant: number;
  damping: number; // friction 0.95 to 0.999
  quantumTurbulence: number;
  collisionElasticity: number;
  trailAlpha: number; // 0.05 (long trails) to 1.0 (no trails)
  colorPalette: ColorPalette;
  timeScale: number; // 0.1 to 2.0
  pointerForce: PointerForceMode;
  pointerRadius: number;
  pointerStrength: number;
  glowIntensity: number;
  enableSoundTrigger: boolean;
}

export interface AudioSettings {
  masterVolume: number;
  droneVolume: number;
  synthScale: 'PENTATONIC' | 'MINOR_BLUES' | 'CYBER_DORIAN' | 'MICROTONAL';
  waveform: OscillatorType;
  cutoffFreq: number;
  resonance: number;
  delayFeedback: number;
  isMuted: boolean;
}

export interface TelemetryData {
  fps: number;
  activeParticles: number;
  organismCount: number;
  totalKineticEnergy: number;
  centerMassDensity: number;
  audioPeak: number;
}

export interface PresetScenario {
  id: string;
  name: string;
  description: string;
  mode: PhysicsMode;
  particleCount: number;
  gravity: number;
  palette: ColorPalette;
  pointerForce: PointerForceMode;
  turbulence: number;
}
