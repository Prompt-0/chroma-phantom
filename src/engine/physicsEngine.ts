import type { Particle, PhysicsSettings, TelemetryData, ColorPalette } from '../types/physics';
import { audioEngine } from './audioEngine';

// Color Palette maps (HSL functions)
const PALETTES: Record<ColorPalette, (p: Particle) => string> = {
  NEON_CYBER: (p) => {
    const hue = (p.hue + (p.charge > 0 ? 180 : 300)) % 360;
    return `hsl(${hue}, 95%, ${50 + p.mass * 5}%)`;
  },
  COSMIC_NEBULA: (p) => {
    const hue = 260 + (p.vx * p.vy * 50) % 60;
    return `hsl(${hue}, 85%, ${45 + p.life * 25}%)`;
  },
  SOLAR_GOLD: (p) => {
    const hue = 15 + Math.abs(p.vx * 15) % 45;
    return `hsl(${hue}, 100%, ${50 + p.mass * 10}%)`;
  },
  BIO_LUMINESCENT: (p) => {
    const hue = 150 + (p.x * 0.1) % 60;
    return `hsl(${hue}, 90%, ${40 + p.life * 30}%)`;
  },
  SYNTHWAVE: (p) => {
    const hue = p.id % 2 === 0 ? 320 : 190;
    return `hsl(${hue}, 100%, 60%)`;
  },
  QUANTUM_MONO: (p) => {
    const lum = 50 + (p.mass * 15);
    return `hsl(210, 20%, ${lum}%)`;
  },
};

export class PhysicsEngine {
  private particles: Particle[] = [];
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;

  // Mouse / Pointer state
  public pointerX = 0;
  public pointerY = 0;
  public isPointerDown = false;
  public isPointerInBounds = false;

  // Lorenz chaos state variables
  private lorenzX = 0.1;
  private lorenzY = 0;
  private lorenzZ = 0;

  // Telemetry state
  private lastTime = performance.now();
  private frameCount = 0;
  public currentFps = 60;
  public totalKineticEnergy = 0;
  public centerMassDensity = 0;
  public organismCount = 0;

  public init(canvas: HTMLCanvasElement, settings: PhysicsSettings) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    this.resizeCanvas();
    this.resetParticles(settings);
  }

  public resizeCanvas() {
    if (!this.canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    if (this.ctx) {
      this.ctx.scale(dpr, dpr);
    }
  }

  public resetParticles(settings: PhysicsSettings) {
    if (!this.canvas) return;
    const width = this.canvas.getBoundingClientRect().width;
    const height = this.canvas.getBoundingClientRect().height;

    this.particles = [];
    const count = settings.particleCount;

    for (let i = 0; i < count; i++) {
      const isOrganism = settings.mode === 'EMERGENT_LIFE' && i < Math.floor(count * 0.15);
      
      let x = Math.random() * width;
      let y = Math.random() * height;
      let vx = (Math.random() - 0.5) * 2;
      let vy = (Math.random() - 0.5) * 2;

      if (settings.mode === 'GRAVITY_COLLAPSE' || settings.mode === 'BLACK_HOLE_HORIZON') {
        // Disk formation
        const angle = Math.random() * Math.PI * 2;
        const dist = 50 + Math.random() * (Math.min(width, height) * 0.4);
        x = width / 2 + Math.cos(angle) * dist;
        y = height / 2 + Math.sin(angle) * dist;
        
        // Orbital tangential velocity
        const speed = Math.sqrt((settings.gravityConstant * 500) / dist);
        vx = -Math.sin(angle) * speed;
        vy = Math.cos(angle) * speed;
      }

      const speciesList: ('eater' | 'hunter' | 'weaver')[] = ['eater', 'hunter', 'weaver'];

      this.particles.push({
        id: i,
        x,
        y,
        vx,
        vy,
        mass: isOrganism ? 2 + Math.random() * 2 : 1 + Math.random() * 3,
        charge: Math.random() > 0.5 ? 1 : -1,
        hue: Math.random() * 360,
        size: isOrganism ? 4 + Math.random() * 3 : 1.5 + Math.random() * 2,
        life: 1,
        maxLife: 1,
        type: isOrganism ? 'organism' : 'standard',
        energy: isOrganism ? 100 : undefined,
        dnaSpeed: isOrganism ? 2 + Math.random() * 2 : undefined,
        dnaVision: isOrganism ? 60 + Math.random() * 40 : undefined,
        species: isOrganism ? speciesList[i % 3] : undefined,
      });
    }
  }

  public updateAndRender(settings: PhysicsSettings, onTelemetry?: (t: TelemetryData) => void) {
    if (!this.canvas || !this.ctx) return;

    const width = this.canvas.getBoundingClientRect().width;
    const height = this.canvas.getBoundingClientRect().height;
    const centerX = width / 2;
    const centerY = height / 2;

    // Calculate FPS
    const now = performance.now();
    this.frameCount++;
    if (now - this.lastTime >= 500) {
      this.currentFps = Math.round((this.frameCount * 1000) / (now - this.lastTime));
      this.frameCount = 0;
      this.lastTime = now;
    }

    // Canvas Background & Trail Damping
    this.ctx.fillStyle = `rgba(5, 7, 13, ${settings.trailAlpha})`;
    this.ctx.fillRect(0, 0, width, height);

    // Lorenz Attractor calculation step if in Lorenz mode
    if (settings.mode === 'LORENZ_ATTRACTOR') {
      const dt = 0.008;
      const sigma = 10;
      const rho = 28;
      const beta = 8 / 3;
      const dx = sigma * (this.lorenzY - this.lorenzX) * dt;
      const dy = (this.lorenzX * (rho - this.lorenzZ) - this.lorenzY) * dt;
      const dz = (this.lorenzX * this.lorenzY - beta * this.lorenzZ) * dt;
      this.lorenzX += dx;
      this.lorenzY += dy;
      this.lorenzZ += dz;
    }

    let keTotal = 0;
    let centerMassCount = 0;
    let organismAlive = 0;

    const paletteFn = PALETTES[settings.colorPalette] || PALETTES.NEON_CYBER;
    const dt = settings.timeScale;

    // Draw Pointer Force Field aura if active
    if (this.isPointerInBounds) {
      this.drawPointerAura(this.ctx, settings);
    }

    // Main Particle Loop
    const len = this.particles.length;
    for (let i = 0; i < len; i++) {
      const p = this.particles[i];

      // 1. Mode Specific Physical Forces
      switch (settings.mode) {
        case 'GRAVITY_COLLAPSE': {
          const dx = centerX - p.x;
          const dy = centerY - p.y;
          const distSq = dx * dx + dy * dy + 400; // Softening parameter
          const dist = Math.sqrt(distSq);
          const force = (settings.gravityConstant * 1500) / distSq;
          p.vx += (dx / dist) * force * dt;
          p.vy += (dy / dist) * force * dt;
          if (dist < 100) centerMassCount++;
          break;
        }
        case 'QUANTUM_VORTEX': {
          const dx = centerX - p.x;
          const dy = centerY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy) + 10;
          // Tangential swirl force + charge spin
          const swirlX = -dy / dist;
          const swirlY = dx / dist;
          const speed = (settings.quantumTurbulence * 8) + (p.charge * 2);
          p.vx += (swirlX * speed + (dx / dist) * 0.2) * dt;
          p.vy += (swirlY * speed + (dy / dist) * 0.2) * dt;
          break;
        }
        case 'SUPERNOVA_PLASMAPHASE': {
          const dx = p.x - centerX;
          const dy = p.y - centerY;
          const dist = Math.sqrt(dx * dx + dy * dy) + 1;
          const blastForce = (settings.gravityConstant * 800) / (dist + 50);
          p.vx += (dx / dist) * blastForce * dt + (Math.random() - 0.5) * settings.quantumTurbulence;
          p.vy += (dy / dist) * blastForce * dt + (Math.random() - 0.5) * settings.quantumTurbulence;
          break;
        }
        case 'EMERGENT_LIFE': {
          if (p.type === 'organism') {
            organismAlive++;
            this.updateOrganismBoids(p, this.particles, dt);
          } else {
            // Drift food spores
            p.vx += (Math.random() - 0.5) * 0.2;
            p.vy += (Math.random() - 0.5) * 0.2;
          }
          break;
        }
        case 'LORENZ_ATTRACTOR': {
          const targetX = centerX + this.lorenzX * 12 + (p.id % 20 - 10) * 8;
          const targetY = centerY + this.lorenzY * 12 + (p.id % 15 - 7) * 8;
          p.vx += (targetX - p.x) * 0.015 * dt;
          p.vy += (targetY - p.y) * 0.015 * dt;
          break;
        }
        case 'BLACK_HOLE_HORIZON': {
          const dx = centerX - p.x;
          const dy = centerY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy) + 1;
          const eventHorizonRadius = 40;
          if (dist < eventHorizonRadius) {
            // Respawn at outer rim (event horizon emission)
            const angle = Math.random() * Math.PI * 2;
            const r = Math.max(width, height) * 0.45;
            p.x = centerX + Math.cos(angle) * r;
            p.y = centerY + Math.sin(angle) * r;
            p.vx = -Math.sin(angle) * 3;
            p.vy = Math.cos(angle) * 3;

            // Trigger audio impact
            if (settings.enableSoundTrigger) {
              audioEngine.triggerImpactNote(0.8, (p.x / width) * 2 - 1, settings.enableSoundTrigger ? 'PENTATONIC' : 'MINOR_BLUES');
            }
          } else {
            const pull = (settings.gravityConstant * 2500) / (dist * dist);
            p.vx += (dx / dist) * pull * dt;
            p.vy += (dy / dist) * pull * dt;
            // Relativistic precession
            p.vx += (-dy / dist) * pull * 0.4 * dt;
            p.vy += (dx / dist) * pull * 0.4 * dt;
          }
          break;
        }
      }

      // 2. Interactive Mouse Pointer Forces
      if (this.isPointerInBounds && this.isPointerDown) {
        const pdx = this.pointerX - p.x;
        const pdy = this.pointerY - p.y;
        const pDistSq = pdx * pdx + pdy * pdy + 1;
        const pDist = Math.sqrt(pDistSq);
        const radius = settings.pointerRadius;

        if (pDist < radius) {
          const factor = (1 - pDist / radius) * settings.pointerStrength;
          switch (settings.pointerForce) {
            case 'ATTRACT':
              p.vx += (pdx / pDist) * factor * 2 * dt;
              p.vy += (pdy / pDist) * factor * 2 * dt;
              break;
            case 'REPEL':
              p.vx -= (pdx / pDist) * factor * 4 * dt;
              p.vy -= (pdy / pDist) * factor * 4 * dt;
              break;
            case 'VORTEX':
              p.vx += (-pdy / pDist) * factor * 3 * dt;
              p.vy += (pdx / pDist) * factor * 3 * dt;
              break;
            case 'TIME_DILATION':
              p.vx *= 0.85;
              p.vy *= 0.85;
              break;
            case 'PLASMA_TETHER':
              p.vx += (pdx / pDist) * factor * 0.8 * dt;
              p.vy += (pdy / pDist) * factor * 0.8 * dt;
              if (i % 20 === 0 && settings.enableSoundTrigger) {
                audioEngine.triggerImpactNote(factor, (this.pointerX / width) * 2 - 1);
              }
              break;
          }
        }
      }

      // 3. Velocity Damping / Friction
      p.vx *= settings.damping;
      p.vy *= settings.damping;

      // Position update
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Screen boundary wrap / bounce
      if (p.x < 0) { p.x = width; }
      else if (p.x > width) { p.x = 0; }
      if (p.y < 0) { p.y = height; }
      else if (p.y > height) { p.y = 0; }

      // Kinetic Energy calculation
      const speedSq = p.vx * p.vx + p.vy * p.vy;
      keTotal += speedSq * p.mass;

      // Render Particle
      const color = paletteFn(p);
      this.ctx.fillStyle = color;

      if (settings.glowIntensity > 0 && p.mass > 2) {
        this.ctx.shadowBlur = settings.glowIntensity * p.size;
        this.ctx.shadowColor = color;
      } else {
        this.ctx.shadowBlur = 0;
      }

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Reset shadow blur
    this.ctx.shadowBlur = 0;

    // Draw Plasma Tether electric arcs if active
    if (this.isPointerInBounds && this.isPointerDown && settings.pointerForce === 'PLASMA_TETHER') {
      this.drawPlasmaLightning(this.ctx, settings);
    }

    // Update Telemetry & Audio Modulation
    this.totalKineticEnergy = Math.round(keTotal);
    this.centerMassDensity = centerMassCount;
    this.organismCount = organismAlive;

    if (settings.enableSoundTrigger) {
      audioEngine.modulateDrone(this.totalKineticEnergy);
    }

    if (onTelemetry && this.frameCount % 5 === 0) {
      onTelemetry({
        fps: this.currentFps,
        activeParticles: this.particles.length,
        organismCount: this.organismCount,
        totalKineticEnergy: this.totalKineticEnergy,
        centerMassDensity: this.centerMassDensity,
        audioPeak: 0.5,
      });
    }
  }

  /**
   * Boids / Emergent Artificial Life logic
   */
  private updateOrganismBoids(p: Particle, all: Particle[], dt: number) {
    let avgVx = 0;
    let avgVy = 0;
    let centerX = 0;
    let centerY = 0;
    let neighbors = 0;
    const vision = p.dnaVision || 80;

    for (let i = 0; i < all.length; i += 4) {
      const other = all[i];
      if (other.id === p.id) continue;
      const dx = other.x - p.x;
      const dy = other.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < vision) {
        // Cohesion & Alignment
        centerX += other.x;
        centerY += other.y;
        avgVx += other.vx;
        avgVy += other.vy;
        neighbors++;

        // Separation if too close
        if (dist < 20) {
          p.vx -= (dx / dist) * 0.5;
          p.vy -= (dy / dist) * 0.5;
        }

        // Predator / Prey dynamics
        if (p.species === 'hunter' && other.species === 'eater') {
          p.vx += (dx / dist) * 0.8;
          p.vy += (dy / dist) * 0.8;
        } else if (p.species === 'eater' && other.species === 'hunter') {
          p.vx -= (dx / dist) * 1.2;
          p.vy -= (dy / dist) * 1.2;
        }
      }
    }

    if (neighbors > 0) {
      centerX /= neighbors;
      centerY /= neighbors;
      avgVx /= neighbors;
      avgVy /= neighbors;

      // Steer towards center of flock
      p.vx += (centerX - p.x) * 0.005 * dt;
      p.vy += (centerY - p.y) * 0.005 * dt;

      // Align velocity
      p.vx += (avgVx - p.vx) * 0.03 * dt;
      p.vy += (avgVy - p.vy) * 0.03 * dt;
    }
  }

  /**
   * Draw glowing force field indicator around pointer
   */
  private drawPointerAura(ctx: CanvasRenderingContext2D, settings: PhysicsSettings) {
    const radius = settings.pointerRadius;
    const colorMap: Record<string, string> = {
      ATTRACT: 'rgba(56, 189, 248, ',
      REPEL: 'rgba(244, 63, 94, ',
      VORTEX: 'rgba(16, 185, 129, ',
      PLASMA_TETHER: 'rgba(245, 158, 11, ',
      TIME_DILATION: 'rgba(139, 92, 246, ',
    };
    const baseColor = colorMap[settings.pointerForce] || 'rgba(56, 189, 248, ';

    const grad = ctx.createRadialGradient(
      this.pointerX, this.pointerY, 5,
      this.pointerX, this.pointerY, radius
    );
    grad.addColorStop(0, `${baseColor}0.3)`);
    grad.addColorStop(0.7, `${baseColor}0.08)`);
    grad.addColorStop(1, `${baseColor}0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.pointerX, this.pointerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Pulse outer ring
    ctx.strokeStyle = `${baseColor}0.4)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.pointerX, this.pointerY, radius * (0.8 + Math.sin(performance.now() * 0.005) * 0.1), 0, Math.PI * 2);
    ctx.stroke();
  }

  /**
   * Draw electric lightning tendrils from pointer to nearby particles
   */
  private drawPlasmaLightning(ctx: CanvasRenderingContext2D, settings: PhysicsSettings) {
    const radius = settings.pointerRadius;
    let count = 0;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
    ctx.lineWidth = 1.2;

    for (let i = 0; i < this.particles.length && count < 12; i++) {
      const p = this.particles[i];
      const dx = p.x - this.pointerX;
      const dy = p.y - this.pointerY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < radius) {
        count++;
        ctx.beginPath();
        ctx.moveTo(this.pointerX, this.pointerY);
        // Jagged bolt
        const midX = (this.pointerX + p.x) / 2 + (Math.random() - 0.5) * 20;
        const midY = (this.pointerY + p.y) / 2 + (Math.random() - 0.5) * 20;
        ctx.lineTo(midX, midY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
  }

  /**
   * Supernova explosion impulse
   */
  public triggerSupernova(settings: PhysicsSettings) {
    if (!this.canvas) return;
    const width = this.canvas.getBoundingClientRect().width;
    const height = this.canvas.getBoundingClientRect().height;
    const cx = width / 2;
    const cy = height / 2;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) + 1;
      const force = 15 + Math.random() * 25;
      p.vx = (dx / dist) * force;
      p.vy = (dy / dist) * force;
    }

    if (settings.enableSoundTrigger) {
      audioEngine.triggerImpactNote(1.0, 0, 'CYBER_DORIAN', 'sawtooth');
    }
  }

  public getParticleCount() {
    return this.particles.length;
  }
}

export const physicsEngine = new PhysicsEngine();
