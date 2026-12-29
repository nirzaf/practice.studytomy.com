let context: AudioContext | undefined;

const tunes = {
  solved: [523, 659, 784],
  'try-again': [330, 294],
} as const;

/** The loudest any sound can be, whatever a game asks for. */
const LOUDEST = 0.15;

function sound(
  frequency: number,
  loudness: number,
  delay: number,
  length: number,
) {
  try {
    context ??= new AudioContext();
    void context.resume();
    const at = context.currentTime + delay;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = 'triangle';
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(
      Math.min(LOUDEST, loudness),
      at + 0.02,
    );
    volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + length + 0.02);
  } catch {
    // Sound is decoration. The game works the same without it.
  }
}

/** Short, quiet tones. Only ever called after the learner presses a button. */
export function playTone(kind: keyof typeof tunes, delay = 0) {
  for (const [index, frequency] of tunes[kind].entries())
    sound(frequency, 0.08, delay + index * 0.12, 0.18);
}

/** One plucked note, for games about sound. */
export function playNote(frequency: number, loudness: number) {
  sound(frequency, loudness, 0, 0.7);
}
