import type { AudioSettings } from '../types/physics';

// Scale Frequency Maps (Hz)
const SCALES = {
  PENTATONIC: [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], // C3 to E5
  MINOR_BLUES: [110.00, 130.81, 146.83, 155.56, 164.81, 196.00, 220.00, 261.63, 293.66, 311.13, 329.63, 392.00, 440.00], // A2 Minor Blues
  CYBER_DORIAN: [146.83, 164.81, 174.61, 196.00, 220.00, 246.94, 261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88], // D Dorian
  MICROTONAL: [130.81, 138.59, 146.83, 155.56, 164.81, 174.61, 185.00, 196.00, 207.65, 220.00, 233.08, 246.94, 261.63], // Chromatic
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedbackGain: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private mediaStreamDestination: MediaStreamAudioDestinationNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];

  private isInitialized = false;
  private lastTriggerTime = 0;

  public init() {
    if (this.isInitialized) return;

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();

    // Master Compressor (Prevents clipping/distortion)
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-24, this.ctx.currentTime);
    compressor.knee.setValueAtTime(30, this.ctx.currentTime);
    compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
    compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
    compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

    // Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);

    // Analyser Node for HUD visualizer
    this.analyserNode = this.ctx.createAnalyser();
    this.analyserNode.fftSize = 128;

    // Filter Node
    this.filterNode = this.ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.setValueAtTime(1500, this.ctx.currentTime);
    this.filterNode.Q.setValueAtTime(3, this.ctx.currentTime);

    // Delay Node (Echo effect)
    this.delayNode = this.ctx.createDelay();
    this.delayNode.delayTime.setValueAtTime(0.25, this.ctx.currentTime);
    this.delayFeedbackGain = this.ctx.createGain();
    this.delayFeedbackGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

    this.delayNode.connect(this.delayFeedbackGain);
    this.delayFeedbackGain.connect(this.delayNode);
    this.delayNode.connect(this.filterNode);

    // Sub-bass Drone Oscillator (Deep ambient drone)
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.15, this.ctx.currentTime);

    this.droneOsc = this.ctx.createOscillator();
    this.droneOsc.type = 'sine';
    this.droneOsc.frequency.setValueAtTime(55, this.ctx.currentTime); // 55Hz (A1)
    this.droneOsc.connect(this.droneGain);
    this.droneGain.connect(this.filterNode);
    this.droneOsc.start();

    // Signal routing graph
    this.filterNode.connect(compressor);
    compressor.connect(this.masterGain);
    this.masterGain.connect(this.analyserNode);
    this.analyserNode.connect(this.ctx.destination);

    // Media Stream Destination for recording
    this.mediaStreamDestination = this.ctx.createMediaStreamDestination();
    this.masterGain.connect(this.mediaStreamDestination);

    this.isInitialized = true;
  }

  public ensureAudioContext() {
    if (!this.isInitialized) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public updateSettings(settings: AudioSettings) {
    if (!this.ctx || !this.isInitialized) return;

    const now = this.ctx.currentTime;

    // Master volume
    if (this.masterGain) {
      const vol = settings.isMuted ? 0 : settings.masterVolume;
      this.masterGain.gain.setTargetAtTime(vol, now, 0.05);
    }

    // Drone volume
    if (this.droneGain) {
      const droneVol = settings.isMuted ? 0 : settings.droneVolume;
      this.droneGain.gain.setTargetAtTime(droneVol, now, 0.05);
    }

    // Filter Cutoff & Resonance
    if (this.filterNode) {
      this.filterNode.frequency.setTargetAtTime(settings.cutoffFreq, now, 0.05);
      this.filterNode.Q.setTargetAtTime(settings.resonance, now, 0.05);
    }

    // Delay Feedback
    if (this.delayFeedbackGain) {
      this.delayFeedbackGain.gain.setTargetAtTime(settings.delayFeedback, now, 0.05);
    }
  }

  /**
   * Modulates background drone based on particle speed or center mass density
   */
  public modulateDrone(kineticEnergy: number) {
    if (!this.ctx || !this.droneOsc || !this.isInitialized) return;
    const targetFreq = 40 + Math.min(180, kineticEnergy * 0.05);
    this.droneOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.1);
  }

  /**
   * Plays a polyphonic spatial synth tone when collision or velocity spikes occur
   */
  public triggerImpactNote(
    intensity: number,
    normalizedX: number, // -1 to +1 (left to right)
    scaleType: keyof typeof SCALES = 'PENTATONIC',
    waveform: OscillatorType = 'sine'
  ) {
    if (!this.ctx || !this.isInitialized) return;

    // Throttle triggers to prevent overload
    const nowMs = performance.now();
    if (nowMs - this.lastTriggerTime < 30) return;
    this.lastTriggerTime = nowMs;

    const scale = SCALES[scaleType] || SCALES.PENTATONIC;
    const noteIndex = Math.floor(Math.min(1, Math.max(0, intensity)) * (scale.length - 1));
    const freq = scale[noteIndex];

    const ctxNow = this.ctx.currentTime;

    // Create Tone Generator
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

    osc.type = waveform;
    osc.frequency.setValueAtTime(freq, ctxNow);

    // Envelope (Fast attack, exponentially decaying release)
    const attack = 0.005;
    const decay = 0.15 + Math.min(0.5, intensity * 0.3);
    const peakVol = Math.min(0.25, 0.05 + intensity * 0.15);

    noteGain.gain.setValueAtTime(0.0001, ctxNow);
    noteGain.gain.exponentialRampToValueAtTime(peakVol, ctxNow + attack);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, ctxNow + attack + decay);

    // Stereo Panning (-1 = Left, +1 = Right)
    if (panner) {
      panner.pan.setValueAtTime(Math.min(1, Math.max(-1, normalizedX)), ctxNow);
      osc.connect(noteGain);
      noteGain.connect(panner);
      panner.connect(this.filterNode!);
      if (this.delayNode) {
        panner.connect(this.delayNode);
      }
    } else {
      osc.connect(noteGain);
      noteGain.connect(this.filterNode!);
      if (this.delayNode) {
        noteGain.connect(this.delayNode);
      }
    }

    osc.start(ctxNow);
    osc.stop(ctxNow + attack + decay + 0.05);
  }

  /**
   * Returns frequency data array for visualizer
   */
  public getSpectrumData(): Uint8Array {
    if (!this.analyserNode) return new Uint8Array(0);
    const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(dataArray);
    return dataArray;
  }

  /**
   * Start recording audio
   */
  public startRecording(): boolean {
    if (!this.mediaStreamDestination || !this.ctx) return false;
    try {
      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(this.mediaStreamDestination.stream);
      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.recordedChunks.push(e.data);
      };
      this.mediaRecorder.start();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Stop recording audio and return audio URL
   */
  public async stopRecording(): Promise<string | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve(null);
        return;
      }
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        resolve(url);
      };
      this.mediaRecorder.stop();
    });
  }
}

export const audioEngine = new AudioEngine();
