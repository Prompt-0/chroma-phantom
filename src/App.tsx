import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { PhysicsCanvas } from './components/PhysicsCanvas';
import { ControlPanel } from './components/ControlPanel';
import { SynthPadModal } from './components/SynthPadModal';
import { audioEngine } from './engine/audioEngine';
import { physicsEngine } from './engine/physicsEngine';
import type { PhysicsSettings, AudioSettings, PresetScenario } from './types/physics';

export function App() {
  const [physicsSettings, setPhysicsSettings] = useState<PhysicsSettings>({
    mode: 'GRAVITY_COLLAPSE',
    particleCount: 14000,
    gravityConstant: 1.2,
    damping: 0.985,
    quantumTurbulence: 2.0,
    collisionElasticity: 0.8,
    trailAlpha: 0.12,
    colorPalette: 'NEON_CYBER',
    timeScale: 1.0,
    pointerForce: 'ATTRACT',
    pointerRadius: 180,
    pointerStrength: 2.5,
    glowIntensity: 6,
    enableSoundTrigger: true,
  });

  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    masterVolume: 0.4,
    droneVolume: 0.15,
    synthScale: 'PENTATONIC',
    waveform: 'sine',
    cutoffFreq: 1800,
    resonance: 3,
    delayFeedback: 0.35,
    isMuted: false,
  });

  const [currentPresetId, setCurrentPresetId] = useState<string>('BIG_BANG');
  const [isControlsOpen, setIsControlsOpen] = useState(false);
  const [isSynthPadOpen, setIsSynthPadOpen] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdatePhysics = (newValues: Partial<PhysicsSettings>) => {
    setPhysicsSettings((prev) => {
      const updated = { ...prev, ...newValues };
      if (newValues.particleCount && newValues.particleCount !== prev.particleCount) {
        physicsEngine.resetParticles(updated);
      }
      return updated;
    });
  };

  const handleUpdateAudio = (newValues: Partial<AudioSettings>) => {
    setAudioSettings((prev) => {
      const updated = { ...prev, ...newValues };
      audioEngine.updateSettings(updated);
      return updated;
    });
  };

  const handleSelectPreset = (preset: PresetScenario) => {
    setCurrentPresetId(preset.id);
    const updatedPhysics: PhysicsSettings = {
      ...physicsSettings,
      mode: preset.mode,
      particleCount: preset.particleCount,
      gravityConstant: preset.gravity,
      colorPalette: preset.palette,
      pointerForce: preset.pointerForce,
      quantumTurbulence: preset.turbulence,
    };
    setPhysicsSettings(updatedPhysics);
    physicsEngine.resetParticles(updatedPhysics);
    showToast(`Loaded Preset: ${preset.name}`);
  };

  const handleTriggerSupernova = () => {
    audioEngine.ensureAudioContext();
    physicsEngine.triggerSupernova(physicsSettings);
    confetti({
      particleCount: 50,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#38bdf8', '#10b981', '#f59e0b', '#8b5cf6'],
    });
    showToast('💥 Supernova Impulse Triggered!');
  };

  const handleToggleMute = () => {
    audioEngine.ensureAudioContext();
    handleUpdateAudio({ isMuted: !audioSettings.isMuted });
    showToast(audioSettings.isMuted ? '🔊 Audio Unmuted' : '🔇 Audio Muted');
  };

  const handleTakeSnapshot = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `chroma_phantom_${Date.now()}.png`;
    a.click();
    showToast('📷 PNG Snapshot Saved');
  };

  const handleToggleAudioRecord = async () => {
    audioEngine.ensureAudioContext();
    if (!isRecordingAudio) {
      const ok = audioEngine.startRecording();
      if (ok) {
        setIsRecordingAudio(true);
        showToast('🎙️ Audio Recording Started...');
      } else {
        showToast('⚠️ Could not start recording');
      }
    } else {
      const url = await audioEngine.stopRecording();
      setIsRecordingAudio(false);
      if (url) {
        const a = document.createElement('a');
        a.href = url;
        a.download = `chroma_soundtrack_${Date.now()}.webm`;
        a.click();
        showToast('🎵 Sound Clip Exported!');
      }
    }
  };

  // Keyboard Shortcuts Listener
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore if inside input/select
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

    if (e.code === 'Space') {
      e.preventDefault();
      handleTriggerSupernova();
    } else if (e.key.toLowerCase() === 'm') {
      handleToggleMute();
    } else if (e.key.toLowerCase() === 'c') {
      setIsControlsOpen((prev) => !prev);
    } else if (e.key.toLowerCase() === 'k') {
      setIsSynthPadOpen((prev) => !prev);
    }
  }, [audioSettings.isMuted, physicsSettings]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Top Header Navigation */}
      <Navbar
        currentPresetId={currentPresetId}
        onSelectPreset={handleSelectPreset}
        isMuted={audioSettings.isMuted}
        onToggleMute={handleToggleMute}
        onTriggerSupernova={handleTriggerSupernova}
        onTakeSnapshot={handleTakeSnapshot}
        isRecordingAudio={isRecordingAudio}
        onToggleAudioRecord={handleToggleAudioRecord}
        onToggleControls={() => setIsControlsOpen((prev) => !prev)}
        onOpenSynthPad={() => setIsSynthPadOpen(true)}
        isControlsOpen={isControlsOpen}
      />

      {/* Main Physics Viewport Canvas */}
      <PhysicsCanvas settings={physicsSettings} />

      {/* Control Drawer Panel */}
      <ControlPanel
        isOpen={isControlsOpen}
        onClose={() => setIsControlsOpen(false)}
        physicsSettings={physicsSettings}
        onUpdatePhysics={handleUpdatePhysics}
        audioSettings={audioSettings}
        onUpdateAudio={handleUpdateAudio}
        onResetParticles={() => {
          physicsEngine.resetParticles(physicsSettings);
          showToast('Particles Reset');
        }}
      />

      {/* Interactive Synth Keyboard Modal */}
      <SynthPadModal
        isOpen={isSynthPadOpen}
        onClose={() => setIsSynthPadOpen(false)}
        settings={physicsSettings}
      />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 glass-panel px-4 py-2 rounded-xl text-xs font-mono text-sky-300 border border-sky-500/30 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          {toastMessage}
        </div>
      )}
    </main>
  );
}

export default App;
