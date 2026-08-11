import React from 'react';
import { X, Music } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { physicsEngine } from '../engine/physicsEngine';
import type { PhysicsSettings } from '../types/physics';

interface SynthPadModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: PhysicsSettings;
}

const KEYS = [
  { key: 'A', note: 'C4', freqIndex: 0, label: 'C' },
  { key: 'S', note: 'D4', freqIndex: 0.15, label: 'D' },
  { key: 'D', note: 'E4', freqIndex: 0.3, label: 'E' },
  { key: 'F', note: 'G4', freqIndex: 0.45, label: 'G' },
  { key: 'G', note: 'A4', freqIndex: 0.6, label: 'A' },
  { key: 'H', note: 'C5', freqIndex: 0.75, label: 'C' },
  { key: 'J', note: 'D5', freqIndex: 0.9, label: 'D' },
  { key: 'K', note: 'E5', freqIndex: 1.0, label: 'E' },
];

export const SynthPadModal: React.FC<SynthPadModalProps> = ({ isOpen, onClose, settings }) => {
  if (!isOpen) return null;

  const playNote = (index: number) => {
    audioEngine.ensureAudioContext();
    audioEngine.triggerImpactNote(index, (index - 0.5) * 2, settings.enableSoundTrigger ? 'PENTATONIC' : 'CYBER_DORIAN', settings.enableSoundTrigger ? 'sine' : 'sawtooth');
    physicsEngine.triggerSupernova(settings);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="glass-panel w-full max-w-xl p-6 rounded-2xl border border-sky-500/30 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sky-400">
            <Music className="w-5 h-5" />
            <h2 className="font-heading font-bold text-lg text-slate-100">Harmonic Quantum Synth Matrix</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-6 font-mono">
          Tap pad keys or press keyboard keys <span className="text-sky-300 font-bold">[A S D F G H J K]</span> to play harmonic chords and trigger kinetic shockwaves!
        </p>

        {/* 8-Key Synth Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {KEYS.map((k) => (
            <button
              key={k.key}
              onClick={() => playNote(k.freqIndex)}
              className="group relative h-28 rounded-xl bg-gradient-to-b from-slate-800/80 to-slate-900/90 border border-slate-700/80 hover:border-sky-400/80 hover:from-sky-950/60 hover:to-slate-900 shadow-lg flex flex-col items-center justify-between p-3 transition-all active:scale-95"
            >
              <span className="text-xs font-mono font-bold text-slate-400 group-hover:text-sky-300">
                [{k.key}]
              </span>
              <div className="w-3 h-3 rounded-full bg-slate-700 group-hover:bg-sky-400 group-hover:shadow-md group-hover:shadow-sky-400/80 transition-all" />
              <span className="text-sm font-heading font-bold text-slate-200 group-hover:text-white">
                {k.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
