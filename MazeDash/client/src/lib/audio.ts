export class AudioManager {
  private audioContext: AudioContext | null = null;
  private isEnabled = true;

  constructor() {
    // Initialize audio context on first user interaction
    this.initializeAudio();
  }

  private initializeAudio(): void {
    // Audio context needs user interaction to start
    const initOnInteraction = () => {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      document.removeEventListener('click', initOnInteraction);
      document.removeEventListener('keydown', initOnInteraction);
    };

    document.addEventListener('click', initOnInteraction);
    document.addEventListener('keydown', initOnInteraction);
  }

  private createBeepSound(frequency: number, duration: number, volume: number = 0.3): void {
    if (!this.audioContext || !this.isEnabled) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  private createCelebrationSound(): void {
    if (!this.audioContext || !this.isEnabled) return;

    // Play a series of ascending notes for celebration
    const notes = [261.63, 329.63, 392.00, 523.25]; // C, E, G, C (major chord)
    const duration = 0.15;

    notes.forEach((frequency, index) => {
      setTimeout(() => {
        this.createBeepSound(frequency, duration, 0.4);
      }, index * 100);
    });

    // Add a final longer high note
    setTimeout(() => {
      this.createBeepSound(659.25, 0.5, 0.5); // E5
    }, 400);
  }

  public playCountdownBeep(): void {
    this.createBeepSound(800, 0.1, 0.4); // High beep for countdown
  }

  public playGoSound(): void {
    this.createBeepSound(1000, 0.3, 0.5); // Higher, longer beep for GO!
  }

  public playWinSound(): void {
    this.createCelebrationSound();
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  public isAudioEnabled(): boolean {
    return this.isEnabled;
  }
}

export const audioManager = new AudioManager();