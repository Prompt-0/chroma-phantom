import React, { useState } from 'react';
import { 
  X, 
  Zap, 
  Volume2, 
  Dna, 
  Palette, 
  Sliders, 
  RotateCcw,
  Sparkles
} from 'lucide-react';
import type { 
  PhysicsSettings, 
  AudioSettings, 
  PhysicsMode, 
  PointerForceMode, 
  ColorPalette 
} from '../types/physics';
import { PRESET_SCENARIOS } from '../engine/presets';

interface ControlPanelProps {
  isOpen: boolean;
  onClose: () => void;
  physicsSettings: PhysicsSettings;
  onUpdatePhysics: (newSettings: Partial<PhysicsSettings>) => void;
  audioSettings: AudioSettings;
  onUpdateAudio: (newSettings: Partial<AudioSettings>) => void;
  onResetParticles: () => void;
}

type TabType = 'PHYSICS' | 'SYNTH' | 'LIFE' | 'STYLE';

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isOpen,
  onClose,
  physicsSettings,
  onUpdatePhysics,
  audioSettings,
  onUpdateAudio,
  onResetParticles,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('PHYSICS');

  if (!isOpen) return null;

  return (
    <aside className="fixed top-20 right-6 bottom-20 z-40 w-full max-w-md glass-panel rounded-2xl border border-slate-800 flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-sky-400" />
          <h2 className="font-heading font-bold text-slate-100 text-base">MULTIVERSE CONTROLS</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onResetParticles}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-white/5 transition-colors"
            title="Reset Simulation Particles"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-4 border-b border-slate-800/80 bg-slate-950/40 p-1">
        <button
          onClick={() => setActiveTab('PHYSICS')}
          className={`flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === 'PHYSICS' ? 'bg-sky-500/15 text-sky-400 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Zap className="w-3.5 h-3.5" />
          Physics
        </button>
        <button
          onClick={() => setActiveTab('SYNTH')}
          className={`flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === 'SYNTH' ? 'bg-emerald-500/15 text-emerald-400 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          Synth
        </button>
        <button
          onClick={() => setActiveTab('LIFE')}
          className={`flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === 'LIFE' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Dna className="w-3.5 h-3.5" />
          Life
        </button>
        <button
          onClick={() => setActiveTab('STYLE')}
          className={`flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === 'STYLE' ? 'bg-violet-500/15 text-violet-400 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Palette className="w-3.5 h-3.5" />
          Style
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* PHYSICS TAB */}
        {activeTab === 'PHYSICS' && (
          <>
            {/* Simulation Mode */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Simulation Dynamics</label>
              <select
                value={physicsSettings.mode}
                onChange={(e) => onUpdatePhysics({ mode: e.target.value as PhysicsMode })}
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl p-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                <option value="GRAVITY_COLLAPSE">🌌 Gravitational Orbital Collapse</option>
                <option value="QUANTUM_VORTEX">⚛️ Quantum Vortex & Charge Spin</option>
                <option value="SUPERNOVA_PLASMAPHASE">🌋 Supernova Plasma Shockwave</option>
                <option value="EMERGENT_LIFE">🧬 Cybernetic Emergent Organisms</option>
                <option value="LORENZ_ATTRACTOR">🌀 Lorenz Butterfly Chaos Attractor</option>
                <option value="BLACK_HOLE_HORIZON">🕳️ Black Hole Event Horizon</option>
              </select>
            </div>

            {/* Particle Count Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Particle Count</span>
                <span className="text-sky-300 font-bold">{physicsSettings.particleCount.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="2000"
                max="30000"
                step="1000"
                value={physicsSettings.particleCount}
                onChange={(e) => onUpdatePhysics({ particleCount: parseInt(e.target.value) })}
                className="range-slider"
              />
            </div>

            {/* Gravity Constant */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Gravity Constant</span>
                <span className="text-sky-300 font-bold">{physicsSettings.gravityConstant.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="4.0"
                step="0.1"
                value={physicsSettings.gravityConstant}
                onChange={(e) => onUpdatePhysics({ gravityConstant: parseFloat(e.target.value) })}
                className="range-slider"
              />
            </div>

            {/* Friction Damping */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Damping (Friction)</span>
                <span className="text-sky-300 font-bold">{physicsSettings.damping.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="0.92"
                max="0.999"
                step="0.001"
                value={physicsSettings.damping}
                onChange={(e) => onUpdatePhysics({ damping: parseFloat(e.target.value) })}
                className="range-slider"
              />
            </div>

            {/* Pointer Force Mode */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Mouse Force Field Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {(['ATTRACT', 'REPEL', 'VORTEX', 'PLASMA_TETHER', 'TIME_DILATION'] as PointerForceMode[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => onUpdatePhysics({ pointerForce: f })}
                    className={`py-2 px-2.5 rounded-lg text-xs font-mono border text-left transition-all ${physicsSettings.pointerForce === f ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold' : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                  >
                    {f.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Pointer Radius */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Force Field Radius</span>
                <span className="text-sky-300 font-bold">{physicsSettings.pointerRadius}px</span>
              </div>
              <input
                type="range"
                min="50"
                max="400"
                step="10"
                value={physicsSettings.pointerRadius}
                onChange={(e) => onUpdatePhysics({ pointerRadius: parseInt(e.target.value) })}
                className="range-slider"
              />
            </div>
          </>
        )}

        {/* SYNTH TAB */}
        {activeTab === 'SYNTH' && (
          <>
            {/* Master Volume */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Master Volume</span>
                <span className="text-emerald-400 font-bold">{Math.round(audioSettings.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1.0"
                step="0.05"
                value={audioSettings.masterVolume}
                onChange={(e) => onUpdateAudio({ masterVolume: parseFloat(e.target.value) })}
                className="range-slider"
              />
            </div>

            {/* Sub-bass Drone Volume */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Sub-bass Drone</span>
                <span className="text-emerald-400 font-bold">{Math.round(audioSettings.droneVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.5"
                step="0.02"
                value={audioSettings.droneVolume}
                onChange={(e) => onUpdateAudio({ droneVolume: parseFloat(e.target.value) })}
                className="range-slider"
              />
            </div>

            {/* Harmonic Scale Selector */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Harmonic Pitch Scale</label>
              <select
                value={audioSettings.synthScale}
                onChange={(e) => onUpdateAudio({ synthScale: e.target.value as AudioSettings['synthScale'] })}
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl p-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
              >
                <option value="PENTATONIC">🎶 Cosmic Pentatonic</option>
                <option value="MINOR_BLUES">🎷 Deep Space Minor Blues</option>
                <option value="CYBER_DORIAN">⚡ Cyberpunk Dorian</option>
                <option value="MICROTONAL">🌀 Quantum Microtonal</option>
              </select>
            </div>

            {/* Cutoff Frequency */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Filter Cutoff (Hz)</span>
                <span className="text-emerald-400 font-bold">{audioSettings.cutoffFreq} Hz</span>
              </div>
              <input
                type="range"
                min="200"
                max="6000"
                step="100"
                value={audioSettings.cutoffFreq}
                onChange={(e) => onUpdateAudio({ cutoffFreq: parseInt(e.target.value) })}
                className="range-slider"
              />
            </div>

            {/* Delay Echo Feedback */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Echo Delay Feedback</span>
                <span className="text-emerald-400 font-bold">{Math.round(audioSettings.delayFeedback * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="0.75"
                step="0.05"
                value={audioSettings.delayFeedback}
                onChange={(e) => onUpdateAudio({ delayFeedback: parseFloat(e.target.value) })}
                className="range-slider"
              />
            </div>

            {/* Collision Sound Triggers Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-xs font-mono text-slate-300">Kinetic Sound Triggers</span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={physicsSettings.enableSoundTrigger}
                  onChange={(e) => onUpdatePhysics({ enableSoundTrigger: e.target.checked })}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          </>
        )}

        {/* LIFE TAB */}
        {activeTab === 'LIFE' && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 font-mono">
              Emergent Cybernetic Organisms utilize boid flocking, predator-prey dynamics, and energy consumption.
            </div>

            <button
              onClick={() => {
                onUpdatePhysics({ mode: 'EMERGENT_LIFE' });
                onResetParticles();
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 text-slate-950 font-heading font-bold text-sm shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              <Dna className="w-4 h-4" />
              Seed Primordial Ecosystem
            </button>
          </div>
        )}

        {/* STYLE TAB */}
        {activeTab === 'STYLE' && (
          <>
            {/* Preset Scenarios List */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Quick Preset Scenarios</label>
              <div className="space-y-2">
                {PRESET_SCENARIOS.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      onUpdatePhysics({
                        mode: p.mode,
                        particleCount: p.particleCount,
                        gravityConstant: p.gravity,
                        colorPalette: p.palette,
                        pointerForce: p.pointerForce,
                        quantumTurbulence: p.turbulence,
                      });
                      onResetParticles();
                    }}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-violet-500/50 cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-200 group-hover:text-violet-300">{p.name}</div>
                      <div className="text-xs text-slate-400">{p.description}</div>
                    </div>
                    <Sparkles className="w-4 h-4 text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
            </div>

            {/* Color Palette */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Color Scheme</label>
              <select
                value={physicsSettings.colorPalette}
                onChange={(e) => onUpdatePhysics({ colorPalette: e.target.value as ColorPalette })}
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl p-2.5 text-sm text-slate-100 focus:border-violet-400 focus:outline-none"
              >
                <option value="NEON_CYBER">💎 Neon Cyber Cyan</option>
                <option value="COSMIC_NEBULA">🌌 Deep Cosmic Nebula</option>
                <option value="SOLAR_GOLD">🔥 Incandescent Solar Gold</option>
                <option value="BIO_LUMINESCENT">🌿 Bio-Luminescent Deep</option>
                <option value="SYNTHWAVE">🌴 Hyper Synthwave</option>
                <option value="QUANTUM_MONO">⚪ Quantum Platinum Mono</option>
              </select>
            </div>

            {/* Glow Intensity */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Glow Aura Intensity</span>
                <span className="text-violet-300 font-bold">{physicsSettings.glowIntensity}</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="1"
                value={physicsSettings.glowIntensity}
                onChange={(e) => onUpdatePhysics({ glowIntensity: parseInt(e.target.value) })}
                className="range-slider"
              />
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
