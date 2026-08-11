import React from 'react';
import { 
  Zap, 
  Volume2, 
  VolumeX, 
  Camera, 
  Mic, 
  Square, 
  Sliders, 
  Sparkles, 
  Maximize,
  Keyboard
} from 'lucide-react';
import { PRESET_SCENARIOS } from '../engine/presets';
import type { PresetScenario } from '../types/physics';

interface NavbarProps {
  currentPresetId: string;
  onSelectPreset: (preset: PresetScenario) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onTriggerSupernova: () => void;
  onTakeSnapshot: () => void;
  isRecordingAudio: boolean;
  onToggleAudioRecord: () => void;
  onToggleControls: () => void;
  onOpenSynthPad: () => void;
  isControlsOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPresetId,
  onSelectPreset,
  isMuted,
  onToggleMute,
  onTriggerSupernova,
  onTakeSnapshot,
  isRecordingAudio,
  onToggleAudioRecord,
  onToggleControls,
  onOpenSynthPad,
  isControlsOpen,
}) => {
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <header className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-6 py-4 glass-panel border-b-0 rounded-b-xl mx-4 mt-2">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-sky-500/20">
          <Zap className="w-5 h-5 text-slate-950 font-bold" />
        </div>
        <div>
          <h1 className="font-heading text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-emerald-300 to-amber-300">
            CHROMA PHANTOM
          </h1>
          <p className="text-xs text-slate-400 font-mono tracking-wide">
            QUANTUM MULTIVERSE & SYNTH ENGINE
          </p>
        </div>
      </div>

      {/* Preset Scenario Selector Pill */}
      <div className="hidden md:flex items-center gap-2 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800">
        <Sparkles className="w-4 h-4 text-sky-400 ml-2" />
        <select
          value={currentPresetId}
          onChange={(e) => {
            const selected = PRESET_SCENARIOS.find((p) => p.id === e.target.value);
            if (selected) onSelectPreset(selected);
          }}
          className="bg-transparent text-sm font-medium text-slate-200 focus:outline-none cursor-pointer pr-3 py-1"
        >
          {PRESET_SCENARIOS.map((p) => (
            <option key={p.id} value={p.id} className="bg-slate-900 text-slate-200">
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onTriggerSupernova}
          className="glass-button text-amber-400 hover:text-amber-300 border-amber-500/30 hover:border-amber-500/60"
          title="Trigger Supernova Impulse"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">Supernova</span>
        </button>

        <button
          onClick={onOpenSynthPad}
          className="glass-button text-emerald-400 border-emerald-500/30 hover:border-emerald-500/60"
          title="Open Interactive Synth Pad"
        >
          <Keyboard className="w-4 h-4" />
          <span className="hidden sm:inline">Synth Pad</span>
        </button>

        <button
          onClick={onToggleMute}
          className={`glass-button ${isMuted ? 'text-rose-400 border-rose-500/30' : 'text-sky-400 border-sky-500/30'}`}
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          onClick={onToggleAudioRecord}
          className={`glass-button ${isRecordingAudio ? 'active text-rose-400 border-rose-500/50' : 'text-slate-300'}`}
          title={isRecordingAudio ? 'Stop Audio Recording' : 'Record Audio Performance'}
        >
          {isRecordingAudio ? <Square className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" /> : <Mic className="w-4 h-4" />}
          <span className="hidden lg:inline">{isRecordingAudio ? 'Recording...' : 'Record Audio'}</span>
        </button>

        <button
          onClick={onTakeSnapshot}
          className="glass-button text-slate-300"
          title="Capture High-Res PNG Snapshot"
        >
          <Camera className="w-4 h-4" />
          <span className="hidden lg:inline">Snapshot</span>
        </button>

        <button
          onClick={toggleFullscreen}
          className="glass-button text-slate-300"
          title="Toggle Fullscreen Mode"
        >
          <Maximize className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleControls}
          className={`glass-button ${isControlsOpen ? 'active' : ''}`}
          title="Toggle Physics & Synth Control Drawer"
        >
          <Sliders className="w-4 h-4" />
          <span className="hidden sm:inline">Controls</span>
        </button>
      </div>
    </header>
  );
};
