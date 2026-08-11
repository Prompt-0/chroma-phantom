import React from 'react';
import type { TelemetryData } from '../types/physics';
import { Cpu, Orbit, Flame, Dna } from 'lucide-react';

interface TelemetryOverlayProps {
  telemetry: TelemetryData;
  modeName: string;
}

export const TelemetryOverlay: React.FC<TelemetryOverlayProps> = ({ telemetry, modeName }) => {
  return (
    <div className="absolute bottom-6 left-6 z-20 flex flex-col sm:flex-row items-start sm:items-center gap-3">
      {/* FPS & Status Panel */}
      <div className="glass-panel px-4 py-2.5 rounded-xl flex items-center gap-4 text-xs font-mono border border-slate-800">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${telemetry.fps >= 55 ? 'bg-emerald-400 shadow-lg shadow-emerald-500/50' : 'bg-amber-400'}`} />
          <span className="text-slate-400">FPS:</span>
          <span className="text-emerald-400 font-bold text-sm">{telemetry.fps}</span>
        </div>

        <div className="h-4 w-px bg-slate-800" />

        <div className="flex items-center gap-1.5 text-slate-300">
          <Orbit className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-slate-400">Particles:</span>
          <span className="text-sky-300 font-bold">{telemetry.activeParticles.toLocaleString()}</span>
        </div>

        <div className="h-4 w-px bg-slate-800" />

        <div className="flex items-center gap-1.5 text-slate-300">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-slate-400">Kinetic E:</span>
          <span className="text-amber-300 font-bold">{telemetry.totalKineticEnergy.toLocaleString()}</span>
        </div>

        {telemetry.organismCount > 0 && (
          <>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center gap-1.5 text-slate-300">
              <Dna className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">Life:</span>
              <span className="text-emerald-300 font-bold">{telemetry.organismCount}</span>
            </div>
          </>
        )}
      </div>

      {/* Current Mode Badge */}
      <div className="glass-panel px-3 py-2 rounded-xl text-xs font-mono text-sky-300 flex items-center gap-2 border border-slate-800">
        <Cpu className="w-3.5 h-3.5 text-sky-400" />
        <span>MODE: {modeName.replace('_', ' ')}</span>
      </div>
    </div>
  );
};
