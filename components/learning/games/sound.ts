let context: AudioContext | undefined;

const tunes = {
  solved: [523, 659, 784],
  'try-again': [330, 294],
} as const;

/** Short, quiet tones. Only ever called after the learner presses a button. */
export function playTone(kind: keyof typeof tunes) {
  try {
    context ??= new AudioContext();
    void context.resume();
    const start = context.currentTime;
    for (const [index, frequency] of tunes[kind].entries()) {
      const tone = context.createOscillator();
      const volume = context.createGain();
      const at = start + index * 0.12;
      tone.type = 'triangle';
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.exponentialRampToValueAtTime(0.08, at + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
      tone.connect(volume).connect(context.destination);
      tone.start(at);
      tone.stop(at + 0.2);
    }
  } catch {
    // Sound is decoration. The game works the same without it.
  }
}
