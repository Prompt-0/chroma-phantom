import React, { useEffect, useRef, useState, useCallback } from 'react';
import { physicsEngine } from '../engine/physicsEngine';
import { audioEngine } from '../engine/audioEngine';
import type { PhysicsSettings, TelemetryData } from '../types/physics';
import { TelemetryOverlay } from './TelemetryOverlay';
import { AudioOscilloscope } from './AudioOscilloscope';

interface PhysicsCanvasProps {
  settings: PhysicsSettings;
}

export const PhysicsCanvas: React.FC<PhysicsCanvasProps> = ({ settings }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [telemetry, setTelemetry] = useState<TelemetryData>({
    fps: 60,
    activeParticles: settings.particleCount,
    organismCount: 0,
    totalKineticEnergy: 0,
    centerMassDensity: 0,
    audioPeak: 0,
  });

  const handleTelemetry = useCallback((t: TelemetryData) => {
    setTelemetry(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initialize Engine
    physicsEngine.init(canvas, settingsRef.current);

    let animationId: number;

    const renderLoop = () => {
      physicsEngine.updateAndRender(settingsRef.current, handleTelemetry);
      animationId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    const handleResize = () => {
      physicsEngine.resizeCanvas();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [handleTelemetry]);

  // Handle Mouse / Touch Pointer Interaction
  const updatePointerPosition = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    physicsEngine.pointerX = clientX - rect.left;
    physicsEngine.pointerY = clientY - rect.top;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    audioEngine.ensureAudioContext();
    physicsEngine.isPointerDown = true;
    physicsEngine.isPointerInBounds = true;
    updatePointerPosition(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    updatePointerPosition(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    physicsEngine.isPointerDown = false;
  };

  const handleMouseEnter = () => {
    physicsEngine.isPointerInBounds = true;
  };

  const handleMouseLeave = () => {
    physicsEngine.isPointerInBounds = false;
    physicsEngine.isPointerDown = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    audioEngine.ensureAudioContext();
    if (e.touches.length > 0) {
      physicsEngine.isPointerDown = true;
      physicsEngine.isPointerInBounds = true;
      updatePointerPosition(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      updatePointerPosition(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchEnd = () => {
    physicsEngine.isPointerDown = false;
    physicsEngine.isPointerInBounds = false;
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full cursor-crosshair block"
      />

      {/* Spectrum Analyzer HUD Widget */}
      <div className="absolute top-20 right-6 z-20 hidden md:block">
        <AudioOscilloscope />
      </div>

      {/* Telemetry Telemetry Overlay */}
      <TelemetryOverlay telemetry={telemetry} modeName={settings.mode} />
    </div>
  );
};
