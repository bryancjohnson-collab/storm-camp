export class SoundManager {
  constructor() {
    this.enabled = true;
    this.isUnlocked = false;
    this.context = null;
    this.musicIntervalId = null;
    this.musicCycleDurationMs = 6400;
    this.walkPulseTimer = 0;
    this.walkStepFlip = false;
    this.carPulseTimer = 0;
    this.carStepFlip = false;
  }

  unlock() {
    if (typeof window === "undefined") {
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    if (!this.context) {
      this.context = new AudioContextClass();
    }

    if (this.context.state === "suspended") {
      this.context.resume();
    }

    this.isUnlocked = true;
    this.ensureMusic();
  }

  toggleMute() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureMusic();
    } else {
      this.stopMusic();
    }
    return this.enabled;
  }

  ensureMusic() {
    if (!this.enabled || !this.isUnlocked || !this.context || this.musicIntervalId) {
      return;
    }

    this.playMusicLoop();
    this.musicIntervalId = window.setInterval(() => {
      this.playMusicLoop();
    }, this.musicCycleDurationMs);
  }

  stopMusic() {
    if (!this.musicIntervalId) {
      return;
    }

    window.clearInterval(this.musicIntervalId);
    this.musicIntervalId = null;
  }

  updateWalking(isMoving, delta) {
    if (!isMoving || !this.enabled || !this.isUnlocked || !this.context) {
      this.walkPulseTimer = 0;
      return;
    }

    this.walkPulseTimer -= delta;
    if (this.walkPulseTimer > 0) {
      return;
    }

    const firstFrequency = this.walkStepFlip ? 420 : 520;
    const secondFrequency = this.walkStepFlip ? 520 : 420;
    this.walkStepFlip = !this.walkStepFlip;
    this.walkPulseTimer = 0.14;

    this.playTone({
      frequency: firstFrequency,
      duration: 0.045,
      type: "square",
      volume: 0.015,
    });
    this.playTone({
      frequency: secondFrequency,
      duration: 0.04,
      delay: 0.035,
      type: "square",
      volume: 0.012,
    });
  }

  updateCarDriving(isDriving, delta) {
    if (!isDriving || !this.enabled || !this.isUnlocked || !this.context) {
      this.carPulseTimer = 0;
      return;
    }

    this.carPulseTimer -= delta;
    if (this.carPulseTimer > 0) {
      return;
    }

    const lowFrequency = this.carStepFlip ? 98 : 110;
    const highFrequency = this.carStepFlip ? 146 : 131;
    this.carStepFlip = !this.carStepFlip;
    this.carPulseTimer = 0.18;

    this.playTone({
      frequency: lowFrequency,
      duration: 0.11,
      type: "sawtooth",
      volume: 0.018,
    });
    this.playTone({
      frequency: highFrequency,
      duration: 0.08,
      delay: 0.045,
      type: "triangle",
      volume: 0.01,
    });
  }

  playSelect() {
    this.playTone({ frequency: 440, duration: 0.06, type: "square", volume: 0.03 });
    this.playTone({ frequency: 554, duration: 0.08, delay: 0.04, type: "square", volume: 0.025 });
  }

  playStart() {
    this.playSequence([
      { frequency: 330, duration: 0.09, type: "triangle", volume: 0.04 },
      { frequency: 440, duration: 0.09, delay: 0.08, type: "triangle", volume: 0.04 },
      { frequency: 660, duration: 0.18, delay: 0.16, type: "triangle", volume: 0.045 },
    ]);
  }

  playActivity() {
    this.playSequence([
      { frequency: 523, duration: 0.05, type: "square", volume: 0.03 },
      { frequency: 659, duration: 0.06, delay: 0.05, type: "square", volume: 0.03 },
      { frequency: 784, duration: 0.1, delay: 0.11, type: "square", volume: 0.035 },
    ]);
  }

  playDanger() {
    this.playSequence([
      { frequency: 180, duration: 0.08, type: "sawtooth", volume: 0.04 },
      { frequency: 140, duration: 0.12, delay: 0.06, type: "sawtooth", volume: 0.05 },
    ]);
  }

  playDon() {
    this.playSequence([
      { frequency: 294, duration: 0.08, type: "triangle", volume: 0.03 },
      { frequency: 370, duration: 0.08, delay: 0.07, type: "triangle", volume: 0.03 },
      { frequency: 330, duration: 0.14, delay: 0.14, type: "triangle", volume: 0.03 },
    ]);
  }

  playWin() {
    this.playSequence([
      { frequency: 392, duration: 0.08, type: "square", volume: 0.035 },
      { frequency: 523, duration: 0.08, delay: 0.08, type: "square", volume: 0.035 },
      { frequency: 659, duration: 0.08, delay: 0.16, type: "square", volume: 0.035 },
      { frequency: 784, duration: 0.2, delay: 0.24, type: "square", volume: 0.04 },
    ]);
  }

  playMuteToggle(isEnabled) {
    if (isEnabled) {
      this.ensureMusic();
      this.playSequence([
        { frequency: 392, duration: 0.05, type: "square", volume: 0.025 },
        { frequency: 523, duration: 0.08, delay: 0.05, type: "square", volume: 0.025 },
      ]);
      return;
    }

    this.playTone({ frequency: 220, duration: 0.08, type: "square", volume: 0.025 });
  }

  playMusicLoop() {
    if (!this.enabled || !this.isUnlocked || !this.context) {
      return;
    }

    const leadNotes = [
      { frequency: 261.63, delay: 0.0, duration: 0.28 },
      { frequency: 329.63, delay: 0.4, duration: 0.22 },
      { frequency: 392.0, delay: 0.8, duration: 0.28 },
      { frequency: 329.63, delay: 1.2, duration: 0.22 },
      { frequency: 293.66, delay: 1.6, duration: 0.28 },
      { frequency: 349.23, delay: 2.0, duration: 0.22 },
      { frequency: 392.0, delay: 2.4, duration: 0.34 },
      { frequency: 440.0, delay: 3.2, duration: 0.24 },
      { frequency: 392.0, delay: 3.6, duration: 0.24 },
      { frequency: 349.23, delay: 4.0, duration: 0.22 },
      { frequency: 329.63, delay: 4.4, duration: 0.22 },
      { frequency: 293.66, delay: 4.8, duration: 0.22 },
      { frequency: 261.63, delay: 5.2, duration: 0.5 },
    ];

    const bassNotes = [
      { frequency: 130.81, delay: 0.0, duration: 0.45 },
      { frequency: 146.83, delay: 0.8, duration: 0.45 },
      { frequency: 164.81, delay: 1.6, duration: 0.45 },
      { frequency: 146.83, delay: 2.4, duration: 0.45 },
      { frequency: 130.81, delay: 3.2, duration: 0.45 },
      { frequency: 164.81, delay: 4.0, duration: 0.45 },
      { frequency: 146.83, delay: 4.8, duration: 0.45 },
      { frequency: 130.81, delay: 5.6, duration: 0.55 },
    ];

    leadNotes.forEach((note) => {
      this.playTone({
        frequency: note.frequency,
        delay: note.delay,
        duration: note.duration,
        type: "triangle",
        volume: 0.018,
      });
    });

    bassNotes.forEach((note) => {
      this.playTone({
        frequency: note.frequency,
        delay: note.delay,
        duration: note.duration,
        type: "square",
        volume: 0.012,
      });
    });
  }

  playSequence(notes) {
    notes.forEach((note) => this.playTone(note));
  }

  playTone({ frequency, duration, delay = 0, type = "square", volume = 0.03 }) {
    if (!this.enabled || !this.isUnlocked || !this.context) {
      return;
    }

    const startTime = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(this.context.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  }
}
