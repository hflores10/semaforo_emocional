// Gestor de audio para el semáforo emocional
class AudioManager {
    constructor() {
        this.AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = null;
        this.isInitialized = false;
    }

    ensureCtx() { 
        if (!this.ctx) {
            this.ctx = new this.AudioCtx();
        }
    }

    // Inicializar audio en primera interacción
    initOnFirstInteraction() {
        const init = () => {
            this.ensureCtx();
            document.removeEventListener('click', init);
            document.removeEventListener('keydown', init);
            this.isInitialized = true;
        };
        document.addEventListener('click', init);
        document.addEventListener('keydown', init);
    }

    // Reproducir sonido de enojo
    playAngry() {
        this.ensureCtx();
        const now = this.ctx.currentTime;
        
        const o1 = this.ctx.createOscillator(); 
        o1.type = 'sawtooth'; 
        o1.frequency.setValueAtTime(220, now);
        
        const o2 = this.ctx.createOscillator(); 
        o2.type = 'sawtooth'; 
        o2.frequency.setValueAtTime(330, now);
        
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.8, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        // Distorsión suave
        const sh = this.ctx.createWaveShaper();
        sh.curve = this.makeDistortionCurve(120);

        const filter = this.ctx.createBiquadFilter(); 
        filter.type = 'lowpass'; 
        filter.frequency.setValueAtTime(2000, now);

        o1.connect(sh); 
        o2.connect(sh); 
        sh.connect(filter); 
        filter.connect(g); 
        g.connect(this.ctx.destination);
        
        o1.start(now); 
        o2.start(now);
        o1.stop(now + 0.35); 
        o2.stop(now + 0.35);
    }

    // Reproducir sonido pensativo
    playThoughtful() {
        this.ensureCtx();
        const now = this.ctx.currentTime;
        
        const o = this.ctx.createOscillator(); 
        o.type = 'triangle'; 
        o.frequency.setValueAtTime(440, now);
        
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.35, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        // Segunda armónica
        const o2 = this.ctx.createOscillator(); 
        o2.type = 'sine'; 
        o2.frequency.setValueAtTime(660, now);
        
        const g2 = this.ctx.createGain(); 
        g2.gain.setValueAtTime(0.0001, now);
        g2.gain.linearRampToValueAtTime(0.18, now + 0.06);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

        const lowpass = this.ctx.createBiquadFilter(); 
        lowpass.type = 'lowpass'; 
        lowpass.frequency.setValueAtTime(2400, now);

        o.connect(g); 
        g.connect(lowpass);
        o2.connect(g2); 
        g2.connect(lowpass);
        lowpass.connect(this.ctx.destination);

        o.start(now); 
        o2.start(now);
        o.frequency.exponentialRampToValueAtTime(330, now + 0.9);
        o.stop(now + 1.1); 
        o2.stop(now + 1.1);
    }

    // Reproducir sonido feliz
    playHappy() {
        this.ensureCtx();
        const now = this.ctx.currentTime;
        
        const notes = [660, 880, 990];
        notes.forEach((freq, i) => {
            const o = this.ctx.createOscillator(); 
            o.type = 'sine'; 
            o.frequency.setValueAtTime(freq, now + i * 0.08);
            
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, now + i * 0.08);
            g.gain.exponentialRampToValueAtTime(0.45, now + i * 0.08 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.38);
            
            o.connect(g); 
            g.connect(this.ctx.destination);
            o.start(now + i * 0.08); 
            o.stop(now + i * 0.08 + 0.45);
        });
    }

    // Crear curva de distorsión
    makeDistortionCurve(k) {
        const n = 44100;
        const curve = new Float32Array(n);
        const deg = Math.PI / 180;
        
        for (let i = 0; i < n; i++) {
            const x = i * 2 / n - 1;
            curve[i] = (3 + k) * x * 20 * deg / (Math.PI + k * Math.abs(x));
        }
        return curve;
    }

    // Reproducir sonido según emoción
    playForEmotion(key) {
        if (!window.AudioContext && !window.webkitAudioContext) return false;
        
        try {
            if (key === 'red') this.playAngry();
            if (key === 'yellow') this.playThoughtful();
            if (key === 'green') this.playHappy();
            return true;
        } catch (e) {
            console.warn('Error de audio', e);
            return false;
        }
    }

    // Sonido de fallback simple
    playFallbackSound(frequency = 440, duration = 0.2) {
        this.ensureCtx();
        const now = this.ctx.currentTime;
        
        const o = this.ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(frequency, now);
        
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.3, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        o.connect(g);
        g.connect(this.ctx.destination);
        
        o.start(now);
        o.stop(now + duration);
    }
}

// Instancia global del gestor de audio
const audioManager = new AudioManager();