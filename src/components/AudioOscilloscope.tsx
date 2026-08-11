import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../engine/audioEngine';
import { Activity } from 'lucide-react';

export const AudioOscilloscope: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animationId: number;

    const renderSpectrum = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const data = audioEngine.getSpectrumData();
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (data.length === 0) {
        // Draw idle baseline line
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        animationId = requestAnimationFrame(renderSpectrum);
        return;
      }

      const barWidth = (width / data.length) * 1.5;
      let x = 0;

      for (let i = 0; i < data.length; i++) {
        const barHeight = (data[i] / 255) * height;
        const hue = 180 + (i / data.length) * 120;

        ctx.fillStyle = `hsla(${hue}, 90%, 60%, 0.75)`;
        ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);

        x += barWidth;
      }

      animationId = requestAnimationFrame(renderSpectrum);
    };

    renderSpectrum();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="glass-panel p-3 rounded-xl flex flex-col gap-2 w-48 border border-slate-800">
      <div className="flex items-center justify-between text-xs text-sky-400 font-mono">
        <span className="flex items-center gap-1.5 font-semibold">
          <Activity className="w-3.5 h-3.5 text-sky-400" />
          SPECTRUM SCOPE
        </span>
        <span className="text-[10px] text-slate-500">FFT 128</span>
      </div>
      <canvas
        ref={canvasRef}
        width={180}
        height={45}
        className="w-full h-[45px] rounded bg-slate-950/60 border border-slate-900"
      />
    </div>
  );
};
