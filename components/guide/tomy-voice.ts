import { useEffect } from 'react';
import type { Trick } from '@/lib/guide/reaction';
import { CLIPS } from '@/lib/guide/clips.generated';
import { clipName, clipUrl, spokenForm } from '@/lib/guide/voice';
import { useNarrator } from '@/packages/tomy/narration';
import { busyReading, localVoice } from '@/packages/tomy/speech';

const recorded = new Set(CLIPS.split(' '));
const hasClips = (lines: readonly string[]) =>
  lines.length > 0 && lines.every((line) => recorded.has(clipName(line)));
export function useTomyVoice(on: boolean) {
  const voice = useNarrator(import.meta.env.VITE_TOMY_NEURAL === '1');
  const { unlock } = voice;
  useEffect(() => {
    if (!on) return;
    const enable = () => {
      unlock();
    };
    document.addEventListener('click', enable, { once: true, capture: true });
    return () => document.removeEventListener('click', enable, true);
  }, [on, unlock]);
  function say(lines: readonly string[]) {
    const clips = hasClips(lines)
      ? lines.map((line) => ({ line, path: clipUrl(line) }))
      : [];
    void voice.say(lines.map(spokenForm).join('. '), clips);
  }
  return {
    ...voice,
    available: (lines: readonly string[]) =>
      voice.neural ||
      !!localVoice(window.speechSynthesis?.getVoices() ?? []) ||
      (typeof AudioContext === 'function' && hasClips(lines)),
    react: (trick: Trick) => {
      if (on) voice.react(trick);
    },
    say,
    sayUnprompted: (lines: readonly string[], asked: boolean) => {
      if (
        navigator.userActivation?.hasBeenActive === false ||
        (!asked && busyReading())
      )
        return;
      say(lines);
    },
  };
}
