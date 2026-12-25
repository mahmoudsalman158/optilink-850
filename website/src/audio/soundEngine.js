import * as Tone from 'tone';

class PhotonicsSoundEngine {
  constructor() {
    this.enabled = false;
    this.initialized = false;
    this.ambientOn = false;
    this.ambientSynth = null;
    this.uiSynth = null;
    this.chimeSynth = null;
    this.ambientLoop = null;
  }

  async init(enableAudio = true) {
    this.enabled = enableAudio;
    if (!enableAudio) return;
    try {
      await Tone.start();
      if (!this.initialized) {
        this.uiSynth = new Tone.Synth({
          oscillator: { type: 'sine' },
          envelope: { attack: 0.005, decay: 0.08, sustain: 0.0, release: 0.08 }
        }).toDestination();
        this.uiSynth.volume.value = -18;

        this.chimeSynth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.02, decay: 0.25, sustain: 0.1, release: 0.5 }
        }).toDestination();
        this.chimeSynth.volume.value = -15;

        const filter = new Tone.Filter(420, 'lowpass').toDestination();
        this.ambientSynth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sine' },
          envelope: { attack: 2.2, decay: 1.0, sustain: 0.6, release: 3.0 }
        }).connect(filter);
        this.ambientSynth.volume.value = -29;

        this.initialized = true;
      }
      this.playClick();
    } catch {
      this.enabled = false;
    }
  }

  setEnabled(val) {
    this.enabled = val;
    if (!val) {
      this.stopAmbient();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } else if (!this.initialized) {
      this.init(true);
    } else {
      this.playClick();
    }
  }

  async sonifyBits(bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1], isPass = true) {
    if (!this.initialized) {
      await this.init(true);
    } else if (!this.enabled) {
      this.enabled = true;
    }
    this.playBitSonification(bits, isPass);
  }

  playBootLaser() {
    if (!this.enabled || !this.chimeSynth) return;
    const now = Tone.now();
    this.chimeSynth.triggerAttackRelease(['C4', 'G4'], '8n', now);
    this.chimeSynth.triggerAttackRelease(['D4', 'A4', 'E5'], '4n', now + 0.14);
    this.chimeSynth.triggerAttackRelease(['C5', 'G5'], '2n', now + 0.32);
  }

  startAmbient() {
    if (!this.enabled || !this.ambientSynth || this.ambientOn) return;
    this.ambientOn = true;
    const chords = [
      ['C2', 'G2', 'D3'],
      ['A1', 'E2', 'B2'],
      ['F1', 'C2', 'G2'],
      ['G1', 'D2', 'A2']
    ];
    let step = 0;
    const triggerPad = () => {
      if (!this.ambientOn || !this.enabled) return;
      try {
        this.ambientSynth.triggerAttackRelease(chords[step % chords.length], '3.5', Tone.now());
        step++;
      } catch {}
    };
    triggerPad();
    this.ambientLoop = window.setInterval(triggerPad, 5500);
  }

  stopAmbient() {
    this.ambientOn = false;
    if (this.ambientLoop) {
      clearInterval(this.ambientLoop);
      this.ambientLoop = null;
    }
    try {
      this.ambientSynth?.releaseAll();
    } catch {}
  }

  playHover() {
    if (!this.enabled || !this.uiSynth) return;
    try {
      this.uiSynth.triggerAttackRelease('E6', '64n', Tone.now());
    } catch {}
  }

  playClick() {
    if (!this.enabled || !this.uiSynth) return;
    try {
      this.uiSynth.triggerAttackRelease('A5', '32n', Tone.now());
    } catch {}
  }

  playStagePing(stageIdx) {
    if (!this.enabled || !this.chimeSynth) return;
    const notes = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'];
    try {
      this.chimeSynth.triggerAttackRelease(notes[stageIdx % notes.length], '16n', Tone.now());
    } catch {}
  }

  playBitSonification(bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1], isPass = true) {
    if (!this.enabled || !this.uiSynth || !this.chimeSynth) return;
    const now = Tone.now();
    bits.slice(0, 12).forEach((b, i) => {
      try {
        this.uiSynth.triggerAttackRelease(b ? 'A5' : 'D5', '64n', now + i * 0.055);
      } catch {}
    });
    const endT = now + Math.min(bits.length, 12) * 0.055 + 0.08;
    try {
      if (isPass) {
        this.chimeSynth.triggerAttackRelease(['C5', 'E5', 'G5'], '4n', endT);
      } else {
        this.chimeSynth.triggerAttackRelease(['D4', 'Eb4', 'Ab4'], '4n', endT);
      }
    } catch {}
  }

  playAlert() {
    if (!this.enabled || !this.chimeSynth) return;
    const now = Tone.now();
    try {
      this.chimeSynth.triggerAttackRelease(['F4', 'B4'], '16n', now);
      this.chimeSynth.triggerAttackRelease(['E4', 'Bb4'], '8n', now + 0.14);
    } catch {}
  }

  speak(text, lang = 'en') {
    if (!this.enabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      u.rate = 1.02;
      u.volume = 0.85;
      window.speechSynthesis.speak(u);
    } catch {}
  }
}

export const soundEngine = new PhotonicsSoundEngine();
