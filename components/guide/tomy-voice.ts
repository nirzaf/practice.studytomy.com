import { useCallback, useEffect, useRef, useState } from 'react';
import type { Trick } from '@/lib/guide/reaction';
import { playEffect } from './tomy-sound';
import { CLIPS } from '@/lib/guide/clips.generated';
import { clipName, clipUrl, spokenForm } from '@/lib/guide/voice';
import { READING_EVENT, useLocalSpeech } from '../learning/local-speech';

const recorded = new Set(CLIPS.split(' '));
const hasClips = (lines: readonly string[]) =>
  lines.length > 0 && lines.every((line) => recorded.has(clipName(line)));

/** Reuses one context: browsers limit how many a page may open. */
let context: AudioContext | undefined;

function audio() {
  if (typeof AudioContext !== 'function') return null;
  try {
    context ??= new AudioContext();
    return context;
  } catch {
    // The browser can deny audio output even when the API exists.
    return null;
  }
}

/** True when the page is already reading or playing something aloud. */
function pageIsSpeaking() {
  return (
    !!window.speechSynthesis?.speaking ||
    [...document.querySelectorAll('audio, video')].some(
      (media) => media instanceof HTMLMediaElement && !media.paused,
    )
  );
}

interface Playing {
  readonly stop: () => void;
}

/**
 * Tomy's voice. Lines written in advance are recordings; anything else, such
 * as a hint with the question's own numbers, uses the device's voice.
 */
export function useTomyVoice(on: boolean) {
  const device = useLocalSpeech();
  const { speak: speakOnDevice, stop: stopDevice } = device;
  const [talking, setTalking] = useState(false);
  const playing = useRef<Playing | null>(null);
  const loudness = useRef<(() => number) | null>(null);

  // A new tap replaces the previous sound. Closing a bubble on a tap may
  // stop the words, but the reaction should still play.
  const effect = useRef<(() => void) | null>(null);
  const silenceEffect = useCallback(() => {
    effect.current?.();
    effect.current = null;
  }, []);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) silenceEffect();
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      silenceEffect();
    };
  }, [on, silenceEffect]);

  function react(trick: Trick) {
    if (!on || document.hidden) return;
    silenceEffect();
    const output = audio();
    if (!output) return;
    let cancelled = false;
    effect.current = () => {
      cancelled = true;
    };
    void output
      .resume()
      .then(() => {
        if (!cancelled) effect.current = playEffect(output, trick);
      })
      .catch(() => {});
  }

  const stopRecording = useCallback(() => {
    playing.current?.stop();
    playing.current = null;
    loudness.current = null;
    setTalking(false);
  }, []);

  const stop = useCallback(() => {
    stopRecording();
    stopDevice();
  }, [stopRecording, stopDevice]);

  // Safari only allows sound later on if it is switched on during a tap.
  useEffect(() => {
    if (!on) return;
    const unlock = () =>
      void audio()
        ?.resume()
        .catch(() => {});
    document.addEventListener('click', unlock, { once: true, capture: true });
    return () =>
      document.removeEventListener('click', unlock, { capture: true });
  }, [on]);

  // The page's own reading takes over from Tomy.
  useEffect(() => {
    window.addEventListener(READING_EVENT, stop);
    return () => window.removeEventListener(READING_EVENT, stop);
  }, [stop]);

  const say = (lines: readonly string[]) => {
    stop();
    const readOnDevice = () =>
      speakOnDevice(
        lines.map(spokenForm).join('. '),
        0.9,
        () => {},
        () => {},
      );
    const output = audio();
    if (!output || !hasClips(lines)) return readOnDevice();

    const cancel = new AbortController();
    const sources: AudioBufferSourceNode[] = [];
    const mine: Playing = {
      stop: () => {
        cancel.abort();
        for (const source of sources) source.stop();
      },
    };
    playing.current = mine;
    loudness.current = () => 0;
    setTalking(true);
    const load = async (line: string) => {
      const response = await fetch(clipUrl(line), { signal: cancel.signal });
      if (!response.ok) throw new Error(`No recording: ${response.status}`);
      return output.decodeAudioData(await response.arrayBuffer());
    };
    void Promise.all([output.resume(), ...lines.map(load)]).then(
      ([, ...clips]) => {
        if (playing.current !== mine) return;
        const meter = output.createAnalyser();
        meter.fftSize = 512;
        meter.connect(output.destination);
        const samples = new Uint8Array(meter.fftSize);
        loudness.current = () => {
          meter.getByteTimeDomainData(samples);
          let peak = 0;
          for (const sample of samples)
            peak = Math.max(peak, Math.abs(sample - 128) / 128);
          return Math.min(1, peak * 2.2);
        };
        let at = output.currentTime + 0.05;
        for (const clip of clips) {
          const source = output.createBufferSource();
          source.buffer = clip;
          source.connect(meter);
          source.start(at);
          at += clip.duration + 0.15;
          sources.push(source);
        }
        sources[sources.length - 1].onended = () => {
          if (playing.current !== mine) return;
          playing.current = null;
          loudness.current = null;
          setTalking(false);
        };
      },
      () => {
        if (playing.current !== mine) return;
        stopRecording();
        readOnDevice();
      },
    );
  };

  /** Speaks without being asked, unless that would be blocked or talk over. */
  const sayUnprompted = (lines: readonly string[], asked: boolean) => {
    if (navigator.userActivation?.hasBeenActive === false) return;
    if (!asked && pageIsSpeaking()) return;
    say(lines);
  };

  /** How open Tomy's mouth is, or null when there is no recording to follow. */
  const mouth = useCallback(() => loudness.current?.() ?? null, []);

  return {
    available: (lines: readonly string[]) =>
      device.available ||
      (typeof AudioContext === 'function' && hasClips(lines)),
    speaking: talking || device.speaking,
    say,
    sayUnprompted,
    react,
    stop,
    mouth,
  };
}
